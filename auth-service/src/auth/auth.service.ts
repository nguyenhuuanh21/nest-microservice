import { ConflictException, Injectable, Session } from "@nestjs/common";
import * as bcrypt from "bcrypt";
import { PrismaService } from "src/prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { AccountStatus, SessionStatus } from "src/generated/prisma/enums";
import { Account } from "src/generated/prisma/client";
import { LoginDto } from "./dto/login.dto";

import { randomUUID } from "crypto";

import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { RefreshTokenDto } from "./dto/refresh-token.dto";
import { HttpService } from '@nestjs/axios';
import { RabbitMqService } from "src/rabbitmq/rabbitmq.service";
import { ACCOUNT_REGISTERED_EVENT, AccountRegisteredEvent } from "./events/account-registered.event";

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly httpService: HttpService,
        private readonly rabbitmqService: RabbitMqService
    ) { }
    async register(data: RegisterDto): Promise<Pick<Account, "id" | "email" | "createdAt" | "updatedAt">> {
        const isExitsAccount = await this.prisma.account.findUnique({ where: { email: data.email } })
        if (isExitsAccount) {
            throw new ConflictException("Email already exists")
        }
        const hashedPassword = await bcrypt.hash(data.password, 10)

        const channel = this.rabbitmqService.getChannel();
        
        const account= await this.prisma.account.create({
            data: {
                email: data.email,
                passwordHash: hashedPassword,
                status: AccountStatus.ACTIVE
            },
            select: {
                id: true,
                email: true,
                createdAt: true,
                updatedAt: true
            }
        })
        const event: AccountRegisteredEvent = {
            eventId: randomUUID(),
            eventName: ACCOUNT_REGISTERED_EVENT,
            occurredAt: new Date().toISOString(),
            data: {
                accountId: Number(account.id),
                email: account.email,
                fullName: data.fullName
            }
        }
        channel.publish(
            this.rabbitmqService.exchange,
            ACCOUNT_REGISTERED_EVENT,
            Buffer.from(JSON.stringify(event), "utf-8"),
        )

        return account
    }
    async login(data: LoginDto) {
        const account = await this.prisma.account.findUnique(
            {
                where: {
                    email: data.email
                }
            }
        )
        if (!account) {
            throw new ConflictException("Invalid email or password")
        }
        const isPasswordValid = await bcrypt.compare(data.password, account.passwordHash)
        if (!isPasswordValid) {
            throw new ConflictException("Invalid email or password")
        }
        const sessionId = randomUUID()
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync({
                sub: account.id,
                sid: sessionId,
                type: "access"
            }),
            this.jwtService.signAsync({
                sub: account.id,
                sid: sessionId,
                type: "refresh"
            }, {
                secret: this.configService.get<string>('JWT_REFRESH_KEY', "jwt-refresh-key"),
                expiresIn: Number(this.configService.get<string>('JWT_REFRESH_EXPIRES_IN_SECONDS', "3600"))
            })
        ])
        const hashedRefreshToken = await bcrypt.hash(refreshToken, 10)
        await this.prisma.session.create({
            data: {
                id: sessionId,
                accountId: account.id,
                refreshTokenHash: hashedRefreshToken
            }
        })
        return {
            accessToken,
            refreshToken,
            account
        }
    }
    async refreshToken(data: RefreshTokenDto) {
        let payload;
        try {
            payload = await this.jwtService.verifyAsync(data.refreshToken, {
                secret: this.configService.get<string>('JWT_REFRESH_KEY', "jwt-refresh-key")
            })
        } catch (e) {
            throw new ConflictException("Invalid refresh token")
        }
        if (payload.type !== "refresh") {
            throw new ConflictException("Invalid refresh token")
        }
        const account = await this.prisma.account.findUnique({
            where: {
                id: payload.sub
            }
        })
        if (!account) {
            throw new ConflictException("Invalid refresh token")
        }
        const session = await this.prisma.session.findFirst({
            where: {
                id: payload.sid,
                status: SessionStatus.ACTIVE
            }
        })
        if (!session) {
            throw new ConflictException("Invalid refresh token")
        }
        const isRefreshTokenCorrect = await bcrypt.compare(data.refreshToken, session.refreshTokenHash)
        if (!isRefreshTokenCorrect) {
            throw new ConflictException("Invalid refresh token")
        }
        const accessToken = await this.jwtService.signAsync({
            sub: account.id,
            sid: session.id,
            type: "access"
        })
        return {
            accessToken
        }
    }
    async logout(data: RefreshTokenDto) {
        let payload;
        try {
            payload = await this.jwtService.verifyAsync(data.refreshToken, {
                secret: this.configService.get<string>('JWT_REFRESH_KEY', "jwt-refresh-key")
            })
        } catch (e) {
            throw new ConflictException("Invalid refresh token")
        }
        if (payload.type !== "refresh") {
            throw new ConflictException("Invalid refresh token")
        }
        const account = await this.prisma.account.findUnique({
            where: {
                id: payload.sub
            }
        })
        if (!account) {
            throw new ConflictException("Invalid refresh token")
        }
        const session = await this.prisma.session.findFirst({
            where: {
                id: payload.sid,
                status: SessionStatus.ACTIVE
            }
        })
        if (!session) {
            throw new ConflictException("Invalid refresh token")
        }
        const isRefreshTokenCorrect = await bcrypt.compare(data.refreshToken, session.refreshTokenHash)
        if (!isRefreshTokenCorrect) {
            throw new ConflictException("Invalid refresh token")
        }
        await this.prisma.session.update({
            where: {
                id: session.id,
            },
            data: {
                status: SessionStatus.REVOKED
            }
        })
        return {
            message: "Logged out successfully"
        }
    }
    async getMe(accountId: number) {
        const account = await this.prisma.account.findUnique({
            where: {
                id: accountId
            },
            select: {
                id: true,
                email: true,
                status: true,
                createdAt: true,
                updatedAt: true,
            }
        })
        if (!account || account.status !== AccountStatus.ACTIVE) {
            throw new ConflictException("Invalid account")
        }
        return {account}
    }
    async getMyAccountWithProfile(accountId: number) {
        // 1. Lấy thông tin Account
        const  {account}  = await this.getMe(accountId);

        // 2. Lấy địa chỉ User Service
        const userServiceUrl = this.configService.get<string>(
            'USER_SERVICE_URL',
            'http://localhost:3002',
        );

        // 3. Gửi request sang User Service
        const response = await this.httpService.axiosRef.get(
            `${userServiceUrl}/internal/users/by-account/${accountId}`,
        );

        // 4. Tổng hợp dữ liệu
        return {
            account,
            profile: response.data,
        };

    }
}
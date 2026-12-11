import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UserStatus } from "src/generated/prisma/enums";
import { User } from "src/generated/prisma/client";
import { UpdateUserDto } from "./dto/update-user.dto";
import { QueryUserDto } from "./dto/query-user.dto";

@Injectable()
export class UserService {
    constructor(
        private readonly prisma: PrismaService
    ) { }
    async create(data: CreateUserDto): Promise<User> {
        return await this.prisma.user.create({
            data: {
                accountId: data.accountId,
                fullName: data.fullName,
                email: data.email,
                phone: data.phone,
                status: UserStatus.ACTIVE
            }
        });
    }
    async findAll(query: QueryUserDto): Promise<{ data: User[]; page: number; limit: number; total: number }> {
        const params: any = {}
        //build where
        params.where = {}
        if (query.role) {
            params.where.role = query.role
        }
        if (query.status) {
            params.where.status = query.status
        }
        if (query.search) {
            params.where.OR = [
                { fullName: { contains: query.search } },
                { email: { contains: query.search } },
                { phone: { contains: query.search } }
            ]
        }
        //build orderBy
        params.orderBy = {}
        if (query.sortBy && query.sortOrder) {
            params.orderBy[query.sortBy] = query.sortOrder || "asc"
        } else {
            params.orderBy["createdAt"] = "desc"
        }
        //build pagination
        const page = query.page || 1
        const limit = query.limit || 10
        params.skip = (page - 1) * limit
        params.take = limit
        const [users, total] = await Promise.all([
            this.prisma.user.findMany(params),
            this.prisma.user.count({ where: params.where })
        ])
        return {
            data: users,
            page: page,
            limit: limit,
            total: total
        }
    }
    async findOne(id: number): Promise<User | null> {
        return await this.prisma.user.findUnique({
            where: {
                id: id
            }
        });
    }
    async update(id: number, data: UpdateUserDto): Promise<User> {
        return await this.prisma.user.update({
            where: {
                id: id
            },
            data: data
        });
    }
    async delete(id: number): Promise<User> {
        return await this.prisma.user.delete({
            where: {
                id: id
            }
        });
    }

    async findByAccountId(accountId: number): Promise<User> {
        const user = await this.prisma.user.findUnique({
            where: { accountId },
        });

        if (!user) {
            throw new NotFoundException('User profile not found');
        }

        return user;
    }

}
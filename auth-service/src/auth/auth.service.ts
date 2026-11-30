import { ConflictException, Injectable } from "@nestjs/common";
import * as bcrypt from "bcrypt";
import { PrismaService } from "src/prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { AccountStatus } from "src/generated/prisma/enums";
import { Account } from "src/generated/prisma/client";
@Injectable()
export class AuthService {
    constructor(
        private readonly prisma:PrismaService
    ) {}  
    async register(data:RegisterDto):Promise<Pick<Account, "id" | "email" | "createdAt" | "updatedAt">>{
        const isExitsAccount=await this.prisma.account.findUnique({where:{email:data.email}})
        if(isExitsAccount){
            throw new ConflictException("Email already exists")
        }   
        const hashedPassword=await bcrypt.hash(data.password,10)
        return await this.prisma.account.create({
            data:{
                email:data.email,
                passwordHash:hashedPassword,
                status:AccountStatus.ACTIVE
            },
            select:{
                id:true,
                email:true,
                createdAt:true,
                updatedAt:true
            }
        })
    }
    async login(){}
    async refreshToken(){}
}
import { OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "src/generated/prisma/client";

export class PrismaService extends PrismaClient implements OnModuleInit ,OnModuleDestroy{
    async onModuleDestroy() {
        await this.$disconnect();
    }
    async onModuleInit() {
        await this.$connect();
    }
    
}
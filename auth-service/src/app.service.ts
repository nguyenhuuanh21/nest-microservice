import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from './prisma/prisma.service';
@Injectable()
export class AppService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService
  ) {}
  getHello(): string {
    return 'Hello World!';
  }
  async getHealth(){
    const users = await this.prismaService.account.findMany();
    return {
      status: 'ok',
      service:this.configService.get<string>('SERVICE_NAME', 'user-service'),
      database:"connected",
      time: new Date().toISOString(),
      users: users
    }
  }
}

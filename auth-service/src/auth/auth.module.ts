import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtModule } from "@nestjs/jwt";
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AccessTokenStrategy } from "./access-token.strategy";
import { HttpModule } from '@nestjs/axios';
import { RabbitMqService } from "src/rabbitmq/rabbitmq.service";
import { RabbitMqModule } from "src/rabbitmq/rabbitmq.module";

@Module({
  providers: [AuthService, AccessTokenStrategy,RabbitMqService],
  controllers: [AuthController],
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        timeout: Number(config.get<string>('HTTP_TIMEOUT_MS', '2000')),
        maxRedirects: 0,
      }),
    }),

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_ACCESS_KEY', 'jwt-access-key'),
        signOptions: {
          expiresIn: Number(
            config.get<string>('JWT_ACCESS_EXPIRES_IN_SECONDS', '900'),
          ),
        },
      }),
    }),
    RabbitMqModule
  ],
})
export class AuthModule { }

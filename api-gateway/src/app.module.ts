import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthGatewayController } from './gateway/auth.gateway.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { GatewayService } from './gateway/gateway.service';
import { UserGatewayController } from './gateway/user.gateway.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        timeout: Number(config.get<string>('HTTP_TIMEOUT_MS', '5000')),
        maxRedirects: 0,
      }),
    }),

  ],
  controllers: [AppController, AuthGatewayController,UserGatewayController],
  providers: [AppService,GatewayService],
})
export class AppModule { }

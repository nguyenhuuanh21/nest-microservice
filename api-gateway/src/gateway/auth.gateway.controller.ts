import { Body, Controller, Get, Headers, Post } from "@nestjs/common";
import { GatewayService } from "./gateway.service";

@Controller('auth')
export class AuthGatewayController {
    constructor(
        private readonly gatewayService: GatewayService
    ) { }
    @Post('register')
    register(@Body() body: unknown) {
        return this.gatewayService.forward({
            method: 'POST',
            url: `${this.gatewayService.authServiceUrl}/auth/register`,
            data: body
        })
    }
    @Post('login')
    login(@Body() body: unknown) {
        return this.gatewayService.forward({
            method: 'POST',
            url: `${this.gatewayService.authServiceUrl}/auth/login`,
            data: body
        })
    }
    @Get('me')
    getMe(@Headers('authorization') authorization: string | undefined) {
        return this.gatewayService.forward({
            method: 'GET',
            url: `${this.gatewayService.authServiceUrl}/auth/me`,
            authorization: authorization
        })
    }
    @Post('refresh')
    refresh(@Headers('authorization') authorization: string | undefined) {
        return this.gatewayService.forward({
            method: 'POST',
            url: `${this.gatewayService.authServiceUrl}/auth/refresh`,
            authorization: authorization
        })
    }
    @Post('logout')
    logout(@Headers('authorization') authorization: string | undefined) {
        return this.gatewayService.forward({
            method: 'POST',
            url: `${this.gatewayService.authServiceUrl}/auth/logout`,
            authorization: authorization
        })
    }
    @Get('me/profile')
    getMyProfile(
        @Headers('authorization') authorization: string | undefined,
    ) {
        return this.gatewayService.forward({
            method: 'GET',
            url: `${this.gatewayService.authServiceUrl}/auth/me/profile`,
            authorization,
        });
    }

}
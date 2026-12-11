import { Body, Controller, Get, Headers, Post, Req, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { Account } from "src/generated/prisma/browser";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { RefreshTokenDto } from "./dto/refresh-token.dto";
import { AuthGuard } from "@nestjs/passport";
import { AccessTokenStrategy } from "./access-token.strategy";
import { AccessTokenGuard } from "./access-token.guard";

@Controller("auth")
export class AuthController {
    constructor(
        private readonly authService: AuthService
    ) { }
    @Post("register")
    register(@Body() data: RegisterDto) {
        return this.authService.register(data);
    }
    @Post("login")
    login(@Body() data: LoginDto) {
        return this.authService.login(data);
    }
    @Post("refresh")
    refreshToken(@Headers("Authorization") Authorization: string) {
        const refreshToken = Authorization.split(" ")[1]
        return this.authService.refreshToken({ refreshToken });
    }

    @Post("logout")
    logout(@Headers("Authorization") Authorization: string) {
        const refreshToken = Authorization.split(" ")[1]
        return this.authService.logout({ refreshToken });
    }
    @UseGuards(AccessTokenGuard)
    @Get("me")
    getMe(@Req() req: any) {
        return this.authService.getMe(req.user.id);
    }
    @UseGuards(AccessTokenGuard)
    @Get('me/profile')
    getMyAccountWithProfile(@Req() request: any) {
        return this.authService.getMyAccountWithProfile(
            request.user.id,
        );
    }
    
}
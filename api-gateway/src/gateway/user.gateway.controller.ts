import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GatewayService } from "./gateway.service";

@Controller('users')
export class UserGatewayController {
    constructor(
        private readonly config: ConfigService,
        private readonly gatewayService: GatewayService
    ) {}
    @Post()
    createUser(@Body() body: unknown) {
        return this.gatewayService.forward({
            method: 'POST',
            url: `${this.gatewayService.userServiceUrl}/users`,
            data: body
        })
    }
    @Get()
    getAllUsers(@Query() query: Record<string, unknown>) {
        return this.gatewayService.forward({
            method: 'GET',
            url: `${this.gatewayService.userServiceUrl}/users`,
            params: query
        })
    }
    @Get(":id")
    getUserById(@Param('id',ParseIntPipe) id: number) {
        return this.gatewayService.forward({
            method: 'GET',
            url: `${this.gatewayService.userServiceUrl}/users/${id}`
        })
    }
    @Patch(":id")
    updateUserById(@Param('id',ParseIntPipe) id: number,@Body() body: unknown) {
        return this.gatewayService.forward({
            method: 'PATCH',
            url: `${this.gatewayService.userServiceUrl}/users/${id}`,
            data: body
        })
    }
    @Delete(":id")
    deleteUserById(@Param('id',ParseIntPipe) id: number) {
        return this.gatewayService.forward({
            method: 'DELETE',
            url: `${this.gatewayService.userServiceUrl}/users/${id}`
        })
    }
} 
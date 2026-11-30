import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { UserService } from "./user.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { QueryUserDto } from "./dto/query-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";

@Controller("users")
export class UserController {
    constructor(
        private readonly userService: UserService
    ) {}
    @Post()
    createUser(@Body() body:CreateUserDto){
        return this.userService.create(body)
    }
    @Get()
    findAllUsers(@Query() query:QueryUserDto){
        return this.userService.findAll(query)
    }
    @Get(":id")
    findOneUser(@Param("id",ParseIntPipe) id:number){
        return this.userService.findOne(id)
    }
    @Patch(":id")
    updateUser(@Param("id",ParseIntPipe) id:number,@Body() body:UpdateUserDto){
        return this.userService.update(id,body)
    }
    @Delete(":id")
    deleteUser(@Param("id",ParseIntPipe) id:number){
        return this.userService.delete(id)
    }
}
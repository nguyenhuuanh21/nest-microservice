import { Module } from "@nestjs/common";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";
import { InternalUserController } from "./internal-user.controller";

@Module({
    imports:[],
    controllers:[UserController, InternalUserController],
    providers:[UserService]

})
export class UserModule{}
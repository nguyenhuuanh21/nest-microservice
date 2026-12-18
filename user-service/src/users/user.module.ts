import { Module } from "@nestjs/common";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";
import { InternalUserController } from "./internal-user.controller";
import { AccountRegisteredConsumer } from "./account-registered.consumer";
import { RabbitmqModule } from "src/rabbitmq/rabbitmq.module";

@Module({
    imports:[RabbitmqModule],
    controllers:[UserController, InternalUserController],
    providers:[UserService,AccountRegisteredConsumer]

})
export class UserModule{}
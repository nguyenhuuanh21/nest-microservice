import { Injectable, OnApplicationBootstrap } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { RabbitmqService } from "src/rabbitmq/rabbitmq.service";
import { ACCOUNT_REGISTERED_EVENT, AccountRegisteredEvent } from "./events/account-registered.event";
import { ConsumeMessage } from "amqplib";
import { UserService } from "./user.service";

@Injectable()
export class AccountRegisteredConsumer implements OnApplicationBootstrap {
    constructor(
        private readonly configService: ConfigService,
        private readonly rabbitmqService: RabbitmqService,
        private readonly userService: UserService
    ) { }
    async onApplicationBootstrap() {
        const channel = this.rabbitmqService.getChannel();
        const queue = "user.account-registered"
        await channel.assertQueue(queue, { durable: true });
        await channel.bindQueue(
            //bốt nào
            queue,
            //kho nào
            this.rabbitmqService.exchange,
            //mã đơn hàng nào
            ACCOUNT_REGISTERED_EVENT
        );
        await channel.consume(queue, async (msg) => {
            if (msg) {
                void this.handleMessage(msg)
            }
        }, { noAck: true });
    }
    private async handleMessage(msg: ConsumeMessage) {
        try{
            const json=msg.content.toString("utf-8");
            const event=JSON.parse(json) as AccountRegisteredEvent;
            await this.userService.create(event.data)
        }catch (error) {

        }
    }
}
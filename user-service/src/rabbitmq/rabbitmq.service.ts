import { Injectable, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Channel, connect } from "amqplib";

@Injectable()
export class RabbitmqService implements OnModuleInit {
    private channel!:Channel
    constructor(
        private readonly configService: ConfigService,
    ) {}
    get exchange():string{
        return this.configService.getOrThrow<string>('RABBITMQ_EXCHANGE')
    }
    async onModuleInit() {
        const url=this.configService.getOrThrow<string>('RABBITMQ_URL')

        const connection=await connect(url)
        connection.on('error', (err) => {
            console.error('RabbitMQ connection error:', err);
        })

        this.channel=await connection.createChannel()
        this.channel.on('error', (err) => {
            console.error('RabbitMQ channel error:', err);
        })

        await this.channel.assertExchange(this.exchange, 'direct', { durable: true });
    }

    getChannel():Channel{
        return this.channel;
    }
}
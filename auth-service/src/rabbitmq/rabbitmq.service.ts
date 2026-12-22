import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Channel, connect } from 'amqplib';

@Injectable()
export class RabbitMqService implements OnModuleInit {
  private channel!: Channel;
  constructor(private readonly config: ConfigService) {}
  get exchange(): string {
    return this.config.get<string>('RABBITMQ_EXCHANGE', 'app.events');
  }
  async onModuleInit() {
    // 1. Lấy địa chỉ RabbitMQ
    const url = this.config.getOrThrow<string>('RABBITMQ_URL');

    // 2. Tạo Connection
    const connection = await connect(url);
    connection.on('error', console.error);

    // 3. Tạo Channel
    this.channel = await connection.createChannel();
    this.channel.on('error', console.error);

    // 4. Khai báo Exchange
    await this.channel.assertExchange(this.exchange, 'direct', {
      durable: true,
    });
  }
  getChannel(): Channel {
    return this.channel;
  }
}

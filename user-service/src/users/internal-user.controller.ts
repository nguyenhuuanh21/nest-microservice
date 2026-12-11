import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { UserService } from './user.service';

@Controller('internal/users')
export class InternalUserController {
  constructor(private readonly userService: UserService) {}
  @Get('by-account/:accountId')
  findByAccountId(@Param('accountId', ParseIntPipe) accountId: number) {
    return this.userService.findByAccountId(accountId);
  }
}

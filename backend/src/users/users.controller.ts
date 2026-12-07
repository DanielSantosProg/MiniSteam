// auth/auth.controller.ts
import {
  Controller,
  Post,
  UseGuards,
  Request,
  Body,
  Get,
} from "@nestjs/common";
import { UsersService } from "./users.service.js";
import { GamesService } from '../games/games.service.js';

interface CreateUserBody {
  name: string;
  email: string;
  password: string;
  type?: 'customer' | 'admin';
}

@Controller("users")
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly gamesService: GamesService,
) {}

  @Post()
  async createUser(@Body() body: CreateUserBody) {
    return this.usersService.create(
      body.name,
      body.email,
      body.password,
      body.type,
    );
  }

  @Get('customer/library')
  async getCustomerLibrary() {
    return this.gamesService.findCustomerLibrary();
  }

  @Post('customer/library')
  async purchaseGame(@Body() body: { title: string }) {
    return this.gamesService.purchase(body.title);
  }
}

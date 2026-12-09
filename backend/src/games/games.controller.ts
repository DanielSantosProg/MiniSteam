// auth/auth.controller.ts
import {
  Controller,
  Post,
  UseGuards,
  Request,
  Body,
  Get,
  Delete,
} from "@nestjs/common";
import { GamesService } from "./games.service.js";

interface CreateGameBody {
  title: string;
  price: number;
  developer: string;
  publisher: string;
  tags: string[];
  image: string;
}

@Controller("games")
export class GamesController {
  constructor(
    private readonly gamesService: GamesService,
) {}

  @Get()
  async getGames(){
    return this.gamesService.findGames(10);
  }

  @Post()
  async createGame(@Body() body: CreateGameBody) {
    return this.gamesService.create(
        body.title,
        body.price,
        body.developer,
        body.publisher,
        body.tags,
        body.image
    );
  }

  @Delete()
  async deleteGame(@Body() body: {title: string}) {
    return this,this.gamesService.delete(body.title);
  }
}

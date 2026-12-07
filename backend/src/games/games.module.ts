import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Game, GamesSchema} from './schemas/games.schema.js';
import { GamesService } from './games.service.js';
import { GamesController } from './games.controller.js'
import { User, UserSchema } from '../users/schemas/users.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Game.name, schema: GamesSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [GamesController],
  providers: [GamesService],
  exports: [GamesService],
})
export class GamesModule {}

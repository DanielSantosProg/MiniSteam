import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Game, GameDocument } from './schemas/games.schema.js';
import { User, UserDocument } from '../users/schemas/users.schema.js';

@Injectable()
export class GamesService {
  constructor(
    @InjectModel(Game.name) private readonly gameModel: Model<GameDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async findGames(amount: number) {
    const safeAmount = Math.max(1, amount);

    return this.gameModel
        .find()
        .sort({ _id: -1 })
        .limit(safeAmount)
        .lean()
        .exec();
    }

  async findByTitle(title: string) {
    return this.gameModel
      .findOne({ title: title.toLowerCase().trim() })
      .collation({ locale: 'en', strength: 2 })
      .lean()
      .exec();
  }

  async create(
    title: string,
    price: number,
    developer: string,
    publisher: string,
    tags: string[],
    image: string,
    ) {
    const cleanTitle = title.trim();
    const gameFound = await this.findByTitle(cleanTitle);

    if (gameFound) {
        throw new ForbiddenException('There is already a game with the provided title.');
    }

    return this.gameModel.create({
        title: cleanTitle,
        price: price < 0 ? 0 : price,
        developer: developer.trim(),
        publisher: publisher.trim(),
        tags,
        image,
    });
  }

  async delete(
    title: string,
    ) {
    const cleanTitle = title.trim();
    const gameFound = await this.findByTitle(cleanTitle);

    if (!gameFound) {
        throw new ForbiddenException('No game was found with this title.');
    }

    return this.gameModel.deleteOne({
        title: title,
        price: gameFound.price,
        developer: gameFound.developer,
        publisher: gameFound.publisher,
        tags: gameFound.tags,
        image: gameFound.image,
    });
  }

  async purchase(
    title: string,
    ) {
    const cleanTitle = title.trim();
    const gameFound = await this.findByTitle(cleanTitle);

    if (!gameFound) {
        throw new NotFoundException('No game was found with this title.');
    }

    const customer = await this.userModel.findOneAndUpdate(
      { type: 'customer' },
      { $addToSet: { library: gameFound._id } },
      { new: true, projection: { _id: 1 } },
    ).lean().exec();

    if (!customer) {
      throw new NotFoundException('No customer user was found.');
    }

    return { message: 'Game added to customer library.', game: gameFound };
  }

  async findCustomerLibrary() {
    const customer = await this.userModel
      .findOne({ type: 'customer' })
      .select('_id')
      .populate({ path: 'library', model: Game.name })
      .lean<{ library?: Game[] }>()
      .exec();

    return customer?.library ?? [];
  }
}

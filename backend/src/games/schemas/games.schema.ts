import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type GameDocument = HydratedDocument<Game>;

@Schema({ timestamps: true })
export class Game {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ required: true, trim: true })
  developer: string;

  @Prop({ required: true, trim: true })
  publisher: string;

  @Prop({ type:[String], default: [] })
  tags: string[];

  @Prop({ required: false, trim: true})
  image: string;
}

export const GamesSchema = SchemaFactory.createForClass(Game);
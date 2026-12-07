import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

export type UserType = 'customer' | 'admin';

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ type: String, enum:['customer', 'admin'] , default: 'customer', trim: true })
  type: UserType;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, select: false })
  password: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Game' }] })
  library?: Types.ObjectId[];
}

export const UserSchema = SchemaFactory.createForClass(User);
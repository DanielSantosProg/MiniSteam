import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument, type UserType } from './schemas/users.schema.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async findByEmail(email: string) {
    return this.userModel
      .findOne({ email: email.toLowerCase().trim() })
      .select('+password')
      .lean()
      .exec();
  }

  async findByType(type: UserType) {
    return this.userModel
      .findOne({ type })
      .lean()
      .exec();
  }

  async create(name: string, email: string, password: string, type: 'customer' | 'admin' = 'customer') {
    const passwordHash = await bcrypt.hash(password, 10);

    return this.userModel.create({
      name,
      email: email.toLowerCase().trim(),
      password: passwordHash,
      type,
      ...(type === 'customer' ? { library: [] } : {}),
    });
  }

  async validateCredentials(email: string, password: string) {
    const user = await this.findByEmail(email);
    if (!user || !user.password) return null;

    const ok = await bcrypt.compare(password, user.password);
    return ok ? user : null;
  }
}

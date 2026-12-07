import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersService.validateCredentials(email, password);
    if (!user) throw new UnauthorizedException();

    return {
        _id: String(user._id),
        name: String(user.name),
        email: String(user.email),
        type: user.type === 'admin' ? 'admin' : 'customer',
    };
  }

  async login(user: { _id?: string; id?: string | number; email: string; type?: string }) {
    const userId = user._id ?? user.id;
    const payload = { sub: userId, email: user.email, type: user.type };
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}
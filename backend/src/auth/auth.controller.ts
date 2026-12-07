// auth/auth.controller.ts
import {
  Controller,
  Post,
  UseGuards,
  Request,
  Body,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AuthService } from "./auth.service.js";

interface AuthenticatedRequest {
  user: {
    _id: string;
    name: string;
    email: string;
    type: 'customer' | 'admin';
  };
}

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(AuthGuard("local"))
  @Post("login")
  async login(@Request() req: AuthenticatedRequest) {
    return this.authService.login(req.user);
  }
}

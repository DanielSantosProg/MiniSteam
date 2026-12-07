// auth/current-user.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface ActiveUser {
  userId: string;
  email: string;
  type?: 'customer' | 'admin';
}

export const CurrentUser = createParamDecorator(
  (data: keyof ActiveUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<{ user?: ActiveUser }>();
    const user = request.user;
    return data ? user?.[data] : user;
  },
);
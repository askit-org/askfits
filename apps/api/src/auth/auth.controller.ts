import { Body, Controller, Get, Headers, Post, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('google')
  googleLogin(@Body('credential') credential: string) {
    return this.authService.loginWithGoogle(credential);
  }

  @Get('me')
  me(@Headers('authorization') authHeader?: string) {
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7)
      : '';
    if (!token) {
      throw new UnauthorizedException('Missing bearer token');
    }
    return this.authService.verifyToken(token);
  }
}

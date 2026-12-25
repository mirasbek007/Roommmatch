import { Body, Controller, Headers, HttpCode, Module, Post } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { AuthGuard, bearerToken, Public } from './auth.guard.js';
import { AuthService } from './auth.service.js';

class Credentials {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72) // bcrypt ignores everything after 72 bytes
  password: string;
}

@Controller('auth')
class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('register')
  register(@Body() body: Credentials) {
    return this.auth.register(body.email, body.password);
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  signIn(@Body() body: Credentials) {
    return this.auth.signIn(body.email, body.password);
  }

  @Post('logout')
  @HttpCode(204)
  signOut(@Headers('authorization') header: string) {
    return this.auth.signOut(bearerToken(header));
  }
}

@Module({
  controllers: [AuthController],
  providers: [AuthService, { provide: APP_GUARD, useClass: AuthGuard }],
})
export class AuthModule {}

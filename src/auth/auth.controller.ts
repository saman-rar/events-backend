import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Post,
  Request,
  SerializeOptions,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import { User } from './user.entity';
import { AuthGuardJwt } from './auth-gaurd.jwt';
import { LoginResponse } from './login.response';
import { LoginDto } from './input/login.dto';
import { CreateUserDto } from './input/create.user.dto';

@Controller('auth')
@SerializeOptions({ strategy: 'excludeAll' })
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() input: LoginDto): Promise<LoginResponse> {
    return await this.authService.login(input.username, input.password);
  }

  @Post('register')
  async register(@Body() input: CreateUserDto) {
    return await this.authService.register(input);
  }

  @Get('profile')
  @UseGuards(AuthGuardJwt)
  @UseInterceptors(ClassSerializerInterceptor)
  async getProfile(@CurrentUser() user: User) {
    return user;
  }
}

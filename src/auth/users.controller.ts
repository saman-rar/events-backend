import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from './input/create.user.dto';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Controller('users')
export class UserController {
  constructor(
    private readonly authService: AuthService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  @Post()
  async create(@Body() createDto: CreateUserDto) {
    const user = new User();

    if (createDto.password !== createDto.retypedPassword) {
      throw new BadRequestException('Password are not identical');
    }

    const existingUser = await this.userRepository.findOne({
      where: [{ email: createDto.email }, { username: createDto.username }],
    });

    if (existingUser) {
      throw new BadRequestException('username or email is already taken');
    }

    user.username = createDto.username;
    user.email = createDto.password;
    user.email = createDto.email;
    user.firstName = createDto.firstName;
    user.lastName = createDto.lastName;

    const hashedPassword = await this.authService.hashPassword(
      createDto.password,
    );

    user.password = hashedPassword;

    const newUser = await this.userRepository.save(user);

    const token = this.authService.getToken(user);

    return {
      user: newUser,
      token,
    };
  }
}

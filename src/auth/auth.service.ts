import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from './user.entity';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { LoginResponse } from './login.response';
import { CreateUserDto } from './input/create.user.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  public getToken(user: User): string {
    return this.jwtService.sign({
      username: user.username,
      sub: user.id,
    });
  }

  public async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 10);
  }

  public async login(
    username: string,
    password: string,
  ): Promise<LoginResponse> {
    const user = await this.userRepository.findOneBy({ username });

    if (!user) {
      throw new NotFoundException('User not found!');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      throw new UnauthorizedException('Incorrect password!');
    }

    return {
      userId: user.id,
      token: this.getToken(user),
    };
  }

  public async register(createDto: CreateUserDto) {
    if (createDto.password !== createDto.retypedPassword) {
      throw new BadRequestException(
        'Password and confirm password are not same.',
      );
    }

    const existingUser = await this.userRepository.findOne({
      where: [{ username: createDto.username }, { email: createDto.email }],
    });

    if (existingUser) {
      throw new BadRequestException('Email or uername already exist');
    }

    const hashPassword = await bcrypt.hash(createDto.password, 10);

    const user = this.userRepository.create({
      ...createDto,
      password: hashPassword,
    });

    const newUser = await this.userRepository.save(user);

    const token = this.getToken(user);

    return {
      user: newUser,
      token,
    };
  }
}

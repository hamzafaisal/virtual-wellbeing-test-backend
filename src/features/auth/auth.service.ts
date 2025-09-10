import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/sequelize';
import * as bcrypt from 'bcryptjs';
import { User } from '../../database/models/user.model';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { ResponseBuilder } from '../../common/utils/response.builder';
import { SUCCESS_CODES } from '../../common/constants/success-codes';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User)
    private userModel: typeof User,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    // Fetch as plain object to avoid Sequelize class field shadowing (password undefined)
    console.log('email', email);
    const user = await this.userModel.findOne({
      where: { email, isActive: true },
      raw: true,
      nest: true,
    });

    if (user && user.password && (await bcrypt.compare(password, user.password))) {
      const { password: _omitted, ...result } = user as any;
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = { email: user.email, sub: user.id, role: user.role };
    const access_token = this.jwtService.sign(payload);

    const authResponse: AuthResponseDto = {
      access_token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };

    return ResponseBuilder.success(
      SUCCESS_CODES.LOGIN_SUCCESS,
      authResponse,
    );
  }

  async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return bcrypt.hash(password, saltRounds);
  }
}

import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Token, TokenEnum, User } from '../../common';
import { JwtService } from '@nestjs/jwt';
import { TokenDocument, UserDocument } from '../../DB';



@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,

    @InjectModel(Token.name)
    private readonly tokenModel: Model<TokenDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async decodeToken({
    authorization,
    tokenType,
  }: {
    authorization: string;
    tokenType: TokenEnum;
  }): Promise<{
    user: UserDocument;
    decoded: any;
  }> {
    try {
      const token = authorization.startsWith('Bearer ')
        ? authorization.split(' ')[1]
        : authorization;

      const decoded = this.jwtService.verify(token);

      if (!decoded?.sub || !decoded?.jti) {
        throw new UnauthorizedException('Invalid token');
      }

      const tokenExists = await this.tokenModel.findOne({
        jti: decoded.jti,
        createdBy: new Types.ObjectId(decoded.sub),
        expiredAt: { $gt: new Date() },
      });

      if (!tokenExists) {
        throw new UnauthorizedException('Token expired or revoked');
      }

      const user = await this.userModel.findById(decoded.sub);

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      return { user, decoded };
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
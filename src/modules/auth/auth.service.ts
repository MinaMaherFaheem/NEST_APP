import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { IUser, OtpEnum, ProviderEnum, createNumericalOtp } from 'src/common';
import { ConfirmEmailDto, LoginBodyDto, ResendConfirmEmailDto, SignupBodyDto } from './dto/signup.dto';
import { OtpRepository, UserRepository } from 'src/DB';
import { compareHash, generateHash } from 'src/common/utils/security';
import { Types } from 'mongoose';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthenticationService {
  private users: IUser[] = [];
  constructor(
    private readonly userRepository:UserRepository,
    private readonly otpRepository: OtpRepository,
    private readonly jwtService: JwtService,
  ) {}
  private async createConfirmEmailOtp(userId: Types.ObjectId) {
    await this.otpRepository.create({
      data: [
        {
          code: createNumericalOtp(),
          expiredAt:new Date(Date.now() + 2 * 60 * 1000),
          createdBy: userId,
          type: OtpEnum.ConfirmEmail
        }
      ]
    })
  };

  async signup(data: SignupBodyDto): Promise<string> {
    const { username, email, password } = data;
    const checkUserExist = await this.userRepository.findOne({
      filter: { email }
    });
    if (checkUserExist) {
      throw new ConflictException("Email already exist")
    }
    const [user] = await this.userRepository.create({
      data: [{ username, email, password: await generateHash(password) }]
    })
    if (!user) {
      throw new BadRequestException("Fail to signup this account please try again later")
    }

    await this.createConfirmEmailOtp(user._id)

    return "Done";
  };

  async confirmEmail(data: ConfirmEmailDto): Promise<string> {
    const { email, code } = data;
    const user = await this.userRepository.findOne({
      filter: { email, confirmedAt: { $exists: false } },
      options: {
        populate: [
          {
            path: 'otp',
            match: { type: OtpEnum.ConfirmEmail }
          }
        ]
      }
    });
    console.log({ user });

    if (!user) {
      throw new NotFoundException("Fail to find matching account");
    }

    if (
      !(
        user.otp?.length &&
      !(await compareHash(code, user.otp[0].code))
      )
      ) {
        throw new BadRequestException("invalid otp");
    };

    user.confirmedAt = new Date();
    await user.save();
    await this.otpRepository.deleteOne({
      filter: { _id: user.otp[0]._id }
    });

    return "Done";
  };

  async resendConfirmEmail(data: ResendConfirmEmailDto): Promise<string> {
    const { email } = data;
    const user = await this.userRepository.findOne({
      filter: { email, confirmedAt: { $exists: false } },
      options: {
        populate: [
          {
            path: 'otp',
            match: { type: OtpEnum.ConfirmEmail }
          }
        ]
      }
    });
    console.log({ user });

    if (!user) {
      throw new NotFoundException("Fail to find matching account");
    }

    if (user.otp?.length) {
      throw new ConflictException(`Sorry we can not grant you new OTP until the existing one become expired please try again after: ${user.otp[0].expiredAt}`);
    }

    await this.createConfirmEmailOtp(user._id)

    return "Done";
  };

  async login(data: LoginBodyDto): Promise<{access_token:string; refresh_token: string}> {
    const { email, password } = data;
    const user = await this.userRepository.findOne({
      filter: { email, confirmedAt: { $exists: true }, provider: ProviderEnum.SYSTEM }
    });

    if (!user) {
      throw new NotFoundException("Fail to find matching account")
    }

    if (! (await compareHash(password, user.password))) {
      throw new NotFoundException("Fail to find matching account")
    }

    const credentials = {
      access_token: await this.jwtService.signAsync({ sub:user._id }, {secret: 'jshefiujds', expiresIn: 60 }),
      refresh_token: await this.jwtService.signAsync({ sub:user._id }, {secret: 'jshefiujdsfdg', expiresIn: '1y' })
    };

    return credentials;
  };

};

import { Module } from '@nestjs/common';
import { AuthenticationController } from './auth.controller';
import { AuthenticationService } from './auth.service';
import { OtpRepository, UserRepository } from 'src/DB';
import { OtpModel } from 'src/DB/model/otp.model';
import { SharedAuthenticationModule, SecurityService } from 'src/common';

@Module({
  imports: [SharedAuthenticationModule, OtpModel],
  controllers: [AuthenticationController],
  providers: [AuthenticationService, SecurityService, OtpRepository],
  exports: [AuthenticationService],
})
export class AuthenticationModule {}

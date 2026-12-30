import { Module } from '@nestjs/common';
import { AuthenticationController } from './auth.controller';
import { AuthenticationService } from './auth.service';
import { SharedAuthenticationModule } from '../../common';
import { OtpModel, OtpRepository } from '../../DB';



@Module({
  imports: [SharedAuthenticationModule, OtpModel],
  controllers: [AuthenticationController],
  providers: [AuthenticationService, OtpRepository],
  exports: [AuthenticationService],
})
export class AuthenticationModule {}

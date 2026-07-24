import { Body, Controller, HttpCode, HttpStatus, Post, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { AuthenticationService } from './auth.service';
import { ConfirmEmailDto, LoginBodyDto, ResendConfirmEmailDto, SignupBodyDto } from './dto/signup.dto';
import { IResponse, successResponse } from 'src/common';
import { LoginResponse } from './entities/auth.entity';




@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true
  })
)
@Controller('auth')
export class AuthenticationController {
  constructor(private readonly authenticationService: AuthenticationService) {}

  @Post('signup')
  async signup(
    @Body()
    body: SignupBodyDto
  ): Promise<IResponse> {
    console.log({ body });
    
    await this.authenticationService.signup(body);
    return successResponse();
  }

  @Post('resend-confirm-email')
  async resendConfirmEmail(
    @Body()
    body: ResendConfirmEmailDto
  ): Promise<IResponse> {
    console.log({ body });
    
    await this.authenticationService.resendConfirmEmail(body);
    return successResponse();
  }

  @Post('confirm-email')
  async confirmEmail(
    @Body()
    body: ConfirmEmailDto
  ): Promise<IResponse> {
    console.log({ body });
    
    await this.authenticationService.confirmEmail(body);
    return successResponse();
  }

  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(
    @Body()
    body: LoginBodyDto
  ): Promise<IResponse<LoginResponse>> {
    const credentials = await this.authenticationService.login(body)
    
    return successResponse<LoginResponse>({ message: "Done", data: { credentials } });
  }

}

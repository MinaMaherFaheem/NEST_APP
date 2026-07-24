import { TokenRepository, UserModel, UserRepository } from 'src/DB';
import { TokenModel } from 'src/DB/model/token.model';
import { TokenService } from 'src/common/services/token.service';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [UserModel, TokenModel],
  controllers: [],
  providers: [
    JwtService,
    UserRepository,
    TokenRepository,
    TokenService
  ],
  exports: [
    UserRepository,
    JwtService,
    UserRepository,
    TokenRepository,
    TokenService,
    TokenModel,
    UserModel,
],
})
export class SharedAuthenticationModule {}
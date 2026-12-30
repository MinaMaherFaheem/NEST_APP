import { JwtService } from '@nestjs/jwt';
import { TokenModel, UserModel, UserRepository } from '../../DB';
import { Global, Module } from '@nestjs/common';
import { createClient } from 'redis';
import { TokenService } from '../services/token.service';


@Global()
@Module({
  imports: [UserModel, TokenModel],
controllers: [],
  providers: [
    JwtService,
    UserRepository,
    TokenService,
    {
      provide: 'REDIS_CLIENT',
      useFactory: async () => {
        const client = createClient({
          url: 'redis://localhost:6379', // or your VPS URL
        });

        client.on('error', (err) => console.error('Redis Client Error', err));

        await client.connect();
        console.log('✅ Redis connected');

        return client;
      }
    },
  ],
  exports: [
    UserRepository,
    JwtService,
    UserRepository,
    TokenService,
    TokenModel,
    UserModel,
    'REDIS_CLIENT',
],
})
export class SharedAuthenticationModule {}
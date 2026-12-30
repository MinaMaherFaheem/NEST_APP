import { Module } from '@nestjs/common';
import { RealtimeGateway } from './gateway';
import { SharedAuthenticationModule } from '../../common';

@Module({
  imports: [SharedAuthenticationModule],
  providers: [RealtimeGateway],
})
export class RealtimeModule {}
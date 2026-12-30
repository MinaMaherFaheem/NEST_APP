import { Socket } from 'socket.io';
import { UserDocument } from '../../DB';
import { JwtPayload } from 'jsonwebtoken';

export interface ISocketAuth extends Socket {
  credentials: {
    user: UserDocument;
    decoded: JwtPayload;
  };
}

import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Server, Socket } from 'socket.io';
import { Auth, type ISocketAuth, RoleEnum, TokenEnum, User } from "../../common";
import { getSocketAuth } from "../../common/utils/socket";
import { connectedSockets, type UserDocument } from "../../DB";
import { Types } from "mongoose";
import { TokenService } from '../../common/services/token.service';


@WebSocketGateway({
  cors: {
    origin: '*',
  },
  // namespace: 'public',
})
export class RealtimeGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  private readonly server: Server;

  constructor(private readonly tokenService: TokenService) { }

  afterInit(server: Server) {
    console.log('Realtime gateway starred 🚀🚀🌸');
  }

  async handleConnection(client: ISocketAuth) {
    try {
      const authorization = getSocketAuth(client);
      const { user, decoded } = await this.tokenService.decodeToken({
        authorization,
        tokenType: TokenEnum.access,
      });
      const userTaps = connectedSockets.get(user._id.toString()) || [];
      userTaps.push(client.id);
      connectedSockets.set(user._id.toString(), userTaps);
      client.credentials = { user, decoded };
    } catch (error) {
      client.emit(
        'exception', error instanceof Error ? error.message : 'something went wrong',
      );
    }
  }

  handleDisconnect(client: ISocketAuth) {
    const userId = client.credentials?.user?._id?.toString() as string;

    const remainingTabs =
      connectedSockets.get(userId)?.filter((tab: string) => {
        return tab !== client.id;
      }) || [];

    if (remainingTabs.length) {
      connectedSockets.set(userId, remainingTabs);
    } else {
      connectedSockets.delete(userId);
      this.server.emit('offline_user', userId);
    }

    console.log(`Logout ::: ${client.id}`);
    console.log({ "After logout": connectedSockets });
  }

  @Auth([RoleEnum.user, RoleEnum.admin])
  @SubscribeMessage('sayHi')
  sayHi(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
    @User() user: UserDocument,
  ): string {
    this.server.emit('sayHi', 'NEST TO FE');
    return 'Received data';
  }
"pewer"
  changeProductStock(products: { productId: Types.ObjectId, stock: number }[]) {
    this.server.emit('changeProductStock', products);
  }

}
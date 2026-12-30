import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { TokenEnum, tokenName, TokenService } from "../..";
import { getSocketAuth } from "../../utils/socket";


@Injectable()
export class AuthenticationGuard implements CanActivate {
    constructor(
        private readonly tokenService: TokenService,
        private readonly reflector: Reflector,
    ) {};
    async canActivate(context: ExecutionContext): Promise<boolean> {
        const tokenType: TokenEnum = 
        this.reflector.getAllAndOverride<TokenEnum>(tokenName,[
            context.getHandler(),
            context.getClass(),
        ]) ?? TokenEnum.access;

        let req: any;
        let authorization: string = '';
        switch(context.getType()){
            case 'http':
                const httpCtx = context.switchToHttp();
                req = httpCtx.getRequest();
                authorization = req.headers.authorization;
                break;
            
            case 'ws':
                const ws_context = context.switchToWs();
                req = ws_context.getClient();
                authorization = getSocketAuth(req);

            default:
                break
        };

        if (!authorization) {
            return false;
        };
        const { decoded, user } = await this.tokenService.decodeToken({
            authorization,
            tokenType
        }) 
        req.credentials = { decoded, user };
        return true;
    }
};
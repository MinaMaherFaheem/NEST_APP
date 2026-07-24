import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { RoleEnum, TokenEnum, tokenName } from "src/common";
import { roleName } from "src/common/decorators/role.decorator";


@Injectable()
export class AuthorizationGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
    ) {};
    canActivate(context: ExecutionContext): boolean {
        const accessRoles: RoleEnum[] = 
        this.reflector.getAllAndOverride<RoleEnum[]>(roleName,[
            context.getHandler(),
            context.getClass(),
        ]) ?? [];

        let role: RoleEnum = RoleEnum.user;
        switch(context.getType()){
            case 'http':
                role = context.switchToHttp().getRequest().credentials.user.role;
                break;

            default:
                break
        };

        return accessRoles.includes(role);
    }
}
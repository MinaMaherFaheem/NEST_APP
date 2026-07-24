import { UseGuards, applyDecorators } from "@nestjs/common";
import { Token } from "./tokenType.decorator";
import { Roles } from "./role.decorator";
import { AuthenticationGuard, AuthorizationGuard } from "../guards";
import { RoleEnum, TokenEnum } from "../enums";


export function Auth(roles: RoleEnum[], type: TokenEnum = TokenEnum.access) {
    return applyDecorators(
        Token(type),
        Roles(roles),
        UseGuards(AuthenticationGuard, AuthorizationGuard)
    );
};
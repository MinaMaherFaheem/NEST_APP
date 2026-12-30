import { MinLength, MaxLength, IsString } from "class-validator";
import { IBrand } from "../../../common";

export class CreateBrandDto implements Partial<IBrand> {

    @MaxLength(25)
    @MinLength(2)
    @IsString()
    name!: string;

    @MaxLength(25)
    @MinLength(2)
    @IsString()
    slogan!: string;
}

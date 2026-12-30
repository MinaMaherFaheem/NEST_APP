import { MinLength, MaxLength, IsString, IsOptional, Validate } from "class-validator";
import { IBrand, ICategory, MongoDBIds } from "../../../common";
import { Types } from "mongoose";

export class CreateCategoryDto implements Partial<ICategory> {

    @MaxLength(25)
    @MinLength(2)
    @IsString()
    name!: string;

    @MaxLength(5000)
    @MinLength(2)
    @IsString()
    @IsOptional()
    description!: string;

    @Validate(MongoDBIds)
    @IsOptional()
    brands!: Types.ObjectId[];
}

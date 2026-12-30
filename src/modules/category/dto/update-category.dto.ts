import { PartialType } from '@nestjs/mapped-types';
import { CreateCategoryDto } from './create-category.dto';
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Validate } from "class-validator";
import { Types } from "mongoose";
import { ContainField, MongoDBIds } from '../../../common';
import { Type } from 'class-transformer';


@ContainField()
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {

    @Validate(MongoDBIds)
    @IsOptional()
    removeBrands?: Types.ObjectId[]
}

export class CategoryParamsDto {

    @IsMongoId()
    categoryId!: Types.ObjectId;
}


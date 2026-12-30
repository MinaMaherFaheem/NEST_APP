import { PartialType } from '@nestjs/mapped-types';
import { CreateCouponDto } from './create-coupon.dto';
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from "class-validator";
import { Types } from "mongoose";
import { ContainField } from '../../../common';
import { Type } from 'class-transformer';


@ContainField()
export class UpdateCouponDto extends PartialType(CreateCouponDto) {}

export class CouponParamsDto {

    @IsMongoId()
    couponId: Types.ObjectId;
}

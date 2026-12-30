import { MinLength, MaxLength, IsString, IsPositive, IsNumber, IsDateString, IsNotEmpty, IsEnum } from "class-validator";
import { CouponEnum, ICoupon } from "../../../common";
import { Type } from "class-transformer";

export class CreateCouponDto implements Partial<ICoupon> {

    @IsNotEmpty()
    @IsString()
    name: string;

    @IsEnum(CouponEnum)
    type: CouponEnum;

    @IsDateString()
    startDate: Date;
    @IsDateString()
    endDate: Date;

    @Type(() => Number)
    @IsPositive()
    @IsNumber()
    discount: number;
    @Type(() => Number)
    @IsPositive()
    @IsNumber()
    duration: number;

}

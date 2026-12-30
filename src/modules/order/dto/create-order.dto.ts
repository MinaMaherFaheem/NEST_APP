import { IsString, IsNotEmpty, IsOptional, IsMongoId, Matches, IsEnum } from "class-validator";
import { IOrder, PaymentEnum } from "../../../common";
import { Types } from "mongoose";



export class OrderParamDto  {

    @IsMongoId()
    orderId: Types.ObjectId
}


export class CreateOrderDto implements Partial<IOrder> {

    @IsOptional()
    @IsMongoId()
    coupon?: Types.ObjectId;

    @IsNotEmpty()
    @IsString()
    address: string;

    @IsNotEmpty()
    @IsOptional()
    @IsString()
    note?: string;

    @Matches(/^(002|\+2)?01[0125][0-9]{8}$/)
    phone: string;

    @IsEnum(PaymentEnum)
    payment: PaymentEnum;

}

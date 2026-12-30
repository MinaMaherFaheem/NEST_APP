import { PartialType } from '@nestjs/mapped-types';
import { CreateOrderDto } from './create-order.dto';
import { IsMongoId} from "class-validator";
import { Types } from "mongoose";
import { ContainField } from '../../../common';


@ContainField()
export class UpdateOrderDto extends PartialType(CreateOrderDto) {}

export class OrderParamsDto {

    @IsMongoId()
    orderId: Types.ObjectId;
}

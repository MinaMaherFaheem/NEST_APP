import { PartialType } from '@nestjs/mapped-types';
import { CreateCartDto } from './create-cart.dto';
import { validate, Validate } from 'class-validator';
import { Types } from 'mongoose';
import { MongoDBIds } from '../../../common';


export class RemoveItemsFromCartDto {

  @Validate(MongoDBIds)
  productIds:Types.ObjectId[];
}

export class UpdateCartDto extends PartialType(CreateCartDto) {}


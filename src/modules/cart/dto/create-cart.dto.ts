import { Types } from "mongoose";
import { ICartProduct, IProduct } from "../../../common";
import { IsMongoId, IsNumber, IsPositive, Min } from "class-validator";

export class CreateCartDto implements Partial<ICartProduct> {

  @IsMongoId()
  productId?: Types.ObjectId | IProduct | undefined;

  @Min(2)
  @IsPositive()
  @IsNumber()
  quantity!: number;

}

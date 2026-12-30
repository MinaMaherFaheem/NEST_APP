import { Injectable } from "@nestjs/common";
import { DatabaseRepository } from "./database.repository";
import { InjectModel } from "@nestjs/mongoose";
import { CouponDocument as TDocument, Coupon } from "../model";
import { Model } from "mongoose";



@Injectable()
export class CouponRepository extends DatabaseRepository<Coupon> {
    constructor(@InjectModel(Coupon.name)  protected override readonly model:Model<TDocument>) {
        super(model)
    }

}
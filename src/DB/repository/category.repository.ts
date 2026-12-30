import { Injectable } from "@nestjs/common";
import { DatabaseRepository } from "./database.repository";
import { InjectModel } from "@nestjs/mongoose";
import { CategoryDocument as TDocument, Category } from "../model";
import { Model } from "mongoose";



@Injectable()
export class CategoryRepository extends DatabaseRepository<Category> {
    constructor(@InjectModel(Category.name)  protected override readonly model:Model<TDocument>) {
        super(model)
    }

}
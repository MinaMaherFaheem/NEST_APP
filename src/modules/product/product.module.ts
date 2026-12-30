import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { BrandModel, BrandRepository, CategoryModel, CategoryRepository, ProductModel, ProductRepository } from '../../DB';
import { S3Service } from '../../common/services';

@Module({
  imports:[ProductModel, CategoryModel, BrandModel],
  controllers: [ProductController],
  providers: [ProductService, BrandRepository, ProductRepository, CategoryRepository, S3Service],
})
export class ProductModule {}

import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { BrandModel, BrandRepository, CategoryModel, CategoryRepository } from '../../DB';
import { S3Service } from '../../common/services';

@Module({
  imports: [CategoryModel, BrandModel],
  controllers: [CategoryController],
  providers: [CategoryService, BrandRepository, CategoryRepository, S3Service],
})
export class CategoryModule {}

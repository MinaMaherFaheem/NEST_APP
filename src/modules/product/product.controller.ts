import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFiles, ParseFilePipe, UsePipes, ValidationPipe, Query, Inject } from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductParamDto, UpdateProductAttachmentDto, UpdateProductDto } from './dto/update-product.dto';
import { Auth, GetAllDto, GetAllResponse, IProduct, IResponse, RoleEnum, StorageEnum, successResponse, TTL, User } from '../../common';
import { cloudFileUploud, fileValidation } from '../../common/utils/multer';
import { FilesInterceptor } from '@nestjs/platform-express';
import { endpoint } from './product.authorization';
import type { UserDocument } from '../../DB';
import { ProductResponse } from './entities/product.entity';
import { type RedisClientType } from 'redis';
import { RedisCacheInterceptor } from '../../common/intersceptors';
import { Observable, of } from 'rxjs';



@UsePipes(new ValidationPipe({whitelist:true, forbidNonWhitelisted:true}))
@Controller('product')
export class ProductController {
  constructor(
    @Inject('REDIS_CLIENT') private readonly redisClient: RedisClientType,
    private readonly productService: ProductService
  ) { }


  @UseInterceptors(
      FilesInterceptor(
        'attachment',
        5,
        cloudFileUploud({ validation: fileValidation.image,storageApproach: StorageEnum.disk })
      ) 
    )
  @Auth(endpoint.create)
  @Post()
  async create(
    @UploadedFiles(ParseFilePipe) files: Express.Multer.File[],
    @User() user: UserDocument,
    @Body() createProductDto: CreateProductDto
  ): Promise<IResponse<ProductResponse>> {
    const product = await this.productService.create(createProductDto, files, user);
    return successResponse<ProductResponse>({status:201, data: {product}})
  }

  @Auth(endpoint.create)
  @Patch(':productId')
  async update(
    @Param() params: ProductParamDto,
    @Body() updateProductDto: UpdateProductDto,
    @User() user: UserDocument
  ):Promise<IResponse<ProductResponse>> {
    const product = await this.productService.update(params.productId, updateProductDto, user);
    return successResponse<ProductResponse>({data: {product}})
  }

  @UseInterceptors(
    FilesInterceptor(
      'attachment',
      5,
      cloudFileUploud({ validation: fileValidation.image,storageApproach: StorageEnum.disk })
    ) 
  )
  @Auth(endpoint.create)
  @Patch(':productId/attachment')
  async updateAttachment(
    @Param() params: ProductParamDto,
    @Body() updateProductAttachmentDto: UpdateProductAttachmentDto,
    @User() user: UserDocument,
    @UploadedFiles(new ParseFilePipe({fileIsRequired: false})) files?: Express.Multer.File[],
  ):Promise<IResponse<ProductResponse>> {
    const product = await this.productService.updateAttachment(params.productId, updateProductAttachmentDto, user, files);
    return successResponse<ProductResponse>({data: {product}})
  }

  @Auth(endpoint.create)
  @Delete(':productId/freeze')
  async freeze(@Param() params: ProductParamDto, @User() user: UserDocument):Promise<IResponse> {
    await this.productService.freeze(params.productId, user);
    return successResponse()
  }

  @Auth(endpoint.create)
  @Patch(':productId/restore')
  async restore(@Param() params: ProductParamDto, @User() user: UserDocument):Promise<IResponse<ProductResponse>> {
    const product = await this.productService.restore(params.productId, user);
    return successResponse<ProductResponse>({data: {product}})
  }

  @Auth(endpoint.create)
  @Delete(':productId')
  async remove(@Param() Param: ProductParamDto, @User() user: UserDocument) {
    await this.productService.remove(Param.productId, user);
    return successResponse()
  }

  @TTL(50)
  @UseInterceptors(RedisCacheInterceptor)
  @Get()
  async findAll(@Query() query: GetAllDto):Promise<Observable<IResponse<GetAllResponse<IProduct>>>> {
    const result = await this.productService.findAll(query);
    return of(successResponse<GetAllResponse<IProduct>>({data: { result}}));
  }

  @Auth(endpoint.create)
  @Get('/archive')
  async findAllArchive(@Query() query: GetAllDto):Promise<IResponse<GetAllResponse<IProduct>>> {
    const result = await this.productService.findAll(query, true);
    return successResponse<GetAllResponse<IProduct>>({data: { result}});
  }

  @Get(':productId')  
  async findOne(@Param() params: ProductParamDto) {
    const product = await this.productService.findOne(params.productId);
    return successResponse<ProductResponse>({data: { product}});
  }

  @Auth(endpoint.create)
  @Get(':productId/archive')
  async findOneArchive(@Param() params: ProductParamDto) {
    const product = await this.productService.findOne(params.productId, true);
    return successResponse<ProductResponse>({data: { product}});
  }

  @Auth([RoleEnum.user])
  @Patch(':productId/add-to-wishlist')
  async addToWishlist(
    @User() user: UserDocument,
    @Param() params: ProductParamDto,
  ):Promise<IResponse<ProductResponse>> {
    const product = await this.productService.addToWishlist(user, params.productId);
    return successResponse<ProductResponse>({data: {product}})
  }

  @Auth([RoleEnum.user])
  @Patch(':productId/remove-from-wishlist')
  async removeFromWishlist(
    @User() user: UserDocument,
    @Param() params: ProductParamDto,
  ):Promise<IResponse> {
    await this.productService.removeFromWishlist(user, params.productId);
    return successResponse()
  }

}

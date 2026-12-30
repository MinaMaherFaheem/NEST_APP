import { Controller, Get, Post, Body, Patch, Param, Delete, UploadedFile, ParseFilePipe, UseInterceptors, UsePipes, ValidationPipe, Query } from '@nestjs/common';
import { BrandService } from './brand.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { Auth, GetAllDto, GetAllResponse,IBrand, IResponse, User, successResponse } from '../../common';
import type { UserDocument } from '../../DB';
import { FileInterceptor } from '@nestjs/platform-express';
import { cloudFileUploud, fileValidation } from '../../common/utils/multer';
import { BrandResponse } from './entities/brand.entity';
import { endpoint } from './brand.authorization';
import { BrandParamsDto, UpdateBrandDto } from './dto/update-brand.dto';

@UsePipes(new ValidationPipe({whitelist:true, forbidNonWhitelisted:true}))
@Controller('brand')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @UseInterceptors(
    FileInterceptor(
      'attachment',
      cloudFileUploud({ validation: fileValidation.image })
    )
  )
  @Auth(endpoint.create)
  @Post()
  async create(
    @User() user: UserDocument,
    @Body() createBrandDto: CreateBrandDto,
    @UploadedFile(ParseFilePipe) file: Express.Multer.File,
  ): Promise<IResponse<BrandResponse>> {
    const brand = await this.brandService.create(createBrandDto, file, user)
    return successResponse<BrandResponse>({ status:201, data: { brand } }) ;
  }

  @Auth(endpoint.create)
  @Patch(':brandId')
  async update(@Param() params: BrandParamsDto, @Body() updateBrandDto: UpdateBrandDto, user:UserDocument):Promise<IResponse<BrandResponse>> {
    const brand = await this.brandService.update(params.brandId, updateBrandDto, user);
    return successResponse<BrandResponse>({data: {brand}}) ;
  }

  @UseInterceptors(
    FileInterceptor('attachment',
      cloudFileUploud({validation: fileValidation.image})
    )
  )
  @Auth(endpoint.create)
  @Patch(':brandId/attachment')
  async updateAttachment(@Param() params: BrandParamsDto, @UploadedFile(ParseFilePipe) file: Express.Multer.File, user:UserDocument):Promise<IResponse<BrandResponse>> {
    const brand = await this.brandService.updateAttachment(params.brandId, file, user);
    return successResponse<BrandResponse>({data: {brand}}) ;
  }

  @Auth(endpoint.create)
  @Delete(':brandId/freeze')
  async freeze(@Param() params: BrandParamsDto, @User() user: UserDocument):Promise<IResponse> {
    await this.brandService.freeze(params.brandId, user);
    return successResponse()
  }

  @Auth(endpoint.create)
  @Patch(':brandId/restore')
  async restore(@Param() params: BrandParamsDto, @User() user: UserDocument):Promise<IResponse<BrandResponse>> {
    const brand = await this.brandService.restore(params.brandId, user);
    return successResponse<BrandResponse>({data: {brand}})
  }

  @Auth(endpoint.create)
  @Delete(':brandId')
  async remove(@Param() Param: BrandParamsDto, @User() user: UserDocument) {
    await this.brandService.remove(Param.brandId, user);
    return successResponse()
  }


  @Get()
  async findAll(@Query() query: GetAllDto):Promise<IResponse<GetAllResponse<IBrand>>> {
    const result = await this.brandService.findAll(query);
    return successResponse<GetAllResponse<IBrand>>({data: { result}});
  }

  @Auth(endpoint.create)
  @Get('/archive')
  async findAllArchive(@Query() query: GetAllDto):Promise<IResponse<GetAllResponse<IBrand>>> {
    const result = await this.brandService.findAll(query, true);
    return successResponse<GetAllResponse<IBrand>>({data: { result}});
  }

  @Get(':brandId')  
  async findOne(@Param() params: BrandParamsDto) {
    const brand = await this.brandService.findOne(params.brandId);
    return successResponse<BrandResponse>({data: { brand}});
  }

  @Auth(endpoint.create)
  @Get(':brandId/archive')
  async findOneArchive(@Param() params: BrandParamsDto) {
    const brand = await this.brandService.findOne(params.brandId, true);
    return successResponse<BrandResponse>({data: { brand}});
  }

}

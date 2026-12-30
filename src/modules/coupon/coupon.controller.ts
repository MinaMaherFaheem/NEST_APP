import { Controller, Get, Post, Body, Patch, Param, Delete, UploadedFile, ParseFilePipe, UseInterceptors, UsePipes, ValidationPipe, Query } from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { Auth, GetAllDto, GetAllResponse,ICoupon, IResponse, User, successResponse } from '../../common';
import type { UserDocument } from '../../DB';
import { FileInterceptor } from '@nestjs/platform-express';
import { cloudFileUploud, fileValidation } from '../../common/utils/multer';
import { CouponResponse } from './entities/coupon.entity';
import { endpoint } from './coupon.authorization';
import { CouponParamsDto, UpdateCouponDto } from './dto/update-coupon.dto';



@UsePipes(new ValidationPipe({whitelist:true, forbidNonWhitelisted:true}))
@Controller('coupon')
export class CouponController {
  constructor(
    private readonly couponService: CouponService
  ) {}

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
    @Body() createCouponDto: CreateCouponDto,
    @UploadedFile(ParseFilePipe) file: Express.Multer.File,
  ): Promise<IResponse<CouponResponse>> {
    const coupon = await this.couponService.create(createCouponDto, file, user)
    return successResponse<CouponResponse>({ status:201, data: { coupon } }) ;
  }

}

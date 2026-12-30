import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { CouponDocument, CouponRepository, UserDocument } from '../../DB';
import { S3Service } from '../../common/services/s3.service';
import { FolderEnum } from '../../common';



@Injectable()
export class CouponService {
  constructor(
    private readonly couponRepository: CouponRepository,
    private readonly s3Service: S3Service,
  ) {}

  async create(
    createCouponDto: CreateCouponDto,
    file: Express.Multer.File,
    user: UserDocument
  ):Promise<CouponDocument> {

    const checkDuplicated = await this.couponRepository.findOne({
      filter: {
        name: createCouponDto.name,
        paranoId: false
      }
    });
    if (checkDuplicated) {
      throw new ConflictException("Duplicated Coupon name");
    }

    const image = await this.s3Service.uploadFile({
      file,
      path: FolderEnum.Coupon
    });

    const [coupon] = await this.couponRepository.create({
      data: [{
        ...createCouponDto,
        image,
        createdBy: user._id
      }]
    });
    if (!coupon) {
      await this.s3Service.deleteFile({ Key: image });
      throw new BadRequestException("Fail to create this Coupon resource");
    }

    return coupon;
  }

}

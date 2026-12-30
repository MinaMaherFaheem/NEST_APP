import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductAttachmentDto, UpdateProductDto } from './dto/update-product.dto';
import { BrandRepository, CategoryRepository, Lean, ProductDocument, UserDocument, UserRepository } from '../../DB';
import { ProductRepository } from './../../DB/repository/product.repository';
import { S3Service } from './../../common/services/s3.service';
import { FolderEnum, GetAllDto } from '../../common';
import { randomUUID } from 'crypto';
import { Types } from 'mongoose';

@Injectable()
export class ProductService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly brandRepository: BrandRepository,
    private readonly categoryRepository: CategoryRepository,
    private readonly productRepository: ProductRepository,
    private readonly s3Service: S3Service,
  ) {}

  async create(
    createProductDto: CreateProductDto,
    files: Express.Multer.File[],
    user: UserDocument
  ): Promise<ProductDocument> {

    const {originalPrice, description, discountPercent, name, stock} = createProductDto;

    const category = await this.categoryRepository.findOne({
      filter: {_id: createProductDto.category}
    });
    if (!category) {
      throw new NotFoundException("Fail to find matching category instance")
    }
    createProductDto.category = category._id;

    const brand = await this.brandRepository.findOne({
      filter: {_id: createProductDto.brand}
    });
    if (!brand) {
      throw new NotFoundException("Fail to find matching brand instance")
    }
    createProductDto.brand = brand._id;

    let assetFolderId = randomUUID()
    const images = await this.s3Service.uploadFiles({
      files,
      path: `${FolderEnum.Category}/${createProductDto.category}/${FolderEnum.Product}/${assetFolderId}`
    })

    const [product] = await this.productRepository.create({
      data: [
        {
          category: category._id,
          brand: brand._id,
          name,
          description,
          originalPrice,
          discountPercent,
          salePrice: originalPrice - (originalPrice * ((discountPercent || 0) / 100)),
          stock,
          assetFolderId,
          images,
          createdBy: user._id
        }
      ]
    });
    if (!product) {
      await this.s3Service.deleteFiles({urls: images})
      throw new BadRequestException("Fail to create this product instance")
    };

    return product;
  }

  async update(
    productId: Types.ObjectId,
    updateProductDto: UpdateProductDto,
    user: UserDocument
  ): Promise<ProductDocument> {

    const product = await this.productRepository.findOne({
      filter: {_id: productId}
    });
    if (!product) {
      throw new BadRequestException("Fail to find matching product instance")
    };
    if (updateProductDto.category) {
      const category = await this.categoryRepository.findOne({
        filter: {_id: updateProductDto.category}
      });
      if (!category) {
        throw new NotFoundException("Fail to find matching category instance")
      }
      updateProductDto.category = category._id;
    }

    if (updateProductDto.brand) {
      const brand = await this.brandRepository.findOne({
        filter: {_id: updateProductDto.brand}
      });
      if (!brand) {
        throw new NotFoundException("Fail to find matching brand instance")
      }
      updateProductDto.brand = brand._id;
    }

    let salePrice = product.salePrice;
    if (updateProductDto.originalPrice || updateProductDto.discountPercent) {
      const originalPrice = updateProductDto.originalPrice ?? product.originalPrice;
      const discountPercent = updateProductDto.discountPercent ?? product.discountPercent;
      const finalPrice = originalPrice - (originalPrice * (discountPercent / 100));
      salePrice = finalPrice > 0 ? finalPrice:1;
    }

    const updatedProduct = await this.productRepository.findOneAndUpdate({
      filter: {_id: productId},
      update: {
        ...updateProductDto,
        salePrice,
        updatedBy: user._id
      }
    }) as ProductDocument;

    if (!updatedProduct) {
      throw new BadRequestException("Fail to update this product instance")
    };

    return updatedProduct;
  }

  async updateAttachment(
    productId: Types.ObjectId,
    updateProductAttachmentDto: UpdateProductAttachmentDto,
    user: UserDocument,
    files?: Express.Multer.File[]
  ): Promise<ProductDocument> {

    const product = await this.productRepository.findOne({
      filter: {_id: productId},
      options: {
        populate: [{
          path: "category"
        }]
      }
    });
    if (!product) {
      throw new BadRequestException("Fail to find matching product instance")
    };

    let attachments:string[] = [];
    if (files?.length) {
      attachments = await this.s3Service.uploadFiles({
        files,
        path: `${FolderEnum.Category}/${(product.category as unknown as ProductDocument).assetFolderId}/${FolderEnum.Product}/${product.assetFolderId}`
      })
    }

    const removedAttachment = [... new Set(updateProductAttachmentDto.removedAttachments ?? [])];

    const updatedProduct = await this.productRepository.findOneAndUpdate({
      filter: {_id: productId},
      update: [
        {
          $set:{
            updatedBy: user._id,
            images: {
              $setUnion:[
                {
                  $setDifference: [
                    "$images",
                    removedAttachment
                  ]
                },
                attachments
              ]
            },
          }
        }
      ]
    }) as ProductDocument;

    if (!updatedProduct) {
      await this.s3Service.deleteFiles({urls: attachments})
      throw new BadRequestException("Fail to update this product instance")
    };
    await this.s3Service.deleteFiles({urls: removedAttachment})

    return updatedProduct
  }

  async freeze(
    productId: Types.ObjectId,
    user: UserDocument
  ):Promise<string> {

    const product = await this.productRepository.findOneAndUpdate({
      filter: {_id: productId},
      update: {
        freezedAt: new Date(),
        $unset: {restoredAt: true},
        updatedBy: user._id
      },
      options: {
        new: false
      }
    })

    if(!product){
      throw new NotFoundException('Fail to find matching product instance')
    }
    return "Done";
  }

  async restore(
    productId: Types.ObjectId,
    user: UserDocument
  ):Promise<ProductDocument | Lean<ProductDocument>> {

    const product = await this.productRepository.findOneAndUpdate({
      filter: {_id: productId , paranoId: false , freezedAt: {$exists: true}},
      update: {
        restoredAt: new Date(),
        $unset: {freezedAt: true},
        updatedBy: user._id
      },
      options: {
        new: false
      }
    })

    if(!product){
      throw new NotFoundException('Fail to find matching product instance')
    }
    return product;
  }

  async remove(
    productId: Types.ObjectId,
    user: UserDocument
  ):Promise<string> {

    const product = await this.productRepository.findOneAndDelete({
      filter: {_id: productId, paranoId: false , freezedAt: {$exists: true}}
    })

    if(!product){
      throw new NotFoundException('Fail to find matching product instance')
    }

    await this.s3Service.deleteFiles({urls: product.images})
    return "Done";
  }

  async findAll(data: GetAllDto, archive: boolean = false):Promise<{
          docsCount?: number;
          limit?: number;
          pages?: number;
          currentPage?: number | undefined;
          result: ProductDocument[] | Lean<ProductDocument>[];
        }> {
          const {page, size, search} = data;
          const result = await this.productRepository.paginate({
            filter:{
              ...(search ? {
                $or: [
                  {name: {$regex:search, $options:'i'}},
                  {slug: {$regex:search, $options:'i'}},
                  {description: {$regex:search, $options:'i'}},
                ]
              }: {}),
              ...(archive ? {paranoId: false , freezedAt: {$exists:true}}:{})
            },
            page,
            size
          }) 
    return result;
  };

  async findOne(productId: Types.ObjectId, archive: boolean = false):Promise<ProductDocument | Lean<ProductDocument>> {
      const product = await this.productRepository.findOne({
        filter:{
          _id: productId,
          ...(archive ? {paranoId: false , freezedAt: {$exists:true}}:{})
        },
      })
      if (!product) {
        throw new NotFoundException("Fail to find matching product instance")
      }
      return product;
  };

  async addToWishlist(
    user: UserDocument,
    productId: Types.ObjectId,
  ):Promise<ProductDocument | Lean<ProductDocument>> {
    const product = await this.productRepository.findOne({
      filter:{
        _id: productId,
      },
    })
    if (!product) {
      throw new NotFoundException("Fail to find matching product instance")
    }

    await this.userRepository.updateOne({
      filter:{
        _id: user._id,
      },
      update: {
        $addToSet: { wishlist: product._id }
      }
    })

    return product;
  };

  async removeFromWishlist(
    user: UserDocument,
    productId: Types.ObjectId,
  ):Promise<string> {

    await this.userRepository.updateOne({
      filter:{
        _id: user._id,
      },
      update: {
        $pull: { wishlist: Types.ObjectId.createFromHexString(productId as unknown as string) }
      }
    })

    return "Done";
  };

}

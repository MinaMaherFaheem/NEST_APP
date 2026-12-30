import { Controller, Get, Headers, MaxFileSizeValidator, ParseFilePipe, Patch, Post, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { UserService } from './user.service';
import { Observable, delay, of } from 'rxjs';
import { AnyFilesInterceptor, FileFieldsInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { cloudFileUploud } from '../../common/utils/multer/cloud.multer.options';
import { fileValidation } from '../../common/utils/multer';
import { ProfileResponse } from './entities/user.entity';
import { PreferredLanguageInterceptor } from '../../common/intersceptors';
import { Auth, IResponse, RoleEnum, StorageEnum, successResponse, User } from '../../common';
import { type UserDocument } from '../../DB';
import { IMulterFile } from './../../common/interfaces/multer.interface';


@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseInterceptors(PreferredLanguageInterceptor)
  @Auth([RoleEnum.superAdmin, RoleEnum.admin, RoleEnum.user])
  @Get()
  async profile(
    @User() user : UserDocument,
  ): Promise<IResponse<ProfileResponse>> {
    const profile = await this.userService.profile(user)
    return successResponse<ProfileResponse>({data: { profile }});
  }


  @UseInterceptors(
    FileInterceptor('profileImage', cloudFileUploud({ storageApproach:StorageEnum.disk, validation: fileValidation.image, fileSize: 2 }))
  )
  @Auth([RoleEnum.user])
  @Patch('profile-image')
  async profileImage(
    @User() user: UserDocument,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 })],
        fileIsRequired: true
      })
    )
    file: Express.Multer.File
  ): Promise<IResponse<ProfileResponse>> {
    const profile = await this.userService.profileImage(file, user)
    return successResponse<ProfileResponse>({ data: {profile} });
  }


  @UseInterceptors(
    AnyFilesInterceptor( cloudFileUploud({ storageApproach: StorageEnum.disk, validation: fileValidation.image, fileSize: 2 }))
  )
  @Auth([RoleEnum.user])
  @Patch('cover-image')
  coverImage(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 })],
        fileIsRequired: true
      })
    ) 
    files: Array<IMulterFile>
  ) {
    return { message: 'Done', files };
  }


  @UseInterceptors(
    FileFieldsInterceptor(
      [
        {name: 'profileImage', maxCount: 1},
        {name: 'coverImage', maxCount: 1},
      ],
      cloudFileUploud({
        validation: fileValidation.image,
        fileSize: 2 
        }
      )
    )
  )
  @Auth([RoleEnum.user])
  @Patch('image')
  image(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 })],
        fileIsRequired: true
      })
    ) 
    files: {
      profileImage: Array<IMulterFile>;
      coverImage: Array<IMulterFile>;
    }
  ) {
    return { message: 'Done', files };
  }

}

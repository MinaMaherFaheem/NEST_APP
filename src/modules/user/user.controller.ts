import { Controller, Get, Headers, MaxFileSizeValidator, ParseFilePipe, Patch, Post, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { UserService } from './user.service';
import { RoleEnum, StorageEnum, User, successResponse } from 'src/common';
import { Auth } from 'src/common/decorators/auth.decorator';
import type { UserDocument } from 'src/DB';
import { Observable, delay, of } from 'rxjs';
import { PreferredLanguageInterceptor } from 'src/common/intersceptors';
import { AnyFilesInterceptor, FileFieldsInterceptor, FileInterceptor } from '@nestjs/platform-express';
import type { IMulterFile, IResponse } from 'src/common';
import { cloudFileUploud } from '../../common/utils/multer/cloud.multer.options';
import { fileValidation } from '../../common/utils/multer';
import { IUser } from '../../common/interfaces';
import { ProfileResponse } from './entities/user.entity';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseInterceptors(PreferredLanguageInterceptor)
  @Auth([RoleEnum.admin, RoleEnum.user])
  @Get()
  profile(
    @Headers() header : any,
    @User() user : UserDocument
  ):Observable<any> {
    console.log({ user });
    return of([{ message: 'Done' }]).pipe(delay(200));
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
    file: IMulterFile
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

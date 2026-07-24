import { Injectable } from '@nestjs/common';
import { UserDocument } from 'src/DB';
import { IUser, StorageEnum } from 'src/common';

@Injectable()
export class UserService {
  constructor(private readonly s3Service: S3Service) {}


  async profileImage(
    file: Express.Multer.File,
    user: UserDocument
  ): Promise<UserDocument> {
    user.profilePicture = await this.s3Service.uploadFile({
      file,
      storageApproach: StorageEnum.disk,
      path:`user/${user._id.toString()}`
    })
    await user.save();
    return user;
  }

}

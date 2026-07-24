import { Types } from "mongoose";
import { GenderEnum, LanguageEnum, ProviderEnum } from "../enums";
import { OtpDocument } from "src/DB/model/otp.model";



export interface IUser {
  _id?: Types.ObjectId;

  firstName: string;
  lastName: string;
  username?: string;

  email: string;
  confirmEmail: Date;
  confirmedAt?: Date;


  password?: string;

  provider: ProviderEnum;
  preferredLanguage: LanguageEnum;
  gender: GenderEnum;

  changeCredentialsTime?: Date;

  otp?: OtpDocument[];

  profilePicture?: string;

  createdAt?: Date; 
  updatedAt?: Date; 

}

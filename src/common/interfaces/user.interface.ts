import { Types } from "mongoose";
import { GenderEnum, LanguageEnum, ProviderEnum } from "../enums";
import { OtpDocument } from "../../DB";
import { IProduct } from "./product.interface";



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

  freezedAt?: Date; 
  restoredAt?: Date; 
  createdAt?: Date; 
  updatedAt?: Date; 

  wishlist?: Types.ObjectId[] | IProduct[];

}

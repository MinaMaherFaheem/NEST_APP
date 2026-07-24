import { BadRequestException } from "@nestjs/common";
import { memoryStorage } from "multer";
import { StorageEnum } from "../../enums/multer.enum";
import { tmpdir } from "os";
import type { Request } from "express";
import { randomUUID } from "crypto";


export const cloudFileUploud = ({
    storageApproach = StorageEnum.memory,
    validation= [],
    fileSize=2,
}:{
    storageApproach?: StorageEnum;
    validation: string[];
    fileSize?: number ;
}) => {
  return {
    storage: storageApproach === StorageEnum.memory ? memoryStorage()
    : dickStorage({
        destination: tmpdir(),
        filename: function (
            req: Request,
            file: Express.Multer.File,
            callback
        ) {
            callback(null, `${randomUUID()}_${file.originalname}`)
        }
    }),

    fileFilter(req:Request, file:Express.Multer.File, callback: Function) {
        if (validation.includes(file.mimeType)) {
            return callback(null, true)
        }
        return callback(new BadRequestException("Invalid file format"));
    },

    limits: {
        fileSize: fileSize * 1024 * 1024
    }

  }
}
import { existsSync, mkdirSync } from 'fs';
import type { IMulterFile } from '../../interfaces/multer.interface';
import { randomUUID } from 'crypto';
import { BadRequestException } from '@nestjs/common';
import { Request } from 'express';
import { diskStorage } from 'multer';
import * as path from 'path';



export const localFileUploud = ({
  folder = 'public',
  validation = [],
  fileSize = 2,
}: {
  folder?: string;
  validation: string[];
  fileSize?: number;
}) => {
  let bathePath = `upload/${folder}`;
  return {
    storage: diskStorage({
      destination(req: Request, file: Express.Multer.File, callback: Function) {
        const fullPath = path.resolve(`./${bathePath}`);
        if (!existsSync(fullPath)) {
          mkdirSync(fullPath, { recursive: true });
        }
        callback(null, fullPath);
      },

      filename(req: Request, file: IMulterFile, callback: Function) {
        const fileName =
          randomUUID() + '_' + Date.now() + '_' + file.originalname;
        file.finalPath = bathePath + `/${fileName}`;
        callback(null, fileName);
      },
    }),

    fileFilter(req: Request, file: Express.Multer.File, callback: Function) {
      if (validation.includes(file.mimetype)) {
        return callback(null, true);
      }
      return callback(new BadRequestException('Invalid file format'));
    },

    limits: {
      fileSize: fileSize * 1024 * 1024,
    },
  };
};

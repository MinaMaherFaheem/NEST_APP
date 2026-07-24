import type { NextFunction, Request, Response } from "express";
import { BadRequestException } from "@nestjs/common";


export const PreAuth =  async (req: Request, res: Response, next: NextFunction) => {
    if (!(req.headers.authorization?.split(" ")?.length == 2)) {
        throw new BadRequestException("Missing authorization key");
    }
    next();
}

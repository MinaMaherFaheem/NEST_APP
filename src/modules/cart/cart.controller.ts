import { Controller, Post, Body,  UsePipes, ValidationPipe, Res, Patch, Delete, Get } from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { Auth, IResponse, RoleEnum, User, successResponse } from '../../common';
import type { UserDocument } from '../../DB';
import { CartResponse } from './entities/cart.entity';
import { type Response } from 'express';
import { RemoveItemsFromCartDto } from './dto/update-cart.dto';



@Auth([RoleEnum.user]) 
@UsePipes(new ValidationPipe({whitelist:true, forbidNonWhitelisted:true}))
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}


  @Post()
  async create(
    @User() user: UserDocument,
    @Body() createCartDto: CreateCartDto,
    @Res({ passthrough: true }) res: Response
  ):Promise<IResponse<CartResponse>> {
    const {cart, status} = await this.cartService.create(user, createCartDto);
    res.status(status);
    return successResponse<CartResponse>({status, data: {cart}});
  }

  @Patch("remove-from-cart")
  async removeFromCart(
    @User() user: UserDocument,
    @Body() removeItemsFromCartDto: RemoveItemsFromCartDto,
  ):Promise<IResponse<CartResponse>> {
    const cart = await this.cartService.removeFromCart(user, removeItemsFromCartDto);
    return successResponse<CartResponse>({ data: { cart } });
  }

  @Delete()
  async remove(
    @User() user: UserDocument,
  ):Promise<IResponse> {
    const cart = await this.cartService.remove(user);
    return successResponse();
  }

  @Get()
  async findOne(
    @User() user: UserDocument,
  ):Promise<IResponse<CartResponse>> {
    const cart = await this.cartService.findOne(user);
    return successResponse<CartResponse>({ data: { cart } });
  }

}

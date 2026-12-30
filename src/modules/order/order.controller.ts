import { Controller, Post, Body, UsePipes, ValidationPipe, Param, Req, Patch } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto, OrderParamDto } from './dto/create-order.dto';
import { Auth, IResponse, User, successResponse } from '../../common';
import type { UserDocument } from '../../DB';
import { OrderResponse } from './entities/order.entity';
import { endpoint } from './order.authorization';
import type { Request } from 'express';



@UsePipes(new ValidationPipe({whitelist:true, forbidNonWhitelisted:true}))
@Controller('order')
export class OrderController {
  constructor(
    private readonly orderService: OrderService
  ) {}


  @Auth(endpoint.createUser)
  @Post()
  async create(
    @User() user: UserDocument,
    @Body() createOrderDto: CreateOrderDto,
  ): Promise<IResponse<OrderResponse>> {
    const order = await this.orderService.create(createOrderDto, user)
    return successResponse<OrderResponse>({ status:201, data: { order } }) ;
  }

  @Auth(endpoint.createAdmins)
  @Patch(":orderId")
  async cancel(
    @User() user: UserDocument,
    @Param() params: OrderParamDto,
  ): Promise<IResponse<OrderResponse>> {
    const order = await this.orderService.cancel(params.orderId, user)
    return successResponse<OrderResponse>({ data: { order } }) ;
  }

  @Post("webhook")
  async webhook(
    @Req() req:Request,
  ) {
    await this.orderService.webhook(req)
    return successResponse();  
  }

  @Auth(endpoint.createUser)
  @Post(":orderId")
  async checkOut(
    @Param() params: OrderParamDto,
    @User() user: UserDocument,
  ): Promise<IResponse> {
    const session = await this.orderService.checkOut(params.orderId, user)
    return successResponse({ status:201, data: { session } }) ;
  }

}

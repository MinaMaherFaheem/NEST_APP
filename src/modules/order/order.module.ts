import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { CartModel, CartRepository, CouponModel, CouponRepository, OrderModel, OrderRepository, ProductModel, ProductRepository } from '../../DB';
import { CartService } from '../cart/cart.service';
import { PaymentService } from '../../common/services';
import { RealtimeGateway } from '../gateway/gateway';


@Module({
  imports: [OrderModel, ProductModel, CouponModel, CartModel],
  controllers: [OrderController],
  providers: [RealtimeGateway, OrderService, OrderRepository, ProductRepository, CouponRepository, CartRepository, CartService, PaymentService],
})
export class OrderModule {}

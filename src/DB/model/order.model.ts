import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types, UpdateQuery } from "mongoose";
import { IOrder, IOrderProduct, IProduct, OrderStatusEnum, PaymentEnum, } from "../../common";



@Schema({ timestamps: true, strictQuery: true })
export class OrderProduct implements IOrderProduct {

    @Prop({ type: Types.ObjectId, ref: "Product", required: true  })
    productId: Types.ObjectId | IProduct;

    @Prop({ type: Number, required: true })
    quantity: number;

    @Prop({ type: Number, required: true })
    unitPrice: number;
    @Prop({ type: Number, required: true })
    finalPrice: number;
}


@Schema({ timestamps: true, strictQuery: true })
export class Order implements IOrder {

    @Prop({ type: String, required:true, unique: true })
    orderId: string;

    @Prop({ type: String, required:true })
    address: string;
    @Prop({ type: String, required:false })
    note?: string;
    @Prop({ type: String, required:true })
    phone: string;

    @Prop({ type: Types.ObjectId, ref: "Coupon" })
    coupon: Types.ObjectId;

    @Prop({ type: String, required:false })
    cancelReason?: string;

    @Prop({ type: Number, default: 0 })
    discount: number;
    @Prop({ type: Number, required: true })
    total: number;
    @Prop({ type: Number })
    subtotal?: number;

    @Prop({ type: String, enum:PaymentEnum, default: PaymentEnum.Cash })
    payment: PaymentEnum;
    @Prop({ type: String, enum:OrderStatusEnum, default: function(this:Order) {
            return this.payment == PaymentEnum.Card ? OrderStatusEnum.Pending : OrderStatusEnum.Placed;
        } 
    })
    status: OrderStatusEnum;

    @Prop({ type: Date })
    paidAt?: Date;
    @Prop({ type: String, required: false })
    paymentIntent?: string;

    @Prop([OrderProduct])
    products: OrderProduct[];

    @Prop({ type: Types.ObjectId, ref:'User', required:true })
    createdBy: Types.ObjectId;
    @Prop({ type: Types.ObjectId, ref:'User' })
    updatedBy: Types.ObjectId;
    @Prop({ type: Date })
    freezedAt?: Date;
    @Prop({ type: Date })
    restoredAt?: Date;

    @Prop({ type: String })
    intentId: string;
}

export type OrderDocument = HydratedDocument<Order>;
const orderSchema = SchemaFactory.createForClass(Order);


orderSchema.pre('save', async function (next) {    

    if (this.isModified("total")) {
        this.subtotal = this.total - (this.total * this.discount)
    }
    // next();
});

orderSchema.pre(['updateOne','findOneAndUpdate'], async function (next) {    

    const query = this.getQuery();
    if (query.paranoId === false) {
        this.setQuery({...query})
    }else{
        this.setQuery({...query, freezedAt: {$exists: false}})
    }
    // next();
});

orderSchema.pre(['findOne','find'], async function (next) {    

    const query = this.getQuery();
    if (query.paranoId === false) {
        this.setQuery({...query})
    }else{
        this.setQuery({...query, freezedAt: {$exists: false}})
    }
    // next();
});



export const OrderModel = MongooseModule.forFeature([{ name: Order.name, schema: orderSchema }]);
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument } from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { CartService } from '../cart/cart.service';
import { ProductsService } from '../products/products.service';
import { OrderStatus } from '../common/enums/order-status.enum';

const SHIPPING_FLAT_RATE = 0;
const TAX_RATE = 0;

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    private readonly cartService: CartService,
    private readonly productsService: ProductsService,
  ) {}

  async create(userId: string, createOrderDto: CreateOrderDto) {
    const cart = await this.cartService.getCart(userId);
    if (!cart.items.length) {
      throw new BadRequestException('Cart is empty');
    }

    const orderItems = [];
    for (const item of cart.items as any[]) {
      const product = item.product;
      await this.productsService.decrementStock(product._id.toString(), item.quantity);
      orderItems.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        price: item.price,
        image: product.images?.[0],
      });
    }

    const itemsPrice = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const shippingPrice = SHIPPING_FLAT_RATE;
    const taxPrice = Math.round(itemsPrice * TAX_RATE * 100) / 100;
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    const order = await this.orderModel.create({
      user: userId,
      items: orderItems,
      shippingAddress: createOrderDto.shippingAddress,
      paymentMethod: createOrderDto.paymentMethod || 'cod',
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
    });

    await this.cartService.clearCart(userId);
    return order;
  }

  findAllForUser(userId: string) {
    return this.orderModel.find({ user: userId }).sort('-createdAt').exec();
  }

  findAll() {
    return this.orderModel.find().populate('user', 'name email').sort('-createdAt').exec();
  }

  async findOne(id: string, userId?: string, isAdmin = false) {
    const order = await this.orderModel.findById(id).populate('user', 'name email').exec();
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    if (!isAdmin && userId && order.user._id.toString() !== userId) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  async updateStatus(id: string, updateOrderStatusDto: UpdateOrderStatusDto) {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    order.status = updateOrderStatusDto.status;
    if (updateOrderStatusDto.status === OrderStatus.DELIVERED) {
      order.isDelivered = true;
      order.deliveredAt = new Date();
    }
    await order.save();
    return order;
  }
}

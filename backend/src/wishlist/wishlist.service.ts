import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Wishlist, WishlistDocument } from './schemas/wishlist.schema';
import { ProductsService } from '../products/products.service';

@Injectable()
export class WishlistService {
  constructor(
    @InjectModel(Wishlist.name) private wishlistModel: Model<WishlistDocument>,
    private readonly productsService: ProductsService,
  ) {}

  private async getOrCreate(userId: string): Promise<WishlistDocument> {
    let wishlist = await this.wishlistModel.findOne({ user: userId }).exec();
    if (!wishlist) {
      wishlist = await this.wishlistModel.create({ user: userId, products: [] });
    }
    return wishlist;
  }

  async getWishlist(userId: string) {
    const wishlist = await this.getOrCreate(userId);
    return wishlist.populate('products');
  }

  async addProduct(userId: string, productId: string) {
    await this.productsService.findOne(productId);
    const wishlist = await this.getOrCreate(userId);
    const alreadyAdded = wishlist.products.some((id) => id.toString() === productId);
    if (!alreadyAdded) {
      wishlist.products.push(productId as any);
      await wishlist.save();
    }
    return wishlist.populate('products');
  }

  async removeProduct(userId: string, productId: string) {
    const wishlist = await this.getOrCreate(userId);
    wishlist.products = wishlist.products.filter(
      (id) => id.toString() !== productId,
    ) as any;
    await wishlist.save();
    return wishlist.populate('products');
  }
}

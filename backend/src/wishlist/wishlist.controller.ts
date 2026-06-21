import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { AddWishlistItemDto } from './dto/add-wishlist-item.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('wishlist')
@UseGuards(JwtAuthGuard)
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  getWishlist(@CurrentUser() user: { userId: string }) {
    return this.wishlistService.getWishlist(user.userId);
  }

  @Post('items')
  addProduct(
    @CurrentUser() user: { userId: string },
    @Body() addWishlistItemDto: AddWishlistItemDto,
  ) {
    return this.wishlistService.addProduct(user.userId, addWishlistItemDto.productId);
  }

  @Delete('items/:productId')
  removeProduct(
    @CurrentUser() user: { userId: string },
    @Param('productId') productId: string,
  ) {
    return this.wishlistService.removeProduct(user.userId, productId);
  }
}

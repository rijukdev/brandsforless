import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Brand, BrandDocument } from './schemas/brand.schema';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';

@Injectable()
export class BrandsService {
  constructor(@InjectModel(Brand.name) private brandModel: Model<BrandDocument>) {}

  create(createBrandDto: CreateBrandDto) {
    return this.brandModel.create(createBrandDto);
  }

  findAll(featuredOnly = false) {
    // Unfiltered by default (mirrors SubClassesService.findAll) so admin can
    // see and manage inactive brands too; featured is for the public homepage strip.
    const filter = featuredOnly ? { isActive: true, isFeatured: true } : {};
    return this.brandModel.find(filter).sort('name').exec();
  }

  async findOne(id: string) {
    const brand = await this.brandModel.findById(id).exec();
    if (!brand) {
      throw new NotFoundException('Brand not found');
    }
    return brand;
  }

  async update(id: string, updateBrandDto: UpdateBrandDto) {
    const brand = await this.brandModel
      .findByIdAndUpdate(id, updateBrandDto, { new: true })
      .exec();
    if (!brand) {
      throw new NotFoundException('Brand not found');
    }
    return brand;
  }

  async remove(id: string) {
    const brand = await this.brandModel.findByIdAndDelete(id).exec();
    if (!brand) {
      throw new NotFoundException('Brand not found');
    }
    return brand;
  }
}

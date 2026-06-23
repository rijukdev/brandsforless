import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Division, DivisionDocument } from './schemas/division.schema';
import { CreateDivisionDto } from './dto/create-division.dto';
import { UpdateDivisionDto } from './dto/update-division.dto';

@Injectable()
export class DivisionsService {
  constructor(
    @InjectModel(Division.name) private divisionModel: Model<DivisionDocument>,
  ) {}

  create(createDivisionDto: CreateDivisionDto) {
    return this.divisionModel.create(createDivisionDto);
  }

  findAll(classId?: string) {
    const filter = classId ? { classes: classId } : {};
    return this.divisionModel.find(filter).populate('classes').sort('order name').exec();
  }

  async findOne(id: string) {
    const division = await this.divisionModel.findById(id).populate('classes').exec();
    if (!division) {
      throw new NotFoundException('Division not found');
    }
    return division;
  }

  async update(id: string, updateDivisionDto: UpdateDivisionDto) {
    const division = await this.divisionModel
      .findByIdAndUpdate(id, updateDivisionDto, { new: true })
      .exec();
    if (!division) {
      throw new NotFoundException('Division not found');
    }
    return division;
  }

  async remove(id: string) {
    const division = await this.divisionModel.findByIdAndDelete(id).exec();
    if (!division) {
      throw new NotFoundException('Division not found');
    }
    return division;
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Class, ClassDocument } from './schemas/class.schema';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';

@Injectable()
export class ClassesService {
  constructor(@InjectModel(Class.name) private classModel: Model<ClassDocument>) {}

  create(createClassDto: CreateClassDto) {
    return this.classModel.create(createClassDto);
  }

  findAll() {
    // Unfiltered (mirrors SubClassesService.findAll) so admin can see and
    // manage inactive classes too.
    return this.classModel.find().sort('order name').exec();
  }

  async findOne(id: string) {
    const klass = await this.classModel.findById(id).exec();
    if (!klass) {
      throw new NotFoundException('Class not found');
    }
    return klass;
  }

  async update(id: string, updateClassDto: UpdateClassDto) {
    const klass = await this.classModel
      .findByIdAndUpdate(id, updateClassDto, { new: true })
      .exec();
    if (!klass) {
      throw new NotFoundException('Class not found');
    }
    return klass;
  }

  async remove(id: string) {
    const klass = await this.classModel.findByIdAndDelete(id).exec();
    if (!klass) {
      throw new NotFoundException('Class not found');
    }
    return klass;
  }
}

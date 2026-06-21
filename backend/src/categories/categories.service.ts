import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  create(createCategoryDto: CreateCategoryDto) {
    return this.categoryModel.create(createCategoryDto);
  }

  findAll() {
    return this.categoryModel.find().populate('parent').sort('order name').exec();
  }

  async findTree() {
    const categories = await this.categoryModel
      .find({ isActive: true })
      .sort('order name')
      .lean()
      .exec();

    type Node = (typeof categories)[number] & { children: Node[] };
    const byId = new Map<string, Node>(
      categories.map((category) => [category._id.toString(), { ...category, children: [] }]),
    );

    const roots: Node[] = [];
    for (const node of byId.values()) {
      const parentId = node.parent?.toString();
      const parent = parentId ? byId.get(parentId) : undefined;
      if (parent) {
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    }
    return roots;
  }

  /** Returns the given category's id plus the ids of all of its nested descendants. */
  async getDescendantIds(categoryId: string): Promise<string[]> {
    const categories = await this.categoryModel.find().select('_id parent').lean().exec();

    const childrenByParent = new Map<string, string[]>();
    for (const category of categories) {
      const parentId = category.parent?.toString();
      if (!parentId) continue;
      childrenByParent.set(parentId, [
        ...(childrenByParent.get(parentId) ?? []),
        category._id.toString(),
      ]);
    }

    const result = [categoryId];
    const queue = [categoryId];
    while (queue.length) {
      const current = queue.shift()!;
      const children = childrenByParent.get(current) ?? [];
      result.push(...children);
      queue.push(...children);
    }
    return result;
  }

  async findOne(id: string) {
    const category = await this.categoryModel.findById(id).populate('parent').exec();
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    const category = await this.categoryModel
      .findByIdAndUpdate(id, updateCategoryDto, { new: true })
      .exec();
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  async remove(id: string) {
    const category = await this.categoryModel.findByIdAndDelete(id).exec();
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SubClass, SubClassDocument } from './schemas/sub-class.schema';
import { CreateSubClassDto } from './dto/create-sub-class.dto';
import { UpdateSubClassDto } from './dto/update-sub-class.dto';

@Injectable()
export class SubClassesService {
  constructor(
    @InjectModel(SubClass.name) private subClassModel: Model<SubClassDocument>,
  ) {}

  create(createSubClassDto: CreateSubClassDto) {
    return this.subClassModel.create(createSubClassDto);
  }

  findAll(classId?: string) {
    const filter = classId ? { classes: classId } : {};
    return this.subClassModel
      .find(filter)
      .populate('parent')
      .populate('classes')
      .sort('order name')
      .exec();
  }

  async findTree() {
    const subClasses = await this.subClassModel
      .find({ isActive: true })
      .sort('order name')
      .lean()
      .exec();

    type Node = (typeof subClasses)[number] & { children: Node[] };
    const byId = new Map<string, Node>(
      subClasses.map((subClass) => [subClass._id.toString(), { ...subClass, children: [] }]),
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

  /** Returns the given sub class's id plus the ids of all of its nested descendants. */
  async getDescendantIds(subClassId: string): Promise<string[]> {
    const subClasses = await this.subClassModel.find().select('_id parent').lean().exec();

    const childrenByParent = new Map<string, string[]>();
    for (const subClass of subClasses) {
      const parentId = subClass.parent?.toString();
      if (!parentId) continue;
      childrenByParent.set(parentId, [
        ...(childrenByParent.get(parentId) ?? []),
        subClass._id.toString(),
      ]);
    }

    const result = [subClassId];
    const queue = [subClassId];
    while (queue.length) {
      const current = queue.shift()!;
      const children = childrenByParent.get(current) ?? [];
      result.push(...children);
      queue.push(...children);
    }
    return result;
  }

  async findOne(id: string) {
    const subClass = await this.subClassModel
      .findById(id)
      .populate('parent')
      .populate('classes')
      .exec();
    if (!subClass) {
      throw new NotFoundException('Sub class not found');
    }
    return subClass;
  }

  async update(id: string, updateSubClassDto: UpdateSubClassDto) {
    const subClass = await this.subClassModel
      .findByIdAndUpdate(id, updateSubClassDto, { new: true })
      .exec();
    if (!subClass) {
      throw new NotFoundException('Sub class not found');
    }
    return subClass;
  }

  async remove(id: string) {
    const subClass = await this.subClassModel.findByIdAndDelete(id).exec();
    if (!subClass) {
      throw new NotFoundException('Sub class not found');
    }
    return subClass;
  }
}

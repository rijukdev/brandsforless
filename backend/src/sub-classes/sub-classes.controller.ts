import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SubClassesService } from './sub-classes.service';
import { CreateSubClassDto } from './dto/create-sub-class.dto';
import { UpdateSubClassDto } from './dto/update-sub-class.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('subclasses')
export class SubClassesController {
  constructor(private readonly subClassesService: SubClassesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() createSubClassDto: CreateSubClassDto) {
    return this.subClassesService.create(createSubClassDto);
  }

  @Get()
  findAll(@Query('class') classId?: string) {
    return this.subClassesService.findAll(classId);
  }

  @Get('tree')
  findTree() {
    return this.subClassesService.findTree();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.subClassesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() updateSubClassDto: UpdateSubClassDto) {
    return this.subClassesService.update(id, updateSubClassDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.subClassesService.remove(id);
  }
}

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SubClassesService } from './sub-classes.service';
import { SubClassesController } from './sub-classes.controller';
import { SubClass, SubClassSchema } from './schemas/sub-class.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: SubClass.name, schema: SubClassSchema }])],
  controllers: [SubClassesController],
  providers: [SubClassesService],
  exports: [SubClassesService],
})
export class SubClassesModule {}

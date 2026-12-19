import { Module } from '@nestjs/common';
import { ProductImagesController } from './product-images.controller.js';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';

@Module({
  controllers: [ProductsController, ProductImagesController],
  providers: [ProductsService],
})
export class ProductsModule {}

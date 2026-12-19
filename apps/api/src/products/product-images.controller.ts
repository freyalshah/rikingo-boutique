import { Controller, Get, NotFoundException, Param, StreamableFile } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { z } from 'zod';
import { ProductsService } from './products.service.js';

const idSchema = z.coerce.number().int().positive();

// Serves the photo bytes stored in product_images, so an <img> can point here.
// Public: browsers load photos without a token.
@Public()
@Controller('product-images')
export class ProductImagesController {
  constructor(private readonly products: ProductsService) {}

  // GET /product-images/7
  @Get(':id')
  async findOne(@Param('id', { schema: idSchema }) id: number) {
    const image = await this.products.findImage(id);
    if (!image) throw new NotFoundException(`No image ${id}`);
    // StreamableFile sends the Buffer as the body; `type` sets Content-Type,
    // so the browser knows whether it's a JPEG, PNG or WebP.
    return new StreamableFile(image.data, { type: image.mimeType });
  }
}

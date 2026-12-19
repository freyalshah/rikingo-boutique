import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { z } from 'zod';
import { ProductsService } from './products.service.js';

// The id arrives as text in the URL; coerce turns "12" into 12, and anything
// that isn't a positive whole number gets a 400 before the database is asked.
const idSchema = z.coerce.number().int().positive();

// Public: anyone can browse the shop without signing in.
@Public()
@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  // GET /products
  @Get()
  findAll() {
    return this.products.findAllActive();
  }

  // GET /products/1
  @Get(':id')
  async findOne(@Param('id', { schema: idSchema }) id: number) {
    const product = await this.products.findActiveById(id);
    if (!product) throw new NotFoundException(`No product ${id}`);
    return product;
  }
}

import { Controller, Get, Query } from '@nestjs/common';
import { CategoriaResponseDto } from './dto/categoria-response.dto';
import { CategoriasService } from './categorias.service';

@Controller('categorias')
export class CategoriasController {
  constructor(private readonly service: CategoriasService) {}

  @Get()
  findAll(@Query('lang') lang?: string): Promise<CategoriaResponseDto[]> {
    return this.service.findAll(lang ?? 'es');
  }
}

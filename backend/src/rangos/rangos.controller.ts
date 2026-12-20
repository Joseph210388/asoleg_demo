import { Controller, Get } from '@nestjs/common';
import { RangoResponseDto } from './dto/rango-response.dto';
import { RangosService } from './rangos.service';

@Controller('rangos')
export class RangosController {
  constructor(private readonly service: RangosService) {}

  @Get()
  findAll(): Promise<RangoResponseDto[]> {
    return this.service.findAll();
  }
}

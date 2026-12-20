import { Controller, Get } from '@nestjs/common';
import { PublicPlanDto } from './dto/public-plan.dto';
import { PlanesService } from './planes.service';

// Sin guardas a propósito: la página pública de planes lee aquí los precios que edita el admin
@Controller('public/planes')
export class PlanesPublicosController {
  constructor(private readonly planesService: PlanesService) {}

  @Get()
  findPublic(): Promise<PublicPlanDto[]> {
    return this.planesService.findPublic();
  }
}

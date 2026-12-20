import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AbogadosService } from '../abogados/abogados.service';
import { MailTemplatesService } from '../configuracion/mail-templates.service';
import { PlanChangeService } from '../profesional/plan-change.service';
import { ApplyImprovementsDto } from './dto/apply-improvements.dto';
import { Roles } from '../shared/decorators/roles.decorator';
import { JwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../shared/guards/roles.guard';
import { BillingRow, BillingService } from './billing.service';

@Controller('cobros')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class BillingController {
  constructor(
    private readonly billing: BillingService,
    private readonly planChange: PlanChangeService,
    private readonly lawyers: AbogadosService,
    private readonly templates: MailTemplatesService,
  ) {}

  @Get('mejoras')
  findImprovements() {
    return this.planChange.findFreeImprovements();
  }

  /** Aplica las mejoras sin coste y, si se pide, avisa por correo. */
  @Post('mejoras')
  @HttpCode(HttpStatus.OK)
  async applyImprovements(@Body() dto: ApplyImprovementsDto) {
    const applied = await this.planChange.applyFreeImprovements();
    if (!dto.notify || applied.length === 0)
      return { applied: applied.length, mail: null };
    const template = await this.templates.findImprovement();
    const mail = await this.lawyers.sendMail({
      lawyerIds: applied.map((item) => item.lawyerId),
      templateId: template.id,
    });
    return { applied: applied.length, mail };
  }

  @Get()
  findAll(): Promise<BillingRow[]> {
    return this.billing.findAll();
  }
}

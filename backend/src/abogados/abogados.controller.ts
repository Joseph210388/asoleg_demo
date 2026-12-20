import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../shared/guards/roles.guard';
import { Roles } from '../shared/decorators/roles.decorator';
import { CreateAbogadoDto } from './dto/create-abogado.dto';
import { AbogadoResponseDto } from './dto/abogado-response.dto';
import { SendLawyerMailDto } from './dto/send-lawyer-mail.dto';
import { UpdateAbogadoDto } from './dto/update-abogado.dto';
import { AbogadosService } from './abogados.service';

@Controller('abogados')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AbogadosController {
  constructor(private readonly abogadosService: AbogadosService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateAbogadoDto): Promise<AbogadoResponseDto> {
    return this.abogadosService.create(dto);
  }

  /** Correo a uno o varios abogados desde el panel. */
  @Post('correo')
  @HttpCode(HttpStatus.OK)
  sendMail(@Body() dto: SendLawyerMailDto) {
    return this.abogadosService.sendMail(dto);
  }

  @Get()
  findAll() {
    return this.abogadosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<AbogadoResponseDto> {
    return this.abogadosService.findOne(id);
  }

  @Get(':id/ficha')
  findFicha(@Param('id', ParseIntPipe) id: number) {
    return this.abogadosService.findFicha(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAbogadoDto,
  ): Promise<AbogadoResponseDto> {
    return this.abogadosService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.abogadosService.remove(id);
  }
}

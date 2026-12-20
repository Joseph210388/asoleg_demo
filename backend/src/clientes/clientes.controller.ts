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
import { CreateClienteDto } from './dto/create-cliente.dto';
import { ClienteResponseDto } from './dto/cliente-response.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';
import { ClientesService } from './clientes.service';
import { JwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../shared/guards/roles.guard';
import { Roles } from '../shared/decorators/roles.decorator';

// Gestión de clientes solo para administradores: un cliente no puede listar, editar ni borrar a otros
@Controller('clientes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class ClientesController {
  constructor(private readonly clientesService: ClientesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateClienteDto): Promise<ClienteResponseDto> {
    return this.clientesService.create(dto);
  }

  @Get()
  findAll(): Promise<ClienteResponseDto[]> {
    return this.clientesService.findAll();
  }

  @Get(':id/ficha')
  findFicha(@Param('id', ParseIntPipe) id: number) {
    return this.clientesService.findFicha(id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<ClienteResponseDto> {
    return this.clientesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateClienteDto,
  ): Promise<ClienteResponseDto> {
    return this.clientesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.clientesService.remove(id);
  }
}

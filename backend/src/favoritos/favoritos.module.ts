import { Module } from '@nestjs/common';
import { FavoritosController } from './favoritos.controller';
import { FavoritosRepository } from './favoritos.repository';
import { FavoritosService } from './favoritos.service';

@Module({
  controllers: [FavoritosController],
  providers: [FavoritosRepository, FavoritosService],
})
export class FavoritosModule {}

import { Module } from '@nestjs/common';
import { AdminsModule } from '../admins/admins.module';
import { ClientesModule } from '../clientes/clientes.module';
import { UsersModule } from '../users/users.module';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';

@Module({
  imports: [UsersModule, AdminsModule, ClientesModule],
  controllers: [MediaController],
  providers: [MediaService],
  exports: [MediaService],
})
export class MediaModule {}

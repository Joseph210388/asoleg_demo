// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { AdminsRepository } from '../admins/admins.repository';
import { ClientesRepository } from '../clientes/clientes.repository';
import type { AuthUser } from '../shared/types/auth-user';
import { SolicitudesProfesionalRepository } from '../solicitudes-profesional/solicitudes-profesional.repository';
import { UsersRepository } from '../users/users.repository';
import { AccountProfileDto } from './dto/account-profile.dto';
import { ActivateProfesionalDto } from './dto/activate-profesional.dto';
import { AuthTokenDto } from './dto/auth-token.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { DeleteAccountDto } from './dto/delete-account.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterClienteDto } from './dto/register-cliente.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly adminsRepository: AdminsRepository,
    private readonly clientesRepository: ClientesRepository,
    private readonly solicitudesRepository: SolicitudesProfesionalRepository,
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
  ) {}

  async loginAdmin(dto: LoginDto): Promise<AuthTokenDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async loginCliente(dto: LoginDto): Promise<AuthTokenDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async loginProfesional(dto: LoginDto): Promise<AuthTokenDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async registerCliente(dto: RegisterClienteDto): Promise<AuthTokenDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Activa cuenta profesional tras aprobación admin: token de URL → password hasheada.
   */
  async activateProfesional(
    dto: ActivateProfesionalDto,
  ): Promise<{ activated: true; email: string }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async completeOnboarding(userId: number): Promise<{ primer_login: boolean }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async getAccountProfile(userId: number): Promise<AccountProfileDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async logout(userId: number): Promise<{ loggedOut: true }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async updateAccountProfile(
    session: AuthUser,
    dto: UpdateAccountDto,
  ): Promise<AccountProfileDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * El correo es la llave de entrada: sin la contraseña, una sesión abierta bastaría para
   * quedarse con la cuenta. Se responde 400 y no 401 para que la pantalla no cierre la sesión.
   */
  private async changeEmail(
    userId: number,
    next: string,
    password: string | undefined,
  ): Promise<Date> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Token para quien acaba de revocar sus propias sesiones: caduca cuando caducaba el anterior,
   * así cambiar la clave o el correo no alarga la sesión.
   */
  private renewToken(
    session: AuthUser,
    email: string,
    validAfter: Date,
  ): string {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async changePassword(
    session: AuthUser,
    dto: ChangePasswordDto,
  ): Promise<{ updated: true; access_token: string }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Elimina la cuenta del propio usuario con borrado lógico y exige su contraseña.
   * Los administradores no pueden borrarse desde el portal, para no dejar la plataforma sin admin.
   */
  async deleteAccount(
    userId: number,
    dto: DeleteAccountDto,
  ): Promise<{ deleted: true }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async findLawyerIdentity(
    userId: number,
  ): Promise<{
    nombre: string | null;
    apellidos: string | null;
    fotoUrl: string | null;
  }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async getAccountProfileByUserId(
    userId: number,
  ): Promise<AccountProfileDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async loginWithRole(
    dto: LoginDto,
    roleName: string,
  ): Promise<AuthTokenDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Quien pidió el alta aún no tiene cuenta: un «credenciales incorrectas» le haría pensar que se
   * equivoca de contraseña. El código es estable para que la web no dependa del texto.
   */
  private async assertNoPendingApplication(email: string): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async issueToken(
    userId: number,
    email: string,
    primerLogin: boolean,
    remember = false,
  ): Promise<AuthTokenDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async getUserRoleNames(userId: number): Promise<string[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async userHasRole(
    userId: number,
    roleName: string,
  ): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private parseExpiresSeconds(raw: string): number {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}

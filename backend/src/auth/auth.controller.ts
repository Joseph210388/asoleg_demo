import { LimitByAccount, LimitByAccountAndIp } from '../shared/rate-limit';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AccountProfileDto } from './dto/account-profile.dto';
import { ActivateProfesionalDto } from './dto/activate-profesional.dto';
import { AuthTokenDto } from './dto/auth-token.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { DeleteAccountDto } from './dto/delete-account.dto';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterClienteDto } from './dto/register-cliente.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { CurrentUser } from '../shared/decorators/current-user.decorator';
import { JwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import type { AuthUser } from '../shared/types/auth-user';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @LimitByAccount()
  @HttpCode(HttpStatus.OK)
  loginAdmin(@Body() dto: LoginDto): Promise<AuthTokenDto> {
    return this.authService.loginAdmin(dto);
  }

  @Post('login/cliente')
  @LimitByAccount()
  @HttpCode(HttpStatus.OK)
  loginCliente(@Body() dto: LoginDto): Promise<AuthTokenDto> {
    return this.authService.loginCliente(dto);
  }

  @Post('login/profesional')
  @LimitByAccountAndIp()
  @HttpCode(HttpStatus.OK)
  loginProfesional(@Body() dto: LoginDto): Promise<AuthTokenDto> {
    return this.authService.loginProfesional(dto);
  }

  @Post('register/cliente')
  @LimitByAccount()
  @HttpCode(HttpStatus.CREATED)
  registerCliente(@Body() dto: RegisterClienteDto): Promise<AuthTokenDto> {
    return this.authService.registerCliente(dto);
  }

  @Post('activar-profesional')
  @LimitByAccount()
  @HttpCode(HttpStatus.OK)
  activateProfesional(
    @Body() dto: ActivateProfesionalDto,
  ): Promise<{ activated: true; email: string }> {
    return this.authService.activateProfesional(dto);
  }

  @Patch('onboarding')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  completeOnboarding(@CurrentUser() user: AuthUser) {
    return this.authService.completeOnboarding(user.id);
  }

  /** Cierra todas las sesiones de la cuenta del token, y de ninguna otra. */
  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  logout(@CurrentUser() user: AuthUser): Promise<{ loggedOut: true }> {
    return this.authService.logout(user.id);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  me(@CurrentUser() user: AuthUser): Promise<AccountProfileDto> {
    return this.authService.getAccountProfile(user.id);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  updateMe(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateAccountDto,
  ): Promise<AccountProfileDto> {
    return this.authService.updateAccountProfile(user, dto);
  }

  @Delete('me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  deleteMe(
    @CurrentUser() user: AuthUser,
    @Body() dto: DeleteAccountDto,
  ): Promise<{ deleted: true }> {
    return this.authService.deleteAccount(user.id, dto);
  }

  @Patch('me/password')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  changePassword(
    @CurrentUser() user: AuthUser,
    @Body() dto: ChangePasswordDto,
  ): Promise<{ updated: true; access_token: string }> {
    return this.authService.changePassword(user, dto);
  }
}

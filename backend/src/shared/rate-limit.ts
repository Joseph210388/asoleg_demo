// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import {
  ExecutionContext,
  Injectable,
  NotImplementedException,
} from '@nestjs/common';
import { ThrottlerGuard, type ThrottlerModuleOptions } from '@nestjs/throttler';

/**
 * La web reenvía las peticiones sin la IP del visitante (y deja pasar la que este se invente), así
 * que solo se conoce de verdad si delante hay un servidor que la escriba: entonces TRUST_PROXY=true.
 */
export const behindTrustedProxy = (): boolean => {
  throw new Error('Lógica privada: disponible solo en la versión completa');
};

const ACCOUNT_LIMITED = 'rate-limit:account';
const IP_LIMITED = 'rate-limit:ip';

/** Cuenta sobre la que va la petición (correo o token de activación), normalizada; vacía si no hay. */
function accountOf(req: Record<string, any>): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Peticiones por minuto de una misma IP: de sobra para navegar, corto para copiar la web. */
export const rateLimitOptions: ThrottlerModuleOptions = {
  throttlers: [
    { ttl: 60_000, limit: 300 },
    {
      // Techo por cuenta sin mirar la IP: el límite de «cuenta|IP» no frena a quien rota de IP.
      // Es alto a propósito (30 cada 15 min): un atacante podría bloquear el acceso unos minutos,
      // pero ya no puede probar contraseñas sin fin
      name: 'account',
      ttl: 15 * 60_000,
      limit: 30,
      getTracker: (req) => `account:${accountOf(req)}`,
      skipIf: (context) =>
        !Reflect.getMetadata(ACCOUNT_LIMITED, context.getHandler()) ||
        !accountOf(context.switchToHttp().getRequest<Record<string, any>>()),
    },
    {
      name: 'ip',
      ttl: 60_000,
      limit: 30,
      // Solo en las rutas que lo piden y con IP real: sin ella, todos los visitantes compartirían el cupo
      skipIf: (context) =>
        !behindTrustedProxy() ||
        !Reflect.getMetadata(IP_LIMITED, context.getHandler()),
    },
  ],
  errorMessage: 'Demasiados intentos. Espera un minuto y vuelve a probar.',
};
/** Acceso y altas: diez intentos por minuto y cuenta, para que no se prueben contraseñas sin fin. */
export const LimitByAccount = (): (<TFunction extends Function, Y>(
  target: TFunction | object,
  propertyKey?: string | symbol,
  descriptor?: TypedPropertyDescriptor<Y>,
) => void) => {
  throw new Error('Lógica privada: disponible solo en la versión completa');
};

/**
 * Además del límite por cuenta, treinta por minuto e IP: el de cuenta no frena a quien va cambiando
 * de correo, por ejemplo para averiguar cuáles tienen una solicitud de alta pendiente.
 */
export const LimitByAccountAndIp = (): (<TFunction extends Function, Y>(
  target: TFunction | object,
  propertyKey?: string | symbol,
  descriptor?: TypedPropertyDescriptor<Y>,
) => void) => {
  throw new Error('Lógica privada: disponible solo en la versión completa');
};

@Injectable()
export class RateLimitGuard extends ThrottlerGuard {
  protected async shouldSkip(context: ExecutionContext): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import { AppModule } from './app.module';
import { AppLogger } from './config/app-logger';
import { assertProductionSecrets } from './config/production-secrets';
import { securityHeaders } from './config/security-headers';
import { behindTrustedProxy } from './shared/rate-limit';

async function bootstrap() {
  // Antes de crear la app: el .env ya está cargado por ConfigModule al importar AppModule
  assertProductionSecrets();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: new AppLogger(),
  });

  // Con un servidor delante (nginx, Caddy), la IP real llega en X-Forwarded-For. Solo se acepta si
  // quien conecta es de la propia máquina o de la red interna
  if (behindTrustedProxy())
    app.set('trust proxy', 'loopback, linklocal, uniquelocal');

  // No anunciar el framework y añadir las cabeceras de seguridad a todas las respuestas
  app.disable('x-powered-by');
  app.use(securityHeaders({ https: behindTrustedProxy() }));

  // Fotos de bufetes y abogados: carpeta pública (sin token)
  app.useStaticAssets(join(process.cwd(), 'uploads', 'public'), {
    prefix: '/media/public',
    index: false,
    dotfiles: 'deny',
    maxAge: '7d',
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const corsOrigins =
    process.env.CORS_ORIGIN?.split(',')
      .map((o) => o.trim())
      .filter(Boolean) ?? [];
  app.enableCors({
    origin: corsOrigins.length > 0 ? corsOrigins : 'http://localhost:3000',
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  const port = parseInt(process.env.PORT || '3001', 10);
  await app.listen(port);
}
bootstrap();

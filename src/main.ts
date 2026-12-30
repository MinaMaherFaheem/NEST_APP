import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { setDefaultLanguage } from './common';
import { LoggingInterceptor } from './common/intersceptors';
import * as express from 'express';
import path from 'path';


async function bootstrap() {
  const port = process.env.PORT ?? 5000;
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.use("/order/hook", express.raw({ type: 'application/json' }));

  app.use('/uploads', express.static(path.resolve('./uploads')))
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist:true,
      forbidNonWhitelisted:true,
    })
    )
  app.use(setDefaultLanguage);
  app.useGlobalInterceptors(new LoggingInterceptor())
  await app.listen(port, () => {
    console.log(`Server is running on port ::: ${port} 🚀`);
  });
}
bootstrap();

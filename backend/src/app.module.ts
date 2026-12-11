import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { ReservationsModule } from './modules/reservations/reservations.module.js';

@Module({
  imports: [AuthModule, ReservationsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

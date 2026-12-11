import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module.js';
import { ReservationsModule } from './modules/reservations/reservations.module.js';

@Module({
  imports: [AuthModule, ReservationsModule],
})
export class AppModule {}

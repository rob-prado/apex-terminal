import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Role } from '@prisma/client';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthenticatedUser } from './decorators/current-user.decorator.js';

interface JwtPayload {
  sub: string;
  userId: string;
  role: Role;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET ?? 'apex-terminal-super-secret-key',
    });
  }

  validate(payload: JwtPayload): AuthenticatedUser {
    return {
      userId: payload.userId ?? payload.sub,
      role: payload.role,
    };
  }
}

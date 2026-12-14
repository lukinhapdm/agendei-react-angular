import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { SupabaseService } from '../supabase/supabase.service.js';

export interface AuthUser {
  id: string;
  accessToken: string;
}

export type AuthRequest = Request & { user?: AuthUser };

/** Exige o access token do Supabase Auth em "Authorization: Bearer <token>". */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly supabase: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const [scheme, token] = request.headers.authorization?.split(' ') ?? [];
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedException();

    // Valida assinatura e expiração do JWT (chaves assimétricas ou Auth server)
    const { data, error } = await this.supabase.forUser().auth.getClaims(token);
    const sub = data?.claims.sub;
    if (error || !sub) throw new UnauthorizedException();

    request.user = { id: sub, accessToken: token };
    return true;
  }
}

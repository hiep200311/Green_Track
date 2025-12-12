import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Custom JWT Auth Guard that also checks query parameters for token
 * Useful for SSE endpoints where headers can't be easily set by EventSource
 */
@Injectable()
export class JwtAuthOrQueryGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    
    // Check if token exists in query params
    const tokenFromQuery = request.query?.token;
    
    if (tokenFromQuery) {
      // Set Authorization header from query param
      request.headers.authorization = `Bearer ${tokenFromQuery}`;
    }
    
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      throw err || new UnauthorizedException('Authentication required');
    }
    return user;
  }
}

import { Injectable, NestMiddleware } from '@nestjs/common';

@Injectable()
export class SpecificCorsMiddleware implements NestMiddleware {
  use(req: any, res: any, next: () => void) {
    const allowedOrigins = [
      'http://localhost:8082',
      'http://localhost:8080',
      'https://zlop-pre.100credit.cn',
    ];
    const requestOrigin = req.headers.origin;
    console.log('requestOrigin:', requestOrigin);
    if (allowedOrigins.includes(requestOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', requestOrigin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization',
      );
    }
    next();
  }
}

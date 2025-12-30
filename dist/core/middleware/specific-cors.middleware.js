"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpecificCorsMiddleware = void 0;
const common_1 = require("@nestjs/common");
let SpecificCorsMiddleware = class SpecificCorsMiddleware {
    use(req, res, next) {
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
            res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        }
        next();
    }
};
exports.SpecificCorsMiddleware = SpecificCorsMiddleware;
exports.SpecificCorsMiddleware = SpecificCorsMiddleware = __decorate([
    (0, common_1.Injectable)()
], SpecificCorsMiddleware);
//# sourceMappingURL=specific-cors.middleware.js.map
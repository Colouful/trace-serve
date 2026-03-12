"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BadRequestException = void 0;
const common_1 = require("@nestjs/common");
class BadRequestException extends common_1.HttpException {
    constructor(message = 'Bad Request') {
        super(message, common_1.HttpStatus.UNAUTHORIZED);
    }
}
exports.BadRequestException = BadRequestException;
//# sourceMappingURL=BadRequestException.js.map
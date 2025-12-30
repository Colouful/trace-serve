"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ToolsCaptcha = void 0;
const common_1 = require("@nestjs/common");
const svgCaptcha = require("svg-captcha");
let ToolsCaptcha = class ToolsCaptcha {
    async captchaFun(size = 4) {
        const captcha = svgCaptcha.create({
            size,
            fontSize: 45,
            width: 120,
            height: 38,
            noise: 1,
            color: true,
            background: '#f8f9fa',
            charPreset: '1234567890',
        });
        return captcha;
    }
};
exports.ToolsCaptcha = ToolsCaptcha;
exports.ToolsCaptcha = ToolsCaptcha = __decorate([
    (0, common_1.Injectable)()
], ToolsCaptcha);
//# sourceMappingURL=captcha.js.map
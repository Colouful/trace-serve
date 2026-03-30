"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JWT_IGNORE_LIST = exports.TOKEN_AUTOMATIC_RENEWAL_IGNORE_LIST = void 0;
exports.TOKEN_AUTOMATIC_RENEWAL_IGNORE_LIST = [
    '/api/auth/authcode',
    '/api/auth/comparecode',
    '/api/auth/login',
    '/api/user/register',
    '/api/user/loginOut',
    '/api/watch/report',
    '/api/plugin/report',
    '/api/watch/tracking',
    '/api/xfyun/image/generate',
    '/api/xfyun/ppt/outline',
];
exports.JWT_IGNORE_LIST = [
    '/api/auth/login',
    '/api/heartbeat',
    '/api/send',
    '/api/telemetry/ai-dev/events',
    '/api/tracking/dict/keys',
    '/api/share/:shareId',
    '/api/scripts/telemetry',
    '/api/script.js',
    '/api/links/q/:slug',
    '/api/pixels/p/:slug',
];
//# sourceMappingURL=ApiWriteList.js.map
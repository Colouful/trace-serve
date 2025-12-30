"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uuid = uuid;
const uuid_1 = require("uuid");
const crypto = require("crypto");
const HASH_ALGO = 'sha512';
function hash(...args) {
    return crypto.createHash(HASH_ALGO).update(args.join('')).digest('hex');
}
function secret() {
    return hash(process.env.APP_SECRET || process.env.DATABASE_URL || 'default-secret');
}
function uuid(...args) {
    if (args.length) {
        return (0, uuid_1.v5)(hash(...args, secret()), uuid_1.v5.DNS);
    }
    return process.env.USE_UUIDV7 === 'true' ? (0, uuid_1.v7)() : (0, uuid_1.v4)();
}
//# sourceMappingURL=uuid.util.js.map
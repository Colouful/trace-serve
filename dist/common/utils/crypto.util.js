"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hash = hash;
exports.secret = secret;
const crypto = require("crypto");
const HASH_ALGO = 'sha512';
const HASH_ENCODING = 'hex';
function hash(...args) {
    return crypto
        .createHash(HASH_ALGO)
        .update(args.join(''))
        .digest(HASH_ENCODING);
}
function secret() {
    return hash(process.env.APP_SECRET || process.env.DATABASE_URL || 'default-secret');
}
//# sourceMappingURL=crypto.util.js.map
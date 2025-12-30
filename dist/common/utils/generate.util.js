"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRandomChars = getRandomChars;
const crypto_1 = require("crypto");
function getRandomChars(length) {
    return crypto_1.default.randomBytes(length).toString('hex').substring(0, length);
}
//# sourceMappingURL=generate.util.js.map
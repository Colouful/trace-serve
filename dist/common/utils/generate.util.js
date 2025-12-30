"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRandomChars = getRandomChars;
const crypto = require("crypto");
function getRandomChars(length) {
    return crypto.randomBytes(length).toString('hex').substring(0, length);
}
//# sourceMappingURL=generate.util.js.map
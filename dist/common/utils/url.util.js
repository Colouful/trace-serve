"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.safeDecodeURI = safeDecodeURI;
exports.safeDecodeURIComponent = safeDecodeURIComponent;
function safeDecodeURI(s) {
    if (s === undefined || s === null) {
        return s;
    }
    try {
        return decodeURI(s);
    }
    catch {
        return s;
    }
}
function safeDecodeURIComponent(s) {
    if (s === undefined || s === null) {
        return s;
    }
    try {
        return decodeURIComponent(s);
    }
    catch {
        return s;
    }
}
//# sourceMappingURL=url.util.js.map
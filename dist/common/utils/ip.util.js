"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IP_ADDRESS_HEADERS = void 0;
exports.getIpAddress = getIpAddress;
exports.stripPort = stripPort;
exports.IP_ADDRESS_HEADERS = [
    'true-client-ip',
    'cf-connecting-ip',
    'fastly-client-ip',
    'x-nf-client-connection-ip',
    'do-connecting-ip',
    'x-real-ip',
    'x-appengine-user-ip',
    'x-forwarded-for',
    'forwarded',
    'x-client-ip',
    'x-cluster-client-ip',
    'x-forwarded',
];
function getIpAddress(headers) {
    const customHeader = process.env.CLIENT_IP_HEADER;
    if (customHeader && headers.get(customHeader)) {
        return headers.get(customHeader);
    }
    const header = exports.IP_ADDRESS_HEADERS.find((name) => {
        return headers.get(name);
    });
    const ip = headers.get(header);
    if (header === 'x-forwarded-for') {
        return ip?.split(',')?.[0]?.trim() || null;
    }
    if (header === 'forwarded') {
        const match = ip?.match(/for=(\[?[0-9a-fA-F:.]+\]?)/);
        if (match) {
            return match[1];
        }
    }
    return ip || null;
}
function stripPort(ip) {
    if (ip.startsWith('[')) {
        const endBracket = ip.indexOf(']');
        if (endBracket !== -1) {
            return ip.slice(0, endBracket + 1);
        }
    }
    const idx = ip.lastIndexOf(':');
    if (idx !== -1) {
        if (ip.includes('.') || /^[a-zA-Z0-9.-]+$/.test(ip.slice(0, idx))) {
            return ip.slice(0, idx);
        }
    }
    return ip;
}
//# sourceMappingURL=ip.util.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateEncrypt = void 0;
class CreateEncrypt {
    guid() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            const r = (Math.random() * 16) | 0, v = c == 'x' ? r : (r & 0x3) | 0x8;
            return v.toString(16);
        });
    }
    uuid() {
        const s = [];
        const hexDigits = '0123456789abcdef';
        for (let i = 0; i < 36; i++) {
            s[i] = hexDigits.substr(Math.floor(Math.random() * 0x10), 1);
        }
        s[14] = '4';
        s[19] = hexDigits.substr((s[19] & 0x3) | 0x8, 1);
        s[8] = s[13] = s[18] = s[23] = '-';
        const uuid = s.join('');
        return uuid;
    }
    nanoid(size = 21) {
        const urlAlphabet = 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict';
        let id = '';
        let i = size;
        while (i--) {
            id += urlAlphabet[(Math.random() * 64) | 0];
        }
        return id;
    }
}
exports.CreateEncrypt = CreateEncrypt;
//# sourceMappingURL=encrypt.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectBrowser = detectBrowser;
exports.detectOS = detectOS;
exports.detectDevice = detectDevice;
const detect_browser_1 = require("detect-browser");
const ua_parser_js_1 = require("ua-parser-js");
function detectBrowser(userAgent) {
    if (!userAgent)
        return null;
    return (0, detect_browser_1.browserName)(userAgent) || null;
}
function detectOS(userAgent) {
    if (!userAgent)
        return null;
    const os = (0, detect_browser_1.detectOS)(userAgent);
    return os || null;
}
function detectDevice(userAgent, screen) {
    if (!userAgent)
        return null;
    const parser = new ua_parser_js_1.UAParser(userAgent);
    const device = parser.getDevice();
    const deviceType = device.type;
    if (deviceType === 'mobile') {
        return 'mobile';
    }
    if (deviceType === 'tablet') {
        return 'tablet';
    }
    if (screen) {
        const [width] = screen.split('x');
        const widthNum = parseInt(width, 10);
        if (!isNaN(widthNum) && widthNum <= 1920) {
            return 'laptop';
        }
    }
    return 'desktop';
}
//# sourceMappingURL=detect.util.js.map
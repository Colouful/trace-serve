"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startOfMinute = startOfMinute;
exports.startOfHour = startOfHour;
exports.startOfMonth = startOfMonth;
exports.subMinutes = subMinutes;
exports.subHours = subHours;
exports.subDays = subDays;
function startOfMinute(date) {
    const result = new Date(date);
    result.setSeconds(0, 0);
    return result;
}
function startOfHour(date) {
    const result = new Date(date);
    result.setMinutes(0, 0, 0);
    return result;
}
function startOfMonth(date) {
    const result = new Date(date);
    result.setDate(1);
    result.setHours(0, 0, 0, 0);
    return result;
}
function subMinutes(date, amount) {
    const result = new Date(date);
    result.setMinutes(result.getMinutes() - amount);
    return result;
}
function subHours(date, amount) {
    const result = new Date(date);
    result.setHours(result.getHours() - amount);
    return result;
}
function subDays(date, amount) {
    const result = new Date(date);
    result.setDate(result.getDate() - amount);
    return result;
}
//# sourceMappingURL=date-fns.util.js.map
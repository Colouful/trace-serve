"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCompareDate = getCompareDate;
function getCompareDate(type, startDate, endDate) {
    const diff = endDate.getTime() - startDate.getTime();
    if (type === 'prev') {
        return {
            startDate: new Date(startDate.getTime() - diff),
            endDate: new Date(startDate.getTime() - 1),
        };
    }
    else {
        return {
            startDate: new Date(endDate.getTime() + 1),
            endDate: new Date(endDate.getTime() + diff),
        };
    }
}
//# sourceMappingURL=date.util.js.map
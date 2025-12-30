"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DATA_TYPE = void 0;
exports.isValidDateValue = isValidDateValue;
exports.getDataType = getDataType;
exports.getStringValue = getStringValue;
exports.flattenJSON = flattenJSON;
var DATA_TYPE;
(function (DATA_TYPE) {
    DATA_TYPE[DATA_TYPE["string"] = 1] = "string";
    DATA_TYPE[DATA_TYPE["number"] = 2] = "number";
    DATA_TYPE[DATA_TYPE["boolean"] = 3] = "boolean";
    DATA_TYPE[DATA_TYPE["date"] = 4] = "date";
    DATA_TYPE[DATA_TYPE["array"] = 5] = "array";
})(DATA_TYPE || (exports.DATA_TYPE = DATA_TYPE = {}));
const DATETIME_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
function isValidDateValue(value) {
    return typeof value === 'string' && DATETIME_REGEX.test(value);
}
function getDataType(value) {
    let type = typeof value;
    if (isValidDateValue(value)) {
        type = 'date';
    }
    return type;
}
function getStringValue(value, dataType) {
    if (dataType === DATA_TYPE.number) {
        return parseFloat(value).toFixed(4);
    }
    if (dataType === DATA_TYPE.date) {
        return new Date(value).toISOString();
    }
    return value;
}
function createKey(key, value, acc) {
    const type = getDataType(value);
    let dataType = DATA_TYPE.string;
    switch (type) {
        case 'number':
            dataType = DATA_TYPE.number;
            break;
        case 'string':
            dataType = DATA_TYPE.string;
            break;
        case 'boolean':
            dataType = DATA_TYPE.boolean;
            value = value ? 'true' : 'false';
            break;
        case 'date':
            dataType = DATA_TYPE.date;
            break;
        case 'object':
            dataType = DATA_TYPE.array;
            value = JSON.stringify(value);
            break;
        default:
            dataType = DATA_TYPE.string;
            break;
    }
    acc.keyValues.push({ key, value, dataType });
}
function getKeyName(key, parentKey) {
    if (!parentKey) {
        return key;
    }
    return `${parentKey}.${key}`;
}
function flattenJSON(eventData, keyValues = [], parentKey = '') {
    return Object.keys(eventData).reduce((acc, key) => {
        const value = eventData[key];
        const type = typeof eventData[key];
        if (value &&
            type === 'object' &&
            !Array.isArray(value) &&
            !isValidDateValue(value)) {
            flattenJSON(value, acc.keyValues, getKeyName(key, parentKey));
        }
        else {
            createKey(getKeyName(key, parentKey), value, acc);
        }
        return acc;
    }, { keyValues, parentKey }).keyValues;
}
//# sourceMappingURL=data.util.js.map
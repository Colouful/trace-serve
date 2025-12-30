/**
 * 简单的日期工具函数，替代 date-fns
 */

export function startOfMinute(date: Date): Date {
  const result = new Date(date);
  result.setSeconds(0, 0);
  return result;
}

export function startOfHour(date: Date): Date {
  const result = new Date(date);
  result.setMinutes(0, 0, 0);
  return result;
}

export function startOfMonth(date: Date): Date {
  const result = new Date(date);
  result.setDate(1);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function subMinutes(date: Date, amount: number): Date {
  const result = new Date(date);
  result.setMinutes(result.getMinutes() - amount);
  return result;
}

export function subHours(date: Date, amount: number): Date {
  const result = new Date(date);
  result.setHours(result.getHours() - amount);
  return result;
}

export function subDays(date: Date, amount: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() - amount);
  return result;
}


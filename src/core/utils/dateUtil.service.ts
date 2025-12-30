// date-util.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class DateUtilService {
  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // 月份从0开始，需要+1，并且补零
    const day = String(date.getDate()).padStart(2, '0'); // 补零
    return `${year}-${month}-${day}`;
  }
  subtractDaysFromNow(days: number): Date {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
  }
  timestampToDateTime(timestamp: number): string {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }
}

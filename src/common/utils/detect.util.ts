/**
 * UserAgent 解析工具
 * 用于从 userAgent 字符串中提取 browser、os、device 信息
 */
import { browserName, detectOS as detectOSLib } from 'detect-browser';
import { UAParser } from 'ua-parser-js';

/**
 * 从 userAgent 中提取浏览器名称
 */
export function detectBrowser(userAgent: string): string | null {
  if (!userAgent) return null;
  return browserName(userAgent) || null;
}

/**
 * 从 userAgent 中提取操作系统名称
 */
export function detectOS(userAgent: string): string | null {
  if (!userAgent) return null;
  const os = detectOSLib(userAgent);
  return os || null;
}

/**
 * 从 userAgent 和 screen 信息中提取设备类型
 */
export function detectDevice(
  userAgent: string,
  screen?: string,
): string | null {
  if (!userAgent) return null;

  const parser = new UAParser(userAgent);
  const device = parser.getDevice();
  const deviceType = device.type;

  if (deviceType === 'mobile') {
    return 'mobile';
  }
  if (deviceType === 'tablet') {
    return 'tablet';
  }

  // Desktop/Laptop - 根据屏幕尺寸判断
  if (screen) {
    const [width] = screen.split('x');
    const widthNum = parseInt(width, 10);
    if (!isNaN(widthNum) && widthNum <= 1920) {
      return 'laptop';
    }
  }

  // 默认返回 desktop
  return 'desktop';
}

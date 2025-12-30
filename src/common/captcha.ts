/**
 * @file 生成图片验证码
 */

import { Injectable } from '@nestjs/common';
import * as svgCaptcha from 'svg-captcha';

@Injectable()
export class ToolsCaptcha {
  async captchaFun(size = 4) {
    const captcha = svgCaptcha.create({
      // 可配置返回的图片信息
      size, // 生成几个验证码
      fontSize: 45, // 文字大小
      width: 120, // 宽度
      height: 38, // 高度
      noise: 1, // 干扰线条数
      color: true, // 验证码的字符是否有颜色，默认没有，如果设定了背景，则默认有
      background: '#f8f9fa', // 背景色
      charPreset: '1234567890', // 预设的字符集，验证码由这些字符中随机抽取
    });
    return captcha;
  }
}

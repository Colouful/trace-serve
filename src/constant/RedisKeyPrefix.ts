/**
 * @desc redis数据的key前缀 常量
 */

export const RedisPrefixToken = 'TRACE_PILOT_SERVE_TOKEN_$$_'; // token 前缀

export const RedisPrefixCaptcha = 'TRACE_PILOT_SERVE_CAPTCHA_$$_'; // 图片验证码 前缀

export const RedisPrefixLoginFailCount = 'TRACE_PILOT_SERVE_LOGIN_FAIL_COUNT_$$_'; // 登录失败次数 前缀

export const RedisPrefixLoginBanned = 'TRACE_PILOT_SERVE_LOGIN_BANNED_$$_'; // 禁止登录标记 前缀

export const RedisPrefixWebsiteDomain =
  'TRACE_PILOT_SERVE_WEBSITE_DOMAIN_$$_'; // 网站域名缓存 前缀

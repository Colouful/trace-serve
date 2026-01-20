/**
 * @desc 时长 常量
 */

// 登录时生成token存入redis设置的过期时间(秒)
export const TOKEN_FIRST_SET_TIME = 18000;

// 验证码存入redis设置的过期时间(秒)
export const CAPCODE_FIRST_SET_TIME = 180;

// 有效期内接收请求token自动续期有效时长(秒)
export const TOKEN_AUTOMATIC_RENEWAL_TIME = 18000;

// 登录失败后禁止登录的时长(秒) - 2小时
export const LOGIN_BANNED_TIME = 7200;

// 登录失败最大次数，超过此次数将被禁止登录
export const MAX_LOGIN_FAIL_COUNT = 5;

// 网站域名缓存过期时间(秒) - 24小时
export const WEBSITE_DOMAIN_CACHE_TTL = 24 * 60 * 60;

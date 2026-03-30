/**
 * @file 接口白名单队列
 */

// token 自动续期逻辑的忽略名单
export const TOKEN_AUTOMATIC_RENEWAL_IGNORE_LIST: Array<string> = [
  '/api/auth/authcode', // 获取图片验证码
  '/api/auth/comparecode', // 验证图片验证码
  '/api/auth/login', // 登录
  '/api/user/register', // 注册
  '/api/user/loginOut', // 退出登录
  '/api/watch/report', // 上报接口
  '/api/plugin/report', // 插件上报接口
  '/api/watch/tracking', // 埋点上报接口
  '/api/xfyun/image/generate', // 讯飞生成图片
  '/api/xfyun/ppt/outline', // 讯飞生成PPT大纲
];

// JWT 鉴权忽略检测的接口名单
export const JWT_IGNORE_LIST: Array<string> = [
  '/api/auth/login', // 登录
  // '/api/auth/verify', // 验证token - 移除！这个接口需要认证，不应该跳过 JWT 检查
  // '/api/config', // 配置接口 - 已移除！该接口需要认证才能访问，前端项目可通过携带 token 访问
  '/api/heartbeat', // 心跳接口
  '/api/send', // 数据上报接口
  '/api/telemetry/ai-dev/events', // AI 开发可观测批量上报
  '/api/tracking/dict/keys', // 埋点字典生效Key列表（公开）
  '/api/share/:shareId', // 分享接口（通过 shareToken 验证）
  '/api/scripts/telemetry', // Telemetry脚本接口
  '/api/script.js', // 追踪脚本接口
  '/api/links/q/:slug', // 链接重定向接口（公开）
  '/api/pixels/p/:slug', // 像素追踪接口（公开）
];

# IP地理位置解析 - MaxMind GeoLite2 数据库配置指南

## 数据库文件大小

- **GeoLite2-City.mmdb**: 约 **60-80 MB**（压缩包约 30-40 MB）
- **GeoLite2-Country.mmdb**: 约 **3-5 MB**（压缩包约 1-2 MB）

推荐使用 **GeoLite2-City.mmdb**，包含城市级别的详细信息。

## 下载步骤

### 1. 注册 MaxMind 账户（免费）

访问：https://www.maxmind.com/en/geolite2/signup

注册一个免费账户，需要：
- 邮箱地址
- 设置密码
- 同意服务条款

### 2. 生成 License Key

1. 登录后，访问：https://www.maxmind.com/en/accounts/current/license-key
2. 点击 "Generate new license key"
3. 复制生成的 License Key（格式类似：`xxxxxxxxxxxxxxxx`）

### 3. 下载数据库文件

#### 方式一：使用下载链接（推荐）

将 `YOUR_LICENSE_KEY` 替换为您的实际 License Key：

**GeoLite2-City（推荐）：**
```
https://download.maxmind.com/app/geoip_download?edition_id=GeoLite2-City&license_key=YOUR_LICENSE_KEY&suffix=tar.gz
```

**GeoLite2-Country（仅国家信息）：**
```
https://download.maxmind.com/app/geoip_download?edition_id=GeoLite2-Country&license_key=YOUR_LICENSE_KEY&suffix=tar.gz
```

#### 方式二：通过网页下载

1. 访问：https://www.maxmind.com/en/accounts/current/geoip/downloads
2. 找到 "GeoLite2 City" 或 "GeoLite2 Country"
3. 点击 "Download GZIP" 下载

### 4. 解压并放置数据库文件

下载后解压文件，找到 `GeoLite2-City.mmdb` 文件，将其放置到以下位置之一：

**选项1（推荐）：**
```
项目根目录/data/GeoLite2-City.mmdb
```

**选项2：**
```
项目根目录/GeoLite2-City.mmdb
```

**选项3：**
通过环境变量指定路径：
```bash
export GEOIP_DB_PATH=/path/to/GeoLite2-City.mmdb
```

### 5. 创建 data 目录（如果不存在）

```bash
mkdir -p data
```

然后将 `GeoLite2-City.mmdb` 文件复制到 `data/` 目录。

## 更新数据库

MaxMind GeoLite2 数据库每周更新一次，建议定期更新：

1. 重新下载最新的数据库文件
2. 替换旧的 `GeoLite2-City.mmdb` 文件
3. 重启应用（数据库会在首次使用时自动加载）

## 注意事项

1. **License Key 保密**：不要将 License Key 提交到代码仓库
2. **文件大小**：GeoLite2-City.mmdb 约 60-80 MB，确保服务器有足够空间
3. **性能**：离线数据库查询速度很快，无需网络请求
4. **准确性**：GeoLite2 是免费版本，准确性略低于商业版，但对大多数应用已足够

## 验证安装

启动应用后，查看日志，应该看到：
```
[GeoIP] MaxMind数据库加载成功: /path/to/GeoLite2-City.mmdb
```

如果看到警告信息，说明数据库文件未找到，请检查文件路径。

## 备用方案

如果离线数据库加载失败，系统会自动使用在线API服务作为备用方案：
1. ip-api.com
2. ip.sb
3. ipip.net


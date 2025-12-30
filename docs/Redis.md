# **`Redis`**
> Redis是什么？

Redis(Remote Dictionary Server)，即远程字典服务

Redis（Remote Dictionary Server )，即远程字典服务，是一个开源的使用ANSI C语言编写、支持网络、可基于内存亦可持久化的日志型、Key-Value数据库，并提供多种语言的API。

区别的是redis会周期性的把更新的数据写入磁盘或者把修改操作写入追加的记录文件，并且在此基础上实现了master-slave(主从)同步。

> Redis能干什么？
1. 内存存储、持久化，内存中是断电即失、所以说持久化很重要( rdb、aof )
2. 效率高，可用于高速缓存
3. 发布订阅系统
4. 地图信息分析
5. 计时器、计数器（浏览量）

## Windows下安装
#### 下载安装包
[Releases · microsoftarchive/redis](https://github.com/microsoftarchive/redis/releases/tag/win-3.2.100) (github.com)，并解压
#### 解压到D:\Program Files\Redis下，安装目录下大概会有以下几个文件：
```
redis-server.exe：服务端程序，提供redis服务
redis-cli.exe: 客户端程序，通过它连接redis服务并进行操作
redis-check-dump.exe：本地数据库检查
redis-check-aof.exe：更新日志检查
redis-benchmark.exe：性能测试，用以模拟同时由N个客户端发送M个 SETs/GETs 查询 (类似于 Apache 的ab 工具).
redis.windows.conf: 配置文件，将redis作为普通软件使用的配置，命令行关闭则redis关闭
redis.windows-service.conf：配置文件，将redis作为系统服务的配置，用以区别开两种不同的使用方式
```
#### 启动redis
```
打开cmd窗口，进到redis的根目录下，执行：
redis-server.exe redis.windows.conf
```
#### 启动服务 
```
 redis-server --service-start
```
#### 停止服务
```
 redis-server --service-stop
```
#### 测试连接redis
打开cmd窗口，进到redis的根目录下，执行redis-cli.exe -h 127.0.0.1 -p 6379，连接成功表示安装成功
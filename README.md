# Mock System

🚀 **一个强大的 Vite Mock 插件，为前端开发提供独立、可配置、可视化的 Mock 能力**

[![npm version](https://badge.fury.io/js/vite-plugin-mock-system.svg)](https://badge.fury.io/js/vite-plugin-mock-system)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## ✨ 特性

- 🔥 **单端口共用** - Mock API 与前端服务共用同一个端口
- ⚙️ **配置驱动** - 所有接口定义集中在 `mock.yml` 文件中
- 🔄 **动态加载** - 配置文件变更时自动热更新，无需重启服务
- 🎨 **可视化管理** - 提供 `/mock` 页面进行接口管理和调试
- 📊 **请求日志** - 完整的请求响应日志记录和性能监控
- 🧩 **模块化设计** - 支持模块级、接口级启用开关
- 🎯 **MockJS 支持** - 基于 MockJS 的强大数据生成能力
- 🔧 **TypeScript 支持** - 完整的 TypeScript 类型定义

## 📦 安装

```bash
# npm
npm install vite-plugin-mock-system --save-dev

# yarn
yarn add vite-plugin-mock-system --dev

# pnpm
pnpm add vite-plugin-mock-system --save-dev
```

## 🚀 快速开始

### 1. 配置 Vite 插件

在 `vite.config.ts` 中添加插件：

```typescript
import { defineConfig } from 'vite'
import mockSystem from 'vite-plugin-mock-system'

export default defineConfig({
  plugins: [
    // 其他插件...
    mockSystem({
      configPath: './mock.yml',  // Mock 配置文件路径
      basePath: '/mock',         // API 基础路径
      watch: true,               // 是否监听配置文件变化
      enable: true               // 是否启用插件
    })
  ]
})
```

### 2. 创建 Mock 配置文件

在项目根目录创建 `mock.yml` 文件：

```yaml
# 全局配置
enable: true
basePath: /mock

# 模块定义
modules:
  user:
    enable: true
    description: "用户管理模块"
    apis:
      "GET /user/profile":
        enable: true
        description: "获取用户信息"
        delay: 200
        response:
          code: 100
          msg: "success"
          data:
            "id": "@integer(1,1000)"
            "name": "@cname"
            "email": "@email"
            "avatar": "@image('200x200')"
      
      "GET /user/list":
        enable: true
        description: "获取用户列表"
        delay: 300
        response:
          code: 100
          msg: "success"
          "data|10-20":
            - "id|+1": 1
              "name": "@cname"
              "email": "@email"
              "status|1": ["active", "inactive"]
```

### 3. 启动开发服务器

```bash
npm run dev
```

现在你可以：
- 访问 `http://localhost:5173/mock/user/profile` 获取模拟数据
- 访问 `http://localhost:5173/mock` 打开可视化管理界面

## 📖 配置文件详解

### 顶层配置

```yaml
enable: true          # 全局启用开关
basePath: /mock       # API 前缀路径

modules:              # 模块定义
  <模块名>:
    enable: <boolean>     # 模块开关
    description: <string> # 模块说明
    apis:                 # API 定义
      "<METHOD> <PATH>":
        enable: <boolean>     # 接口开关
        description: <string> # 接口说明
        delay: <number>       # 响应延迟(毫秒)
        response: <object>    # MockJS 响应模板
```

### MockJS 语法支持

支持完整的 MockJS 语法，包括：

```yaml
response:
  # 基础数据类型
  "id|+1": 1                    # 自增数字
  "name": "@cname"              # 中文姓名
  "email": "@email"             # 邮箱地址
  "date": "@datetime"           # 日期时间
  
  # 数组生成
  "list|5-10":
    - "id|+1": 1
      "title": "@ctitle(5,10)"
  
  # 随机选择
  "status|1": ["active", "inactive", "pending"]
  
  # 数值范围
  "age": "@integer(18,60)"
  "price": "@float(10,100,2,2)"
```

## 🎨 可视化管理界面

访问 `http://localhost:5173/mock` 打开管理界面，功能包括：

### 📋 接口列表页面
- 查看所有 Mock 接口
- 按模块分组显示
- 启用/禁用状态管理
- 接口搜索和筛选

### 🔧 接口调试页面
- 在线测试接口
- 参数配置和请求头设置
- 响应数据实时预览
- MockJS 模板在线编辑

### 📊 日志监控页面
- 请求响应日志记录
- 接口调用统计
- 性能监控和错误追踪
- 日志搜索和过滤

## 🔌 API 接口

插件提供以下管理接口：

### 获取配置信息
```http
GET /mock/config
```

响应示例：
```json
{
  "enable": true,
  "basePath": "/mock",
  "modules": {
    "user": {
      "enable": true,
      "description": "用户管理模块",
      "apis": {...}
    }
  }
}
```

### 获取请求日志
```http
GET /mock/logs
```

### 测试接口
```http
POST /mock/test
Content-Type: application/json

{
  "method": "GET",
  "path": "/user/profile",
  "params": {}
}
```

## 🛠️ 高级配置

### 插件选项

```typescript
interface ViteMockOptions {
  configPath?: string;    // 配置文件路径，默认 './mock.yml'
  basePath?: string;      // API 基础路径，默认 '/mock'
  watch?: boolean;        // 是否监听配置文件，默认 true
  enable?: boolean;       // 是否启用插件，默认 true
}
```

### 环境变量控制

```typescript
// vite.config.ts
export default defineConfig({
  plugins: [
    mockSystem({
      enable: process.env.NODE_ENV === 'development', // 仅开发环境启用
      configPath: process.env.MOCK_CONFIG || './mock.yml'
    })
  ]
})
```

### 多配置文件支持

```typescript
// 根据环境加载不同配置
mockSystem({
  configPath: process.env.NODE_ENV === 'production' 
    ? './mock.prod.yml' 
    : './mock.dev.yml'
})
```

## 📝 最佳实践

### 1. 模块化组织

```yaml
modules:
  # 用户模块
  user:
    enable: true
    description: "用户管理"
    apis:
      "GET /user/profile": {...}
      "POST /user/login": {...}
  
  # 商品模块  
  product:
    enable: true
    description: "商品管理"
    apis:
      "GET /product/list": {...}
      "POST /product/create": {...}
```

### 2. 响应数据结构统一

```yaml
response:
  code: 100              # 统一状态码
  msg: "success"         # 统一消息字段
  data:                  # 统一数据字段
    # 具体业务数据
```

### 3. 合理设置延迟

```yaml
# 模拟真实网络延迟
delay: 200              # 快速接口
delay: 500              # 普通接口  
delay: 1000             # 慢速接口
```

### 4. 使用环境变量

```bash
# .env.development
VITE_MOCK_ENABLE=true
VITE_MOCK_BASE_PATH=/api/mock
```

## 🚀 发布到 NPM

### 1. 准备发布

确保 `package.json` 配置正确：

```json
{
  "name": "vite-plugin-mock-system",
  "version": "1.0.0",
  "description": "A powerful Vite plugin for mock API with visual management",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "files": [
    "dist",
    "README.md",
    "LICENSE"
  ],
  "keywords": [
    "vite",
    "plugin",
    "mock",
    "api",
    "development"
  ],
  "scripts": {
    "build": "tsc && vite build",
    "prepublishOnly": "npm run build"
  }
}
```

### 2. 构建项目

```bash
npm run build
```

### 3. 发布到 NPM

```bash
# 登录 NPM
npm login

# 发布
npm publish

# 发布测试版本
npm publish --tag beta
```

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目基于 [MIT](LICENSE) 许可证开源。

## 🙏 致谢

- [MockJS](http://mockjs.com/) - 强大的数据模拟库
- [Vite](https://vitejs.dev/) - 快速的前端构建工具
- [Ant Design](https://ant.design/) - 优秀的 React UI 组件库

## 📞 支持

如果你觉得这个项目有用，请给它一个 ⭐️！

有问题或建议？欢迎提交 [Issue](https://github.com/your-username/mock-system/issues)。

# Mock System 开发者文档

## 📋 项目概述

Mock System 是一个强大的 Vite Mock 插件，为前端开发提供独立、可配置、可视化的 Mock 能力。

### 🎯 核心特性

- **单端口共用** - Mock API 与前端服务共用同一个端口
- **配置驱动** - 所有接口定义集中在 `mock.yml` 文件中
- **动态加载** - 配置文件变更时自动热更新，无需重启服务
- **可视化管理** - 提供 `/mock` 页面进行接口管理和调试
- **请求日志** - 完整的请求响应日志记录和性能监控
- **模块化设计** - 支持模块级、接口级启用开关
- **MockJS 支持** - 基于 MockJS 的强大数据生成能力
- **TypeScript 支持** - 完整的 TypeScript 类型定义

## 🏗️ 系统架构

### 核心模块

```
src/mockSystem/
├── core/           # 核心引擎
│   ├── engine.ts   # Mock 核心引擎
│   └── logger.ts   # 日志管理
├── adapters/       # 适配器层
│   └── vite.ts     # Vite 插件适配器
├── types/          # 类型定义
│   └── index.ts    # 核心类型定义
├── ui/             # 可视化界面（开发环境）
│   └── MockManager.tsx
├── utils/          # 工具函数
└── index.ts        # 模块入口
```

### 插件入口

```
vite-plugin-mockSystem.ts  # Vite 插件入口文件
```

## 📦 发布配置

### NPM 包信息

- **包名**: `vite-plugin-mock-system`
- **版本**: `1.0.0`
- **主入口**: `dist/vite-plugin-mockSystem.js`
- **类型定义**: `dist/vite-plugin-mockSystem.d.ts`

### 构建脚本

```bash
# 构建插件（仅核心功能，不包含 UI）
npm run build:plugin

# 构建完整项目（包含演示界面）
npm run build
```

### 发布流程

1. **准备发布**
   ```bash
   npm run build:plugin  # 构建插件
   npm run check         # 类型检查
   npm run lint          # 代码检查
   ```

2. **发布到 NPM**
   ```bash
   npm login
   npm publish
   ```

## 🔧 开发指南

### 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问演示页面
open http://localhost:5173

# 访问 Mock 管理界面
open http://localhost:5173/mock
```

### 插件开发

1. **核心引擎** (`src/mockSystem/core/engine.ts`)
   - 配置文件解析和验证
   - MockJS 数据生成
   - 路由管理和注册
   - 文件监听和热更新

2. **Vite 适配器** (`src/mockSystem/adapters/vite.ts`)
   - Vite 插件接口实现
   - 中间件注册
   - 开发服务器集成

3. **类型定义** (`src/mockSystem/types/index.ts`)
   - 配置文件类型
   - API 接口类型
   - 插件选项类型

### 配置文件规范

```yaml
# mock.yml 结构
enable: boolean          # 全局启用开关
basePath: string         # API 基础路径

modules:
  <模块名>:
    enable: boolean        # 模块开关
    description: string    # 模块说明
    apis:
      "<METHOD> <PATH>":
        enable: boolean      # 接口开关
        description: string  # 接口说明
        delay: number        # 响应延迟(毫秒)
        response: object     # MockJS 响应模板
```

## 🧪 测试

### 功能测试

1. **配置加载测试**
   - 验证 `mock.yml` 文件解析
   - 测试配置验证逻辑
   - 检查热更新功能

2. **API 路由测试**
   - 测试动态路由注册
   - 验证 MockJS 数据生成
   - 检查响应延迟功能

3. **管理界面测试**
   - 测试接口列表显示
   - 验证在线调试功能
   - 检查日志记录功能

### 集成测试

```bash
# 在实际项目中测试插件
cd test-project
npm install vite-plugin-mock-system
# 配置 vite.config.ts
# 创建 mock.yml
npm run dev
```

## 📚 API 文档

### 插件选项

```typescript
interface ViteMockOptions {
  configPath?: string    // 配置文件路径，默认 './mock.yml'
  basePath?: string      // API 基础路径，默认 '/mock'
  watch?: boolean        // 是否监听配置文件，默认 true
  enable?: boolean       // 是否启用插件，默认 true
}
```

### 管理接口

- `GET /mock/config` - 获取配置信息
- `GET /mock/logs` - 获取请求日志
- `DELETE /mock/logs` - 清空日志
- `POST /mock/test` - 测试接口

## 🔍 故障排除

### 常见问题

1. **配置文件加载失败**
   - 检查文件路径是否正确
   - 验证 YAML 语法是否正确
   - 查看控制台错误信息

2. **接口返回 404**
   - 确认接口路径配置
   - 检查模块和接口是否启用
   - 验证 HTTP 方法是否匹配

3. **热更新不生效**
   - 确认 `watch` 选项已启用
   - 检查文件权限
   - 重启开发服务器

### 调试技巧

1. **启用详细日志**
   ```typescript
   mockSystem({
     // 其他配置...
     debug: true  // 启用调试模式
   })
   ```

2. **使用管理界面**
   - 访问 `/mock` 页面查看配置状态
   - 使用在线调试工具测试接口
   - 查看请求日志排查问题

## 🤝 贡献指南

### 开发流程

1. Fork 项目
2. 创建功能分支
3. 提交代码变更
4. 创建 Pull Request

### 代码规范

- 使用 TypeScript
- 遵循 ESLint 规则
- 添加适当的注释
- 保持代码简洁

### 提交规范

```
feat: 添加新功能
fix: 修复问题
docs: 更新文档
style: 代码格式调整
refactor: 代码重构
test: 添加测试
chore: 构建过程或辅助工具的变动
```

## 📄 许可证

本项目基于 MIT 许可证开源。

## 项目概述

mockSystem 是 pigx-ui 的内置 Mock 插件，为前端开发提供独立、可配置、可视化的 Mock 能力。系统采用配置驱动架构，支持动态加载和热更新，与现有 Web 服务共用端口。

## 技术架构

### 核心模块

1. **Core Engine** (`src/mockSystem/core/`)
   - `engine.ts`: 核心引擎，负责配置加载、数据生成、路由管理
   - 功能：YAML 配置解析、MockJS 数据生成、文件监听、日志管理

2. **Adapters** (`src/mockSystem/adapters/`)
   - `vite.ts`: Vite 插件适配器，将 Mock 功能集成到 Vite 开发服务器
   - 功能：路由注册、中间件处理、API 代理

3. **UI Components** (`src/mockSystem/ui/`)
   - `MockManager.tsx`: Mock 管理界面组件
   - 功能：接口列表展示、在线调试、日志监控

4. **Types** (`src/mockSystem/types/`)
   - `index.ts`: TypeScript 类型定义
   - 定义：配置接口、日志接口、插件选项等

### 技术栈

- **Frontend**: React 18 + TypeScript + Ant Design + Vite
- **Backend**: Node.js + Express + Vite Plugin API
- **Core**: TypeScript + MockJS + js-yaml + chokidar
- **Configuration**: YAML format

## 配置文件规范

### mock.yml 结构

```yaml
# 全局配置
enable: true                # 全局启用开关
basePath: /mock             # API 前缀路径

# 模块定义
modules:
  <模块名>:
    enable: <true|false>    # 模块启用开关
    description: <模块说明>
    apis:
      "<METHOD> <PATH>":
        enable: <true|false>
        description: <接口说明>
        delay: <毫秒数>      # 模拟延迟
        response:            # MockJS 风格数据模板
          <字段>: <mock 数据>
```

### MockJS 数据模板

支持完整的 MockJS 语法：

```yaml
response:
  code: 100
  msg: "success"
  "data|5-10":              # 生成5-10个数组元素
    - "id|+1": 1            # 自增ID
      "title": "@ctitle(5,10)"  # 中文标题，5-10个字符
      "content": "@cparagraph(1,3)"  # 中文段落，1-3句
      "createTime": "@datetime"      # 日期时间
      "status|1": ["active", "inactive"]  # 随机选择
```

## API 接口规范

### 管理接口

1. **获取配置信息**
   ```
   GET /mock/config
   ```
   返回当前 Mock 配置的完整信息

2. **获取请求日志**
   ```
   GET /mock/logs
   ```
   返回接口调用历史记录

3. **清空日志**
   ```
   DELETE /mock/logs
   ```
   清空所有请求日志

4. **测试接口**
   ```
   POST /mock/test
   Content-Type: application/json
   
   {
     "method": "GET",
     "path": "/demo/list",
     "params": {}
   }
   ```
   测试指定的 Mock 接口

### 动态 Mock 接口

根据 `mock.yml` 配置自动生成，格式为：
```
<METHOD> <basePath><path>
```

例如：
- `GET /mock/demo/list`
- `POST /mock/user/profile`

## 插件使用方法

### 1. 安装依赖

```bash
npm install mockjs js-yaml chokidar antd
npm install -D @types/mockjs @types/js-yaml
```

### 2. 配置 Vite 插件

```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import mockSystem from './vite-plugin-mockSystem'

export default defineConfig({
  plugins: [
    mockSystem({
      configPath: './mock.yml',  // 配置文件路径
      basePath: '/mock',          // API 基础路径
      watch: true,                // 是否监听文件变化
      enable: true                // 是否启用插件
    })
  ]
})
```

### 3. 创建配置文件

在项目根目录创建 `mock.yml` 文件，定义 Mock 接口。

### 4. 启动开发服务器

```bash
npm run dev
```

### 5. 访问管理界面

打开浏览器访问 `http://localhost:5173/mock` 进入 Mock 管理界面。

## 开发指南

### 添加新的适配器

1. 在 `src/mockSystem/adapters/` 目录下创建新的适配器文件
2. 实现 `MockAdapter` 接口
3. 在主入口文件中导出新适配器

```typescript
// src/mockSystem/adapters/express.ts
import { MockAdapter, RouteInfo } from '../types';

export class ExpressAdapter implements MockAdapter {
  name = 'express';
  
  register(routes: RouteInfo[]): void {
    // 实现 Express 路由注册逻辑
  }
  
  unregister(): void {
    // 实现路由注销逻辑
  }
}
```

### 扩展 UI 组件

1. 在 `src/mockSystem/ui/` 目录下创建新组件
2. 使用 Ant Design 组件库保持界面一致性
3. 通过 API 接口与后端交互

### 自定义数据生成器

可以扩展 MockJS 的数据生成能力：

```typescript
// 在 engine.ts 中扩展
import Mock from 'mockjs';

// 添加自定义数据生成规则
Mock.Random.extend({
  customData: function() {
    return 'custom-' + Mock.Random.string(5);
  }
});
```

## 部署说明

### 开发环境

插件自动集成到 Vite 开发服务器，无需额外配置。

### 生产环境

 Mock 功能仅在开发环境使用，生产环境会自动禁用。如需在生产环境使用，可以：

1. 设置环境变量控制启用状态
2. 使用独立的 Mock 服务器
3. 通过 API 网关代理 Mock 接口

## 故障排除

### 常见问题

1. **配置文件加载失败**
   - 检查 `mock.yml` 文件路径是否正确
   - 验证 YAML 语法是否正确
   - 查看控制台错误信息

2. **Mock 数据生成失败**
   - 检查 MockJS 模板语法
   - 验证数据类型定义
   - 查看浏览器网络请求

3. **热更新不生效**
   - 确认 `watch` 选项已启用
   - 检查文件权限
   - 重启开发服务器

### 调试方法

1. 开启详细日志输出
2. 使用浏览器开发者工具检查网络请求
3. 查看 Mock 管理界面的请求日志
4. 检查 Vite 开发服务器控制台输出

## 版本更新

### v1.0.0
- 初始版本发布
- 支持基础 Mock 功能
- 提供 Vite 插件适配器
- 包含可视化管理界面

### 后续规划
- 支持更多适配器（Express、Koa）
- 增强数据生成能力
- 添加接口文档生成功能
- 支持接口录制和回放

## 贡献指南

1. Fork 项目仓库
2. 创建功能分支
3. 提交代码变更
4. 创建 Pull Request
5. 等待代码审查

## 许可证

MIT License
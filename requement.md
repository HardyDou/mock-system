# mockSystem

## 1. 背景与目标
mockSystem 是 pigx-ui 的内置 Mock 插件，目的是为前端开发提供独立、可配置、可视化的 Mock 能力。  

## 2. 系统特性

### 2.1 架构特性
1. **单端口共用**  
   - Mock API 与 pigx-ui 的前端服务共用同一个端口。  

2. **配置驱动**  
   - 所有接口定义集中在 `./mock.yml`。  
   - 支持模块级、接口级启用开关。  

3. **动态加载**  
   - 自动监听 `mock.yml` 文件变化；  
   - 配置修改后立即生效（无需重启服务）。  

4. **扩展性**  
   - mock 数据基于 **mockjs**；  
   - 核心逻辑抽象为 `Loader` + `Adapter`；  
   - 默认提供 **Vite Adapter**（Web 服务挂载点）。  

5. **可视化管理**  
   - 提供 `/mock` 页面（集成在现有 web 服务下）。  
   - 功能包括：API 列表、调试工具、请求/响应日志。  
   - UI 风格参考 `knife4j`。  

---

## 3. 配置文件规范（mock.yml）

### 顶层结构
```yml
enable: true                # 全局启用开关
basePath: /mock             # API 前缀（默认 /mock）

modules:
  <模块名>:
    enable: <true|false>    # 模块开关
    description: <模块说明>
    apis:
      "<METHOD> <PATH>":
        enable: <true|false>
        description: <接口说明>
        delay: <毫秒数>      # 模拟延迟
        response:            # mockjs 风格数据
          <字段>: <mock 数据>
```

### 示例
```yml
enable: true
basePath: /mock

modules:
  demo:
    enable: true
    description: "Demo模块接口示例"
    apis:
      "GET /demo/list":
        enable: true
        description: "获取Demo列表"
        delay: 200
        response:
          code: 100
          msg: "success"
          "data|5-10": [
            {
              "id|+1": 1,
              "title": "@ctitle(5,10)",
              "content": "@cparagraph(1,3)"
            }
          ]
      "POST /demo/detail":
        enable: true
        description: "获取Demo详情"
        delay: 100
        response:
          code: 100
          msg: "success"
          data:
            id: "@integer(1,1000)"
            title: "@ctitle(5,10)"
            content: "@cparagraph(3,6)"
```

---

## 4. 接入方式

### 4.1 Vite 插件模式
```ts
// vite.config.ts
import { defineConfig } from 'vite'
import mockSystem from './mockSystem/vite-plugin-mockSystem'

export default defineConfig({
  plugins: [
    mockSystem({
      configPath: './mock.yml',
      basePath: '/mock',
      watch: true
    })
  ]
})
```
- 插件会将 mock API 注册到 Vite Dev Server，直接与 Web 服务共用端口；  
- 所有 mock 接口统一挂载在 `/mock` 下；  
- 配置文件改动自动热更新。  

---

## 5. 系统交互流程
1. Web 服务启动时，插件加载 `mock.yml`；  
2. 解析配置并注册 API 路由至 Web 服务（共用端口）；  
3. 前端调用 `/mock/config` → 返回 mock 定义接口数据；  
4. `mock.yml` 变更时 → 插件热更新 API；  
5. `/mock` 页面用于接口管理与调试。  

---

## 6. 插件职责划分
1. **core 核心引擎**  
   - mock.yml 解析器；  
   - mockjs 数据生成；  
   - 配置校验 & 缓存管理。  

2. **adapter 适配层**  
   - ViteAdapter（注册路由到 Vite Dev Server）；  
   - 未来可扩展 ExpressAdapter、KoaAdapter。  

3. **ui 可视化层**  
   - `/mock` 页面（API 列表 + 调试工具）。  

---

## 7. 交付物
1. `mockSystem` 插件目录；  
2. `vite-plugin-mockSystem` 入口；  
3. `mock.yml` 示例文件；  
4. `.ai/developer.md` 文档，归档插件规范；  
5. `/mock` 页面（接口列表 & 测试工具）。  

---

## 8. 验收标准
- Mock 服务与 Web 服务共用端口，无独立监听；  
- 所有 Mock API 挂载在 `/mock/...`；  
- 修改 `mock.yml` → 接口立即热更新；  
- `/mock` 页面可展示 API 并支持调试；  
- 插件职责明确，核心与适配分离，无冗余逻辑；  
- 配置驱动，mock.yml 为唯一数据源。  


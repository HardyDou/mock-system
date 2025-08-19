# Mock System 技术架构文档

## 1. 架构设计

```mermaid
graph TD
    A[前端应用] --> B[Vite Dev Server]
    B --> C[vite-plugin-mockSystem]
    C --> D[Mock Core Engine]
    C --> E[Mock UI Pages]
    D --> F[Config Loader]
    D --> G[MockJS Generator]
    D --> H[Route Manager]
    F --> I[mock.yml]
    
    subgraph "Frontend Layer"
        A
        E
    end
    
    subgraph "Plugin Layer"
        C
    end
    
    subgraph "Core Engine"
        D
        F
        G
        H
    end
    
    subgraph "Configuration"
        I
    end
```

## 2. 技术描述

* Frontend: React\@18 + TypeScript + Vite + Ant Design

* Plugin: Vite Plugin API + Node.js

* Core Engine: TypeScript + MockJS + js-yaml + chokidar

* Configuration: YAML format

## 3. 路由定义

| 路由           | 用途                              |
| ------------ | ------------------------------- |
| /mock        | Mock 系统管理主页面，显示接口列表和系统概览        |
| /mock/debug  | 接口调试页面，提供接口测试和响应预览功能            |
| /mock/logs   | 请求日志页面，显示接口调用历史和性能统计            |
| /mock/config | API 接口，返回当前 mock 配置信息           |
| /mock/api/\* | 动态 Mock API 路由，根据 mock.yml 配置生成 |

## 4. API 定义

### 4.1 核心 API

获取 Mock 配置信息

```
GET /mock/config
```

Response:

| 参数名称     | 参数类型    | 描述       |
| -------- | ------- | -------- |
| enable   | boolean | 全局启用状态   |
| basePath | string  | API 基础路径 |
| modules  | object  | 模块配置信息   |

示例响应：

```json
{
  "enable": true,
  "basePath": "/mock",
  "modules": {
    "demo": {
      "enable": true,
      "description": "Demo模块接口示例",
      "apis": {
        "GET /demo/list": {
          "enable": true,
          "description": "获取Demo列表",
          "delay": 200
        }
      }
    }
  }
}
```

获取接口调用日志

```
GET /mock/logs
```

Response:

| 参数名称  | 参数类型   | 描述     |
| ----- | ------ | ------ |
| logs  | array  | 日志记录数组 |
| total | number | 总记录数   |

测试 Mock 接口

```
POST /mock/test
```

Request:

| 参数名称   | 参数类型   | 是否必需  | 描述      |
| ------ | ------ | ----- | ------- |
| method | string | true  | HTTP 方法 |
| path   | string | true  | 接口路径    |
| params | object | false | 请求参数    |

## 5. 服务器架构图

```mermaid
graph TD
    A[Vite Plugin Entry] --> B[Core Engine]
    B --> C[Config Loader]
    B --> D[Route Manager]
    B --> E[Mock Generator]
    C --> F[YAML Parser]
    C --> G[File Watcher]
    D --> H[Route Registration]
    D --> I[Middleware Handler]
    E --> J[MockJS Engine]
    E --> K[Response Builder]
    
    subgraph "Plugin Layer"
        A
    end
    
    subgraph "Core Layer"
        B
        C
        D
        E
    end
    
    subgraph "Service Layer"
        F
        G
        H
        I
        J
        K
    end
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    CONFIG ||--o{ MODULE : contains
    MODULE ||--o{ API : contains
    API ||--o{ RESPONSE : defines
    LOG ||--o{ REQUEST : records
    
    CONFIG {
        boolean enable
        string basePath
        object modules
    }
    
    MODULE {
        string name
        boolean enable
        string description
        object apis
    }
    
    API {
        string method
        string path
        boolean enable
        string description
        number delay
        object response
    }
    
    RESPONSE {
        object data
        string template
    }
    
    LOG {
        string id
        string timestamp
        string method
        string path
        object request
        object response
        number duration
    }
```

### 6.2 配置文件结构

**Mock 配置接口定义**

```typescript
interface MockConfig {
  enable: boolean;
  basePath: string;
  modules: Record<string, MockModule>;
}

interface MockModule {
  enable: boolean;
  description: string;
  apis: Record<string, MockAPI>;
}

interface MockAPI {
  enable: boolean;
  description: string;
  delay?: number;
  response: any;
}

interface MockLog {
  id: string;
  timestamp: string;
  method: string;
  path: string;
  request: any;
  response: any;
  duration: number;
  status: 'success' | 'error';
}
```

**示例配置文件 (mock.yml)**

```yaml
# 全局配置
enable: true
basePath: /mock

# 模块定义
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
          "data|5-10":
            - "id|+1": 1
              "title": "@ctitle(5,10)"
              "content": "@cparagraph(1,3)"
      
      "POST /demo/detail":
        enable: true
        description: "获取Demo详情"
        delay: 100
        response:
          code: 100
          msg: "success"
          data:
            "id": "@integer(1,1000)"
            "title": "@ctitle(5,10)"
            "content": "@cparagraph(3,6)"

  user:
    enable: true
    description: "用户管理模块"
    apis:
      "GET /user/profile":
        enable: true
        description: "获取用户信息"
        delay: 150
        response:
          code: 100
          msg: "success"
          data:
            "id": "@integer(1,1000)"
            "name": "@cname"
            "email": "@email"
            "avatar": "@image('200x200')"
```


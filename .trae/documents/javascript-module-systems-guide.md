# JavaScript 模块系统完整指南

## 1. 模块系统概述

### 什么是 CJS 和 ESM？

**CJS (CommonJS)** 和 **ESM (ES Modules)** 是 JavaScript 中两种主要的模块系统，它们定义了如何在不同文件之间共享和使用代码。

## 2. 常见模块格式详解

### 2.1 CommonJS (CJS)

**特点：**
- Node.js 的默认模块系统
- 同步加载模块
- 运行时解析依赖
- 使用 `require()` 导入，`module.exports` 或 `exports` 导出

**语法示例：**
```javascript
// 导出
module.exports = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b
};

// 或者
exports.multiply = (a, b) => a * b;

// 导入
const { add, subtract } = require('./math');
const math = require('./math');
```

**优点：**
- Node.js 原生支持
- 简单易用
- 广泛的生态系统支持

**缺点：**
- 同步加载，不适合浏览器
- 无法进行静态分析和 tree-shaking
- 运行时才能确定依赖关系

### 2.2 ES Modules (ESM)

**特点：**
- ES6+ 标准模块系统
- 静态结构，编译时确定依赖
- 支持异步加载
- 使用 `import` 导入，`export` 导出

**语法示例：**
```javascript
// 导出
export const add = (a, b) => a + b;
export const subtract = (a, b) => a - b;

// 默认导出
export default function multiply(a, b) {
  return a * b;
}

// 导入
import { add, subtract } from './math.js';
import multiply from './math.js';
import * as math from './math.js';
```

**优点：**
- 静态分析，支持 tree-shaking
- 浏览器原生支持
- 更好的循环依赖处理
- 标准化的模块系统

**缺点：**
- Node.js 支持相对较新
- 需要配置或文件扩展名

### 2.3 Universal Module Definition (UMD)

**特点：**
- 通用模块定义
- 同时支持 AMD、CommonJS 和全局变量
- 主要用于库的分发

**语法示例：**
```javascript
(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    // AMD
    define(['dependency'], factory);
  } else if (typeof module === 'object' && module.exports) {
    // CommonJS
    module.exports = factory(require('dependency'));
  } else {
    // 全局变量
    root.MyLibrary = factory(root.Dependency);
  }
}(typeof self !== 'undefined' ? self : this, function (dependency) {
  // 库代码
  return {
    method: function() {
      return 'Hello from UMD!';
    }
  };
}));
```

### 2.4 Asynchronous Module Definition (AMD)

**特点：**
- 异步模块定义
- 主要用于浏览器环境
- RequireJS 是主要实现

**语法示例：**
```javascript
// 定义模块
define(['dependency1', 'dependency2'], function(dep1, dep2) {
  return {
    method: function() {
      return dep1.someMethod() + dep2.anotherMethod();
    }
  };
});

// 使用模块
require(['myModule'], function(myModule) {
  myModule.method();
});
```

### 2.5 System.js

**特点：**
- 动态模块加载器
- 支持多种模块格式
- 运行时模块加载

## 3. 当前项目模块支持现状分析

### 3.1 现有配置分析

基于项目的 `package.json` 配置：

```json
{
  "type": "module",
  "main": "dist/vite-plugin-mockSystem.js",
  "module": "dist/esm/vite-plugin-mockSystem.js",
  "types": "dist/vite-plugin-mockSystem.d.ts",
  "exports": {
    ".": {
      "types": "./dist/vite-plugin-mockSystem.d.ts",
      "import": "./dist/esm/vite-plugin-mockSystem.js",
      "require": "./dist/vite-plugin-mockSystem.js"
    }
  }
}
```

**当前支持：**
- ✅ ESM：通过 `"type": "module"` 和 `import` 字段
- ✅ CJS：通过 `require` 字段
- ✅ TypeScript：通过 `types` 字段
- ✅ 双重构建：分别构建 CJS 和 ESM 版本

### 3.2 构建配置分析

**TypeScript 配置：**
- `tsconfig.plugin.json`：输出 CommonJS 格式
- `tsconfig.plugin.esm.json`：输出 ESNext 格式

## 4. 优雅支持多种打包方式的最佳实践

### 4.1 完善的 package.json 配置

```json
{
  "name": "your-package",
  "version": "1.0.0",
  "type": "module",
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js",
      "require": "./dist/index.cjs",
      "default": "./dist/index.js"
    },
    "./package.json": "./package.json"
  },
  "files": [
    "dist",
    "README.md",
    "LICENSE"
  ],
  "sideEffects": false
}
```

### 4.2 构建脚本优化

```json
{
  "scripts": {
    "build": "npm run clean && npm run build:types && npm run build:esm && npm run build:cjs",
    "build:types": "tsc --emitDeclarationOnly --outDir dist",
    "build:esm": "tsc --module ESNext --outDir dist --declaration false",
    "build:cjs": "tsc --module CommonJS --outDir dist-cjs --declaration false && npm run rename:cjs",
    "rename:cjs": "renamer --find '.js' --replace '.cjs' 'dist-cjs/**' && mv dist-cjs/* dist/ && rmdir dist-cjs",
    "clean": "rimraf dist dist-cjs"
  }
}
```

### 4.3 高级 TypeScript 配置

**基础配置 (tsconfig.json)：**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "node",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

**ESM 配置 (tsconfig.esm.json)：**
```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "module": "ESNext",
    "outDir": "dist/esm",
    "declaration": false
  }
}
```

**CJS 配置 (tsconfig.cjs.json)：**
```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "module": "CommonJS",
    "outDir": "dist/cjs",
    "declaration": false
  }
}
```

### 4.4 使用构建工具的现代方案

#### 4.4.1 使用 Rollup

```javascript
// rollup.config.js
import typescript from '@rollup/plugin-typescript';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';

export default [
  // ESM build
  {
    input: 'src/index.ts',
    output: {
      file: 'dist/index.js',
      format: 'esm',
      sourcemap: true
    },
    plugins: [
      nodeResolve(),
      commonjs(),
      typescript({
        tsconfig: './tsconfig.esm.json'
      })
    ]
  },
  // CJS build
  {
    input: 'src/index.ts',
    output: {
      file: 'dist/index.cjs',
      format: 'cjs',
      sourcemap: true
    },
    plugins: [
      nodeResolve(),
      commonjs(),
      typescript({
        tsconfig: './tsconfig.cjs.json'
      })
    ]
  },
  // UMD build (可选)
  {
    input: 'src/index.ts',
    output: {
      file: 'dist/index.umd.js',
      format: 'umd',
      name: 'YourLibrary',
      sourcemap: true
    },
    plugins: [
      nodeResolve(),
      commonjs(),
      typescript()
    ]
  }
];
```

#### 4.4.2 使用 tsup (推荐)

```javascript
// tsup.config.ts
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  minify: false,
  target: 'es2020',
  outDir: 'dist'
});
```

### 4.5 条件导出的最佳实践

```json
{
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": {
        "types": "./dist/index.d.ts",
        "default": "./dist/index.js"
      },
      "require": {
        "types": "./dist/index.d.cts",
        "default": "./dist/index.cjs"
      },
      "default": "./dist/index.js"
    },
    "./utils": {
      "types": "./dist/utils.d.ts",
      "import": "./dist/utils.js",
      "require": "./dist/utils.cjs"
    }
  }
}
```

## 5. 项目优化建议

### 5.1 当前项目可以改进的地方

1. **文件命名规范化**
   - CJS 文件使用 `.cjs` 扩展名
   - ESM 文件使用 `.js` 或 `.mjs` 扩展名

2. **添加 UMD 支持**（如果需要浏览器直接使用）

3. **优化构建脚本**
   - 使用 tsup 或 rollup 简化构建流程
   - 添加构建验证步骤

4. **添加 sideEffects 声明**
   - 帮助打包工具进行 tree-shaking

### 5.2 推荐的项目结构

```
project/
├── src/
│   ├── index.ts          # 主入口
│   ├── core/             # 核心功能
│   ├── utils/            # 工具函数
│   └── types/            # 类型定义
├── dist/
│   ├── index.js          # ESM 构建
│   ├── index.cjs         # CJS 构建
│   ├── index.d.ts        # 类型声明
│   └── index.umd.js      # UMD 构建（可选）
├── tsconfig.json         # 基础 TS 配置
├── tsconfig.esm.json     # ESM 构建配置
├── tsconfig.cjs.json     # CJS 构建配置
├── rollup.config.js      # 构建配置
└── package.json          # 包配置
```

## 6. 测试和验证

### 6.1 验证模块格式

```javascript
// test-cjs.cjs
const lib = require('./dist/index.cjs');
console.log('CJS import works:', typeof lib);

// test-esm.mjs
import lib from './dist/index.js';
console.log('ESM import works:', typeof lib);
```

### 6.2 自动化测试脚本

```json
{
  "scripts": {
    "test:formats": "node test-cjs.cjs && node test-esm.mjs",
    "test:types": "tsc --noEmit test/types.ts"
  }
}
```

## 7. 总结

支持多种模块格式的关键要素：

1. **正确的 package.json 配置**：使用 `exports` 字段进行条件导出
2. **合适的构建工具**：推荐使用 tsup 或 rollup
3. **清晰的文件命名**：CJS 使用 `.cjs`，ESM 使用 `.js`
4. **完整的类型支持**：为每种格式提供对应的类型声明
5. **充分的测试**：验证各种模块格式的正确性

通过以上配置，你的库将能够在各种环境中正常工作，包括 Node.js、浏览器、以及各种打包工具。
/**
 * Mock System 主入口文件
 */

// 导出核心引擎
export { MockCoreEngine } from './core/engine';

// 导出适配器
export { createViteMockPlugin } from './adapters/vite';
export { default as viteMockPlugin } from './adapters/vite';

// 导出类型定义
export * from './types';

// 默认导出 Vite 插件
export { default } from './adapters/vite';
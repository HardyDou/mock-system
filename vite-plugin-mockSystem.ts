/**
 * Vite Plugin Mock System
 * 独立的 Vite 插件入口文件，供外部项目使用
 */

import { createViteMockPlugin } from './src/mockSystem/adapters/vite';
import type { ViteMockOptions } from './src/mockSystem/types';

/**
 * 创建 Mock System Vite 插件
 * @param options 插件配置选项
 * @returns Vite 插件
 */
export default function mockSystem(options?: ViteMockOptions) {
  return createViteMockPlugin(options);
}

// 导出类型定义
export type { ViteMockOptions };
export * from './src/mockSystem/types';
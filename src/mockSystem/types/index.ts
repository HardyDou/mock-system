/**
 * Mock System 核心类型定义
 */

// Mock 配置接口
export interface MockConfig {
  enable: boolean;
  modules: Record<string, MockModule>;
}

// Mock 模块接口
export interface MockModule {
  enable: boolean;
  description: string;
  apis: Record<string, MockAPI>;
}

// Mock API 接口
export interface MockAPI {
  enable: boolean;
  description: string;
  delay?: number;
  response: any;
}

// Mock 日志接口
export interface MockLog {
  id: string;
  timestamp: string;
  method: string;
  path: string;
  request: any;
  response: any;
  duration: number;
  status: 'success' | 'error';
}

// Vite 插件选项
export interface ViteMockOptions {
  configPath?: string;
  basePath?: string;
  apiBasePath?: string;
  watch?: boolean;
  enable?: boolean;
}

// 路由信息
export interface RouteInfo {
  method: string;
  path: string;
  fullPath: string;
  module: string;
  api: MockAPI;
}

// 适配器接口
export interface MockAdapter {
  name: string;
  register(routes: RouteInfo[]): void;
  unregister(): void;
}

// 核心引擎接口
export interface MockEngine {
  loadConfig(configPath: string): Promise<MockConfig>;
  generateMockData(template: any): any;
  getRoutes(): RouteInfo[];
  addLog(log: MockLog): void;
  getLogs(): MockLog[];
}
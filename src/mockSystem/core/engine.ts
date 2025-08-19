import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import * as chokidar from 'chokidar';
import Mock from 'mockjs';
import { MockConfig, MockEngine, MockLog, RouteInfo } from '../types';

/**
 * Mock 系统核心引擎
 */
export class MockCoreEngine implements MockEngine {
  private config: MockConfig | null = null;
  private logs: MockLog[] = [];
  private routes: RouteInfo[] = [];
  private watcher: chokidar.FSWatcher | null = null;
  private configPath: string = '';
  private onConfigChange?: () => void;

  /**
   * 加载配置文件
   */
  async loadConfig(configPath: string): Promise<MockConfig> {
    this.configPath = configPath;
    
    try {
      if (!fs.existsSync(configPath)) {
        throw new Error(`配置文件不存在: ${configPath}`);
      }

      const configContent = fs.readFileSync(configPath, 'utf8');
      const config = yaml.load(configContent) as MockConfig;
      
      // 验证配置格式
      this.validateConfig(config);
      
      this.config = config;
      this.generateRoutes();
      
      console.log(`[MockSystem] 配置加载成功: ${configPath}`);
      return config;
    } catch (error) {
      console.error(`[MockSystem] 配置加载失败:`, error);
      throw error;
    }
  }

  /**
   * 监听配置文件变化
   */
  watchConfig(callback?: () => void): void {
    if (this.watcher) {
      this.watcher.close();
    }

    this.onConfigChange = callback;
    this.watcher = chokidar.watch(this.configPath);
    
    this.watcher.on('change', async () => {
      console.log(`[MockSystem] 配置文件变化，重新加载...`);
      try {
        await this.loadConfig(this.configPath);
        this.onConfigChange?.();
      } catch (error) {
        console.error(`[MockSystem] 配置重新加载失败:`, error);
      }
    });
  }

  /**
   * 停止监听
   */
  stopWatch(): void {
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }
  }

  /**
   * 生成 Mock 数据
   */
  generateMockData(template: any): any {
    try {
      return Mock.mock(template);
    } catch (error) {
      console.error(`[MockSystem] Mock 数据生成失败:`, error);
      return { error: 'Mock data generation failed' };
    }
  }

  /**
   * 获取所有路由
   */
  getRoutes(): RouteInfo[] {
    return this.routes;
  }

  /**
   * 获取配置
   */
  getConfig(): MockConfig | null {
    return this.config;
  }

  /**
   * 添加日志
   */
  addLog(log: MockLog): void {
    this.logs.unshift(log);
    // 保持最多 1000 条日志
    if (this.logs.length > 1000) {
      this.logs = this.logs.slice(0, 1000);
    }
  }

  /**
   * 获取日志
   */
  getLogs(): MockLog[] {
    return this.logs;
  }

  /**
   * 清空日志
   */
  clearLogs(): void {
    this.logs = [];
  }

  /**
   * 验证配置格式
   */
  private validateConfig(config: any): void {
    if (!config || typeof config !== 'object') {
      throw new Error('配置文件格式错误');
    }

    if (typeof config.enable !== 'boolean') {
      throw new Error('enable 字段必须是布尔值');
    }

    if (!config.basePath || typeof config.basePath !== 'string') {
      throw new Error('basePath 字段必须是字符串');
    }

    if (!config.modules || typeof config.modules !== 'object') {
      throw new Error('modules 字段必须是对象');
    }

    // 验证模块格式
    for (const [moduleName, module] of Object.entries(config.modules)) {
      this.validateModule(moduleName, module as any);
    }
  }

  /**
   * 验证模块格式
   */
  private validateModule(moduleName: string, module: any): void {
    if (!module || typeof module !== 'object') {
      throw new Error(`模块 ${moduleName} 格式错误`);
    }

    if (typeof module.enable !== 'boolean') {
      throw new Error(`模块 ${moduleName} 的 enable 字段必须是布尔值`);
    }

    if (!module.apis || typeof module.apis !== 'object') {
      throw new Error(`模块 ${moduleName} 的 apis 字段必须是对象`);
    }

    // 验证 API 格式
    for (const [apiKey, api] of Object.entries(module.apis)) {
      this.validateAPI(moduleName, apiKey, api as any);
    }
  }

  /**
   * 验证 API 格式
   */
  private validateAPI(moduleName: string, apiKey: string, api: any): void {
    if (!api || typeof api !== 'object') {
      throw new Error(`模块 ${moduleName} 的 API ${apiKey} 格式错误`);
    }

    if (typeof api.enable !== 'boolean') {
      throw new Error(`模块 ${moduleName} 的 API ${apiKey} 的 enable 字段必须是布尔值`);
    }

    // 验证 API key 格式 (METHOD /path)
    const apiKeyParts = apiKey.split(' ');
    if (apiKeyParts.length !== 2) {
      throw new Error(`模块 ${moduleName} 的 API key ${apiKey} 格式错误，应为 "METHOD /path"`);
    }

    const [method, path] = apiKeyParts;
    const validMethods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'];
    if (!validMethods.includes(method.toUpperCase())) {
      throw new Error(`模块 ${moduleName} 的 API ${apiKey} 的 HTTP 方法 ${method} 不支持`);
    }

    if (!path.startsWith('/')) {
      throw new Error(`模块 ${moduleName} 的 API ${apiKey} 的路径必须以 / 开头`);
    }
  }

  /**
   * 生成路由信息
   */
  private generateRoutes(): void {
    this.routes = [];
    
    if (!this.config || !this.config.enable) {
      return;
    }

    for (const [moduleName, module] of Object.entries(this.config.modules)) {
      if (!module.enable) {
        continue;
      }

      for (const [apiKey, api] of Object.entries(module.apis)) {
        if (!api.enable) {
          continue;
        }

        const [method, path] = apiKey.split(' ');
        const fullPath = `${this.config.basePath}${path}`;

        this.routes.push({
          method: method.toUpperCase(),
          path,
          fullPath,
          module: moduleName,
          api
        });
      }
    }

    console.log(`[MockSystem] 生成路由 ${this.routes.length} 个`);
  }
}
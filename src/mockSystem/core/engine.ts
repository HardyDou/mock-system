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
  private apiBasePath?: string;
  private onConfigChange?: () => void;

  /**
   * 加载配置文件或目录
   */
  async loadConfig(configPath: string, apiBasePath?: string): Promise<MockConfig> {
    this.configPath = configPath;
    this.apiBasePath = apiBasePath;
    
    try {
      if (!fs.existsSync(configPath)) {
        throw new Error(`配置文件或目录不存在: ${configPath}`);
      }

      const stats = fs.statSync(configPath);
      let config: MockConfig;

      if (stats.isDirectory()) {
        // 目录模式：遍历所有 yml 文件并合并
        config = await this.loadConfigFromDirectory(configPath);
      } else {
        // 单文件模式
        config = await this.loadConfigFromFile(configPath);
      }
      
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
   * 从单个文件加载配置
   */
  private async loadConfigFromFile(filePath: string): Promise<MockConfig> {
    const configContent = fs.readFileSync(filePath, 'utf8');
    return yaml.load(configContent) as MockConfig;
  }

  /**
   * 从目录加载并合并配置
   */
  private async loadConfigFromDirectory(dirPath: string): Promise<MockConfig> {
    const files = fs.readdirSync(dirPath)
      .filter(file => file.endsWith('.yml') || file.endsWith('.yaml'))
      .sort(); // 按文件名排序，确保加载顺序一致

    if (files.length === 0) {
      throw new Error(`目录 ${dirPath} 中没有找到 yml 配置文件`);
    }

    let mergedConfig: MockConfig | null = null;

    for (const file of files) {
      const filePath = path.join(dirPath, file);
      const fileConfig = await this.loadConfigFromFile(filePath);

      if (!mergedConfig) {
        // 第一个文件作为基础配置
        mergedConfig = { ...fileConfig };
      } else {
        // 合并后续文件的配置
        mergedConfig = this.mergeConfigs(mergedConfig, fileConfig);
      }
    }

    if (!mergedConfig) {
      throw new Error('配置合并失败');
    }

    return mergedConfig;
  }

  /**
   * 合并两个配置对象
   */
  private mergeConfigs(baseConfig: MockConfig, newConfig: MockConfig): MockConfig {
    return {
      // 全局配置以第一个文件为准
      enable: baseConfig.enable,
      // 合并模块配置
      modules: {
        ...baseConfig.modules,
        ...newConfig.modules
      }
    };
  }

  /**
   * 监听配置文件或目录变化
   */
  watchConfig(callback?: () => void): void {
    if (this.watcher) {
      this.watcher.close();
    }

    this.onConfigChange = callback;
    
    // 检查是文件还是目录
    const stats = fs.statSync(this.configPath);
    if (stats.isDirectory()) {
      // 监听目录中的所有 yml 文件
      this.watcher = chokidar.watch(path.join(this.configPath, '*.{yml,yaml}'));
    } else {
      // 监听单个文件
      this.watcher = chokidar.watch(this.configPath);
    }
    
    this.watcher.on('change', async (filePath) => {
       console.log(`[MockSystem] 配置文件变化，重新加载... (${filePath})`);
       try {
         await this.loadConfig(this.configPath, this.apiBasePath);
         this.onConfigChange?.();
       } catch (error) {
         console.error(`[MockSystem] 配置重新加载失败:`, error);
       }
     });

    this.watcher.on('add', async (filePath) => {
       if (stats.isDirectory() && (filePath.endsWith('.yml') || filePath.endsWith('.yaml'))) {
         console.log(`[MockSystem] 新增配置文件，重新加载... (${filePath})`);
         try {
           await this.loadConfig(this.configPath, this.apiBasePath);
           this.onConfigChange?.();
         } catch (error) {
           console.error(`[MockSystem] 配置重新加载失败:`, error);
         }
       }
     });

     this.watcher.on('unlink', async (filePath) => {
       if (stats.isDirectory() && (filePath.endsWith('.yml') || filePath.endsWith('.yaml'))) {
         console.log(`[MockSystem] 删除配置文件，重新加载... (${filePath})`);
         try {
           await this.loadConfig(this.configPath, this.apiBasePath);
           this.onConfigChange?.();
         } catch (error) {
           console.error(`[MockSystem] 配置重新加载失败:`, error);
         }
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

    // 使用传入的 apiBasePath，如果没有则使用默认的 /mock
    const basePath = this.apiBasePath || '/mock';

    for (const [moduleName, module] of Object.entries(this.config.modules)) {
      if (!module.enable) {
        continue;
      }

      for (const [apiKey, api] of Object.entries(module.apis)) {
        if (!api.enable) {
          continue;
        }

        const [method, path] = apiKey.split(' ');
        const fullPath = `${basePath}${path}`;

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
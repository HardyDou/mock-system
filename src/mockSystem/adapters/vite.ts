import { Plugin } from 'vite';
import { MockCoreEngine } from '../core/engine';
import { ViteMockOptions, MockLog, RouteInfo } from '../types';
import * as path from 'path';
import fs from 'fs'

const virtualModulePrefix = 'virtual:mock-entry-'

// 组件映射表：可以在这里定义 mock 页面对应的组件
const componentMap: Record<string, string> = {
  home: '/src/pages/Home.tsx',
  apis: '/src/pages/Apis.tsx',
}

export function renderMockEntry(pageName:string) {
    const entryModule = `${virtualModulePrefix}${pageName}`
    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head><meta charset="UTF-8" /><title>MockSystem </title></head>
        <body>
          <div id="root"></div>
          <script type="module">
            import '${entryModule}';
          </script>
        </body>
      </html>
    `
    return html
}

/**
 * Vite Mock 插件
 */
export function createViteMockPlugin(options: ViteMockOptions = {}): Plugin {

  const {
    configPath = './mock.yml',
    basePath = '/mock',
    apiBasePath,
    watch = true,
    enable = true
  } = options;

  const engine = new MockCoreEngine();
  let isConfigLoaded = false;

  return {
    name: 'vite-plugin-mock-system',
    
    config(config) {
      // 通过 define 将 basePath 注入到客户端代码中
      if (!config.define) {
        config.define = {};
      }
      config.define.__MOCK_SYSTEM_BASE_PATH__ = JSON.stringify(basePath);
      config.define.__MOCK_SYSTEM_API_BASE_PATH__ = JSON.stringify(apiBasePath || basePath);
    },
     resolveId(id) {
      if (id.startsWith(virtualModulePrefix)) {
        return '\0' + id
      }
    },
    load(id) {
      if (id.startsWith('\0' + virtualModulePrefix)) {
        const name = id.replace('\0' + virtualModulePrefix, '')
        const componentPath = componentMap[name] || componentMap['home']

        // 动态生成入口代码
        return `
          import React from 'react';
          import ReactDOM from 'react-dom/client';
          import Target from '${componentPath}';
          import '/src/index.css';  // ✅ 直接 import CSS

          const basePath = __MOCK_SYSTEM_BASE_PATH__;
          const apiBasePath = __MOCK_SYSTEM_API_BASE_PATH__;

          ReactDOM.createRoot(document.getElementById('root')).render(
            React.createElement(Target, { basePath, apiBasePath })
          );
        `
      }
    },
    
    async buildStart() {
      if (!enable) {
        console.log('[MockSystem] 插件已禁用');
        return;
      }

      try {
        const resolvedConfigPath = path.resolve(process.cwd(), configPath);
        await engine.loadConfig(resolvedConfigPath, apiBasePath);
        isConfigLoaded = true;

        if (watch) {
          engine.watchConfig(() => {
            console.log('[MockSystem] 配置已更新');
          });
        }
      } catch (error) {
        console.warn('[MockSystem] 配置加载失败，Mock 功能将不可用:', error);
      }
    },

    buildEnd() {
      engine.stopWatch();
    },

    async configureServer(server) {
      if (!enable) {
        return;
      }
      // 如果配置还没加载，先加载配置
      if (!isConfigLoaded) {
        try {
          const resolvedConfigPath = path.resolve(process.cwd(), configPath);
          await engine.loadConfig(resolvedConfigPath, apiBasePath);
          isConfigLoaded = true;
          
          if (watch) {
            engine.watchConfig(() => {
              console.log('[MockSystem] 配置已更新');
            });
          }
        } catch (error) {
          console.warn('[MockSystem] 配置加载失败，Mock 功能将不可用:', error);
          return;
        }
      }

      // 统一注册所有 Mock 系统 API 路由
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split('?')[0] || '';
        // 处理管理页面根路径 (如 /mock)
        if (url === basePath && req.method === 'GET') {
          let htmlContent = renderMockEntry('home');
          server.transformIndexHtml(url, htmlContent).then(transformedHtml => {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(transformedHtml);
          });
          return;
        }
        // 处理 /mock/apis 接口
        if (url === `${basePath}/apis` && req.method === 'GET') {
          let htmlContent = renderMockEntry('apis');
           server.transformIndexHtml(url, htmlContent).then(transformedHtml => {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(transformedHtml);
          });
          return;
        }
        // 处理 /mock/config 接口
        if (url === `${basePath}/config` && req.method === 'GET') {
          const config = engine.getConfig();
          // 添加路径配置信息到返回的配置中
          const configWithPaths = {
            ...config,
            basePath: basePath,
            apiBasePath: apiBasePath || basePath
          };
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
          res.end(JSON.stringify(configWithPaths));
          return;
        }
        
        // 处理 /mock/logs 接口
        if (url === `${basePath}/logs`) {
          if (req.method === 'GET') {
            const logs = engine.getLogs();
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            res.end(JSON.stringify({ logs, total: logs.length }));
            return;
          } else if (req.method === 'DELETE') {
            engine.clearLogs();
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true }));
            return;
          }
        }
        next();
      });
      
      // 注册动态 Mock API 路由
      server.middlewares.use((req, res, next) => {
        const routes = engine.getRoutes();
        const matchedRoute = routes.find(route => {
          const urlPath = req.url?.split('?')[0] || '';
          return req.method === route.method && urlPath === route.fullPath;
        });

        if (matchedRoute) {
          const startTime = Date.now();
          
          try {
            const mockData = engine.generateMockData(matchedRoute.api.response);
            const duration = Date.now() - startTime;

            // 记录日志
            const log: MockLog = {
              id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              timestamp: new Date().toISOString(),
              method: req.method || 'GET',
              path: matchedRoute.path,
              request: req.method === 'GET' ? req.url : {},
              response: mockData,
              duration,
              status: 'success'
            };
            engine.addLog(log);

            // 模拟延迟
            const delay = matchedRoute.api.delay || 0;
            setTimeout(() => {
              res.setHeader('Content-Type', 'application/json');
              res.setHeader('Access-Control-Allow-Origin', '*');
              res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
              res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
              res.end(JSON.stringify(mockData));
            }, delay);
          } catch (error) {
            console.error('[MockSystem] Mock 数据生成失败:', error);
            
            const log: MockLog = {
              id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              timestamp: new Date().toISOString(),
              method: req.method || 'GET',
              path: matchedRoute.path,
              request: {},
              response: { error: 'Mock data generation failed' },
              duration: Date.now() - startTime,
              status: 'error'
            };
            engine.addLog(log);

            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Mock data generation failed' }));
          }
        } else {
          next();
        }
      });

      console.log(`[MockSystem] Vite 插件已启动，Mock API 基础路径: ${basePath}`);
    }
  };
}

// 默认导出
export default createViteMockPlugin;
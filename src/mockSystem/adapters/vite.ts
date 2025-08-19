import { Plugin } from 'vite';
import { MockCoreEngine } from '../core/engine';
import { ViteMockOptions, MockLog, RouteInfo } from '../types';
import * as path from 'path';

/**
 * 生成 Mock 管理页面的 HTML 内容
 */
function generateMockManagerHTML(basePath: string): string {
  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mock System 管理页面</title>
  <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <script src="https://unpkg.com/antd@5/dist/antd.min.js"></script>
  <link rel="stylesheet" href="https://unpkg.com/antd@5/dist/reset.css">
  <style>
    body {
      margin: 0;
      padding: 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
      background-color: #f5f5f5;
    }
    .mock-container {
      max-width: 1200px;
      margin: 0 auto;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      padding: 24px;
    }
    .loading {
      text-align: center;
      padding: 50px;
      color: #666;
    }
  </style>
</head>
<body>
  <div id="root">
    <div class="loading">正在加载 Mock System 管理页面...</div>
  </div>
  
  <script type="text/babel">
    const { useState, useEffect } = React;
    const { Table, Card, Button, Space, Typography, message, Tabs, Tag } = antd;
    const { Title } = Typography;
    
    function MockManager() {
      const [config, setConfig] = useState(null);
      const [apis, setApis] = useState([]);
      const [logs, setLogs] = useState([]);
      const [loading, setLoading] = useState(true);
      
      const basePath = '${basePath}';
      
      // 加载配置
      const loadConfig = async () => {
        try {
          const response = await fetch(\`\${basePath}/config\`);
          const data = await response.json();
          setConfig(data);
          
          // 提取API列表
          const apiList = [];
          if (data.modules) {
            Object.entries(data.modules).forEach(([moduleName, module]) => {
              if (module.apis) {
                Object.entries(module.apis).forEach(([apiKey, api]) => {
                  const [method, path] = apiKey.split(' ');
                  apiList.push({
                    key: \`\${moduleName}-\${apiKey}\`,
                    module: moduleName,
                    method,
                    path,
                    fullPath: \`\${data.apiBasePath || data.basePath}\${path}\`,
                    description: api.description,
                    enable: api.enable,
                    delay: api.delay || 0
                  });
                });
              }
            });
          }
          setApis(apiList);
        } catch (error) {
          message.error('加载配置失败');
          console.error(error);
        }
      };
      
      // 加载日志
      const loadLogs = async () => {
        try {
          const response = await fetch(\`\${basePath}/logs\`);
          const data = await response.json();
          setLogs(data.logs || []);
        } catch (error) {
          console.error('加载日志失败:', error);
        }
      };
      
      // 测试API
      const testApi = async (api) => {
        try {
          const response = await fetch(\`\${basePath}/test\`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              method: api.method,
              path: api.path,
              params: {}
            })
          });
          const result = await response.json();
          message.success('测试成功');
          loadLogs(); // 刷新日志
        } catch (error) {
          message.error('测试失败');
        }
      };
      
      useEffect(() => {
        Promise.all([loadConfig(), loadLogs()]).finally(() => {
          setLoading(false);
        });
        
        // 定时刷新日志
        const interval = setInterval(loadLogs, 5000);
        return () => clearInterval(interval);
      }, []);
      
      const apiColumns = [
        { title: '模块', dataIndex: 'module', key: 'module' },
        { title: '方法', dataIndex: 'method', key: 'method', render: (method) => <Tag color={method === 'GET' ? 'blue' : 'green'}>{method}</Tag> },
        { title: '路径', dataIndex: 'fullPath', key: 'fullPath', render: (path) => <code>{path}</code> },
        { title: '描述', dataIndex: 'description', key: 'description' },
        { title: '延迟(ms)', dataIndex: 'delay', key: 'delay' },
        { title: '状态', dataIndex: 'enable', key: 'enable', render: (enable) => <Tag color={enable ? 'success' : 'default'}>{enable ? '启用' : '禁用'}</Tag> },
        { title: '操作', key: 'action', render: (_, record) => <Button size="small" onClick={() => testApi(record)}>测试</Button> }
      ];
      
      const logColumns = [
        { title: '时间', dataIndex: 'timestamp', key: 'timestamp', render: (time) => new Date(time).toLocaleString() },
        { title: '方法', dataIndex: 'method', key: 'method', render: (method) => <Tag color={method === 'GET' ? 'blue' : 'green'}>{method}</Tag> },
        { title: '路径', dataIndex: 'path', key: 'path', render: (path) => <code>{path}</code> },
        { title: '耗时(ms)', dataIndex: 'duration', key: 'duration' },
        { title: '状态', dataIndex: 'status', key: 'status', render: (status) => <Tag color={status === 'success' ? 'success' : 'error'}>{status}</Tag> }
      ];
      
      if (loading) {
        return <div className="loading">正在加载...</div>;
      }
      
      return (
        <div className="mock-container">
          <Title level={2}>Mock System 管理页面</Title>
          
          <Tabs defaultActiveKey="apis" items={[
            {
              key: 'apis',
              label: \`接口列表 (\${apis.length})\`,
              children: (
                <Card>
                  <Table 
                    columns={apiColumns} 
                    dataSource={apis} 
                    pagination={{ pageSize: 10 }}
                    size="small"
                  />
                </Card>
              )
            },
            {
              key: 'logs',
              label: \`请求日志 (\${logs.length})\`,
              children: (
                <Card>
                  <Space style={{ marginBottom: 16 }}>
                    <Button onClick={loadLogs}>刷新</Button>
                    <Button onClick={async () => {
                      try {
                        await fetch(\`\${basePath}/logs\`, { method: 'DELETE' });
                        message.success('日志已清空');
                        loadLogs();
                      } catch (error) {
                        message.error('清空失败');
                      }
                    }}>清空日志</Button>
                  </Space>
                  <Table 
                    columns={logColumns} 
                    dataSource={logs} 
                    pagination={{ pageSize: 10 }}
                    size="small"
                  />
                </Card>
              )
            }
          ]} />
        </div>
      );
    }
    
    ReactDOM.render(<MockManager />, document.getElementById('root'));
  </script>
</body>
</html>
  `;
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
          const htmlContent = generateMockManagerHTML(basePath);
          res.setHeader('Content-Type', 'text/html');
          res.end(htmlContent);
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
        
        // 处理 /mock/test 接口
        if (url === `${basePath}/test` && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => {
            body += chunk.toString();
          });
          req.on('end', () => {
            try {
              const { method, path: apiPath, params } = JSON.parse(body);
              const routes = engine.getRoutes();
              const route = routes.find(r => 
                r.method === method.toUpperCase() && r.path === apiPath
              );

              if (!route) {
                res.statusCode = 404;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'API not found' }));
                return;
              }

              const startTime = Date.now();
              const mockData = engine.generateMockData(route.api.response);
              const duration = Date.now() - startTime;

              // 记录日志
              const log: MockLog = {
                id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                timestamp: new Date().toISOString(),
                method: method.toUpperCase(),
                path: apiPath,
                request: params || {},
                response: mockData,
                duration,
                status: 'success'
              };
              engine.addLog(log);

              // 模拟延迟
              const delay = route.api.delay || 0;
              setTimeout(() => {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(mockData));
              }, delay);
            } catch (error) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Invalid request body' }));
            }
          });
          return;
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
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";
import Home from "@/pages/Home";
import MockManager from "@/mockSystem/ui/MockManager";

interface MockConfig {
  basePath?: string;
  apiBasePath?: string;
  [key: string]: any;
}

function AppWithDynamicRoutes() {
  const [config, setConfig] = useState<MockConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 使用注入的配置信息动态构造配置接口地址
    const fetchConfig = async () => {
      try {
        // 从 Vite 插件注入的全局变量获取 basePath
        const basePath = __MOCK_SYSTEM_BASE_PATH__;
        const apiBasePath = __MOCK_SYSTEM_API_BASE_PATH__;
        
        // 使用动态 basePath 构造配置接口地址
        const configUrl = `${basePath}/config`;
        const response = await fetch(configUrl);
        
        if (response.ok) {
          const data = await response.json();
          setConfig(data);
        } else {
          // 如果配置接口失败，使用注入的配置作为默认值
          setConfig({ basePath, apiBasePath });
        }
      } catch (error) {
        console.warn('无法获取 Mock 配置，使用注入的默认配置:', error);
        // 使用注入的配置作为默认值
        setConfig({ 
          basePath: __MOCK_SYSTEM_BASE_PATH__, 
          apiBasePath: __MOCK_SYSTEM_API_BASE_PATH__ 
        });
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

  if (loading) {
    return (
      <Router>
        <div className="flex items-center justify-center h-screen">加载中...</div>
      </Router>
    );
  }

  if (!config?.basePath) {
    return (
      <Router>
        <div className="flex items-center justify-center h-screen">配置加载失败</div>
      </Router>
    );
  }

  // 动态生成路由路径（去掉开头的 /）
  const routePath = config.basePath.startsWith('/') ? config.basePath.slice(1) : config.basePath;

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route 
          path={`/${routePath}`} 
          element={<MockManager basePath={config.basePath} />} 
        />
        <Route path="/other" element={<div className="text-center text-xl">Other Page - Coming Soon</div>} />
      </Routes>
    </Router>
  );
}

export default function App() {
  return <AppWithDynamicRoutes />;
}

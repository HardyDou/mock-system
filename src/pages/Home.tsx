import { Card, Button, Typography, Space, Row, Col } from 'antd';
import { ApiOutlined, SettingOutlined, HistoryOutlined, PlayCircleOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;
export default function Home({ basePath = '/mock' }: { basePath?: string }) {
  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <Title level={1}>Mock System</Title>
        <Paragraph style={{ fontSize: '18px', color: '#666' }}>
          为前端开发提供独立、可配置、可视化的 Mock 能力
        </Paragraph>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={8}>
          <Card
            hoverable
            style={{ height: '100%' }}
            cover={
              <div style={{ padding: '24px', textAlign: 'center', background: '#f0f9ff' }}>
                <ApiOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
              </div>
            }
          >
            <Card.Meta
              title="配置驱动"
              description="所有接口定义集中在 mock.yml 文件中，支持模块级、接口级启用开关，配置修改后立即生效。"
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card
            hoverable
            style={{ height: '100%' }}
            cover={
              <div style={{ padding: '24px', textAlign: 'center', background: '#f6ffed' }}>
                <SettingOutlined style={{ fontSize: '48px', color: '#52c41a' }} />
              </div>
            }
          >
            <Card.Meta
              title="可视化管理"
              description="提供完整的 Web 管理界面，支持接口列表查看、在线调试、请求日志监控等功能。"
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card
            hoverable
            style={{ height: '100%' }}
            cover={
              <div style={{ padding: '24px', textAlign: 'center', background: '#fff7e6' }}>
                <PlayCircleOutlined style={{ fontSize: '48px', color: '#fa8c16' }} />
              </div>
            }
          >
            <Card.Meta
              title="动态加载"
              description="自动监听配置文件变化，支持热更新，无需重启服务即可应用新的 Mock 配置。"
            />
          </Card>
        </Col>
      </Row>

      <div style={{ textAlign: 'center', marginTop: '48px' }}>
        <Space size="large">
          <Button type="primary" size="large" icon={<SettingOutlined />} onClick={() => {
            window.location.href = `${basePath}/apis`
          }}>
            进入 Mock 管理
          </Button>
          <Button size="large" icon={<HistoryOutlined />} onClick={() => {
            window.location.href = `${basePath}/docs`
          }}>
            查看文档
          </Button>
        </Space>
      </div>

      <div style={{ marginTop: '48px', padding: '24px', background: '#fafafa', borderRadius: '8px' }}>
        <Title level={3}>快速开始</Title>
        <Paragraph>
          <strong>1. 配置 Vite 插件</strong>
        </Paragraph>
        <pre style={{ background: '#f5f5f5', padding: '16px', borderRadius: '4px', overflow: 'auto' }}>
{`// vite.config.ts
import mockSystem from './vite-plugin-mockSystem';

export default defineConfig({
  plugins: [
    mockSystem({
      configPath: './mock.yml',
      basePath: '/mock',
      watch: true
    })
  ]
});`}
        </pre>
        
        <Paragraph>
          <strong>2. 创建 mock.yml 配置文件</strong>
        </Paragraph>
        <pre style={{ background: '#f5f5f5', padding: '16px', borderRadius: '4px', overflow: 'auto' }}>
{`enable: true
basePath: /mock

modules:
  demo:
    enable: true
    description: "Demo模块"
    apis:
      "GET /demo/list":
        enable: true
        description: "获取列表"
        delay: 200
        response:
          code: 100
          msg: "success"
          "data|5-10":
            - "id|+1": 1
              "title": "@ctitle(5,10)"`}
        </pre>
        
        <Paragraph>
          <strong>3. 启动开发服务器</strong>
        </Paragraph>
        <pre style={{ background: '#f5f5f5', padding: '16px', borderRadius: '4px' }}>
{`npm run dev`}
        </pre>
        
        <Paragraph>
          现在你可以访问 <code>/mock/demo/list</code> 获取模拟数据，或者访问 <code>/mock</code> 进入管理界面。
        </Paragraph>
      </div>
    </div>
  );
}
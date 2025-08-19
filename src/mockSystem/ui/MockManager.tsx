import React, { useState, useEffect } from 'react';
import { Card, Table, Switch, Tag, Button, Space, Input, Modal, Form, Select, message, Tabs, Typography, Statistic, Row, Col } from 'antd';
import { SearchOutlined, PlayCircleOutlined, HistoryOutlined, SettingOutlined, ReloadOutlined, DeleteOutlined } from '@ant-design/icons';
import type { MockConfig, MockLog } from '../types';
import type { TabsProps } from 'antd';

const { Search } = Input;
const { Title, Text } = Typography;
const { TextArea } = Input;

interface MockManagerProps {
  basePath?: string;
}

export const MockManager: React.FC<MockManagerProps> = ({ basePath = '/mock' }) => {
  const [config, setConfig] = useState<MockConfig | null>(null);
  const [logs, setLogs] = useState<MockLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [testModalVisible, setTestModalVisible] = useState(false);
  const [selectedApi, setSelectedApi] = useState<any>(null);
  const [testForm] = Form.useForm();
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  // 加载配置
  const loadConfig = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${basePath}/config`);
      const data = await response.json();
      setConfig(data);
    } catch (error) {
      message.error('加载配置失败');
      console.error('Load config error:', error);
    } finally {
      setLoading(false);
    }
  };

  // 加载日志
  const loadLogs = async () => {
    try {
      const response = await fetch(`${basePath}/logs`);
      const data = await response.json();
      setLogs(data.logs || []);
    } catch (error) {
      console.error('Load logs error:', error);
    }
  };

  // 清空日志
  const clearLogs = async () => {
    try {
      await fetch(`${basePath}/logs`, { method: 'DELETE' });
      setLogs([]);
      message.success('日志已清空');
    } catch (error) {
      message.error('清空日志失败');
    }
  };

  // 测试接口
  const testApi = async (values: any) => {
    setTestLoading(true);
    try {
      const params = values.params ? JSON.parse(values.params) : {};
      const method = selectedApi.method;
      let url = selectedApi.fullPath;
      const requestOptions: RequestInit = {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
      };

      // 根据 HTTP 方法处理参数
      if (['POST', 'PUT', 'PATCH'].includes(method)) {
        // POST/PUT/PATCH 请求将参数放在请求体中
        requestOptions.body = JSON.stringify(params);
      } else if (['GET', 'DELETE'].includes(method) && Object.keys(params).length > 0) {
        // GET/DELETE 请求将参数作为查询参数
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          searchParams.append(key, String(value));
        });
        url += `?${searchParams.toString()}`;
      }

      const response = await fetch(url, requestOptions);
      const result = await response.json();
      setTestResult(result);
      message.success('测试完成');
      // 重新加载日志
      loadLogs();
    } catch (error) {
      message.error('测试失败');
      console.error('Test API error:', error);
    } finally {
      setTestLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
    loadLogs();
    
    // 定时刷新日志
    const interval = setInterval(loadLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  // 获取所有API列表
  const getAllApis = () => {
    if (!config) return [];
    
    const apis: any[] = [];
    Object.entries(config.modules).forEach(([moduleName, module]) => {
      Object.entries(module.apis).forEach(([apiKey, api]) => {
        const [method, path] = apiKey.split(' ');
        // 优先使用 vite 配置中的 base 路径，其次使用配置中的路径，最后使用默认路径
        const apiBasePath = (config as any).base || (config as any).apiBasePath || '/mock';
        apis.push({
          key: `${moduleName}-${apiKey}`,
          module: moduleName,
          method,
          path,
          fullPath: `${apiBasePath}${path}`,
          description: api.description,
          enable: api.enable,
          delay: api.delay,
          moduleEnable: module.enable,
          ...api
        });
      });
    });
    
    return apis.filter(api => 
      api.description.toLowerCase().includes(searchText.toLowerCase()) ||
      api.path.toLowerCase().includes(searchText.toLowerCase()) ||
      api.module.toLowerCase().includes(searchText.toLowerCase())
    );
  };

  // API列表表格列定义
  const apiColumns = [
    {
      title: '模块',
      dataIndex: 'module',
      key: 'module',
      width: 120,
      render: (text: string) => <Tag color="blue">{text}</Tag>
    },
    {
      title: '方法',
      dataIndex: 'method',
      key: 'method',
      width: 80,
      render: (text: string) => {
        const colors: Record<string, string> = {
          GET: 'green',
          POST: 'orange',
          PUT: 'blue',
          DELETE: 'red',
          PATCH: 'purple'
        };
        return <Tag color={colors[text] || 'default'}>{text}</Tag>;
      }
    },
    {
      title: '路径',
      dataIndex: 'path',
      key: 'path',
      render: (text: string, record: any) => (
        <Text code>{record.fullPath}</Text>
      )
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '延迟(ms)',
      dataIndex: 'delay',
      key: 'delay',
      width: 100,
      render: (text: number) => text || 0
    },
    {
      title: '状态',
      key: 'status',
      width: 100,
      render: (_: any, record: any) => {
        const isActive = record.enable && record.moduleEnable && config?.enable;
        return (
          <Tag color={isActive ? 'success' : 'default'}>
            {isActive ? '启用' : '禁用'}
          </Tag>
        );
      }
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: any) => (
        <Space>
          <Button 
            type="link" 
            icon={<PlayCircleOutlined />}
            onClick={() => {
              setSelectedApi(record);
              setTestModalVisible(true);
              setTestResult(null);
              testForm.resetFields();
            }}
          >
            测试
          </Button>
        </Space>
      )
    }
  ];

  // 日志表格列定义
  const logColumns = [
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 180,
      render: (text: string) => new Date(text).toLocaleString()
    },
    {
      title: '方法',
      dataIndex: 'method',
      key: 'method',
      width: 80,
      render: (text: string) => {
        const colors: Record<string, string> = {
          GET: 'green',
          POST: 'orange',
          PUT: 'blue',
          DELETE: 'red'
        };
        return <Tag color={colors[text] || 'default'}>{text}</Tag>;
      }
    },
    {
      title: '路径',
      dataIndex: 'path',
      key: 'path',
      render: (text: string) => <Text code>{text}</Text>
    },
    {
      title: '耗时(ms)',
      dataIndex: 'duration',
      key: 'duration',
      width: 100
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (text: string) => (
        <Tag color={text === 'success' ? 'success' : 'error'}>
          {text === 'success' ? '成功' : '失败'}
        </Tag>
      )
    }
  ];

  const apis = getAllApis();
  const enabledApis = apis.filter(api => api.enable && api.moduleEnable && config?.enable);
  const totalRequests = logs.length;
  const successRequests = logs.filter(log => log.status === 'success').length;
  const avgResponseTime = logs.length > 0 ? Math.round(logs.reduce((sum, log) => sum + log.duration, 0) / logs.length) : 0;

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>Mock System 管理面板</Title>
      
      {/* 统计信息 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic title="总接口数" value={apis.length} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="启用接口" value={enabledApis.length} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="总请求数" value={totalRequests} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="平均响应时间" value={avgResponseTime} suffix="ms" />
          </Card>
        </Col>
      </Row>

      <Tabs 
        defaultActiveKey="apis"
        items={[
          {
            key: 'apis',
            label: '接口管理',
            icon: <SettingOutlined />,
            children: (
              <Card>
                <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                  <Search
                    placeholder="搜索接口..."
                    allowClear
                    style={{ width: 300 }}
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                  <Button icon={<ReloadOutlined />} onClick={loadConfig}>
                    刷新配置
                  </Button>
                </div>
                <Table
                  columns={apiColumns}
                  dataSource={apis}
                  loading={loading}
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total) => `共 ${total} 个接口`
                  }}
                />
              </Card>
            )
          },
          {
            key: 'logs',
            label: '请求日志',
            icon: <HistoryOutlined />,
            children: (
              <Card>
                <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                  <Text>实时显示接口调用日志</Text>
                  <Space>
                    <Button icon={<ReloadOutlined />} onClick={loadLogs}>
                      刷新日志
                    </Button>
                    <Button icon={<DeleteOutlined />} onClick={clearLogs}>
                      清空日志
                    </Button>
                  </Space>
                </div>
                <Table
                  columns={logColumns}
                  dataSource={logs}
                  pagination={{
                    pageSize: 20,
                    showSizeChanger: true,
                    showTotal: (total) => `共 ${total} 条日志`
                  }}
                  expandable={{
                    expandedRowRender: (record) => (
                      <div>
                        <p><strong>请求参数:</strong></p>
                        <pre style={{ background: '#f5f5f5', padding: 8, borderRadius: 4 }}>
                          {JSON.stringify(record.request, null, 2)}
                        </pre>
                        <p><strong>响应数据:</strong></p>
                        <pre style={{ background: '#f5f5f5', padding: 8, borderRadius: 4 }}>
                          {JSON.stringify(record.response, null, 2)}
                        </pre>
                      </div>
                    )
                  }}
                />
              </Card>
            )
          }
        ]}
      />

      {/* 测试接口弹窗 */}
      <Modal
        title={`测试接口: ${selectedApi?.method} ${selectedApi?.path}`}
        open={testModalVisible}
        onCancel={() => setTestModalVisible(false)}
        width={800}
        footer={null}
      >
        <Form form={testForm} onFinish={testApi} layout="vertical">
          <Form.Item label="接口信息">
            <div>
              <p><strong>模块:</strong> {selectedApi?.module}</p>
              <p><strong>描述:</strong> {selectedApi?.description}</p>
              <p><strong>延迟:</strong> {selectedApi?.delay || 0}ms</p>
            </div>
          </Form.Item>
          
          <Form.Item 
            name="params" 
            label="请求参数 (JSON格式)"
            rules={[
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve();
                  try {
                    JSON.parse(value);
                    return Promise.resolve();
                  } catch {
                    return Promise.reject(new Error('请输入有效的JSON格式'));
                  }
                }
              }
            ]}
          >
            <TextArea rows={4} placeholder='{"key": "value"}' />
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={testLoading}>
                发送测试请求
              </Button>
              <Button onClick={() => setTestModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
        
        {testResult && (
          <div style={{ marginTop: 16 }}>
            <Title level={4}>响应结果:</Title>
            <pre style={{ 
              background: '#f5f5f5', 
              padding: 16, 
              borderRadius: 4, 
              maxHeight: 300, 
              overflow: 'auto' 
            }}>
              {JSON.stringify(testResult, null, 2)}
            </pre>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MockManager;
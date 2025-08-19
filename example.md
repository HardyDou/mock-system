# Mock System 使用示例

本文档提供了在实际项目中使用 `vite-plugin-mock-system` 的详细示例。

## 📁 项目结构示例

```
my-project/
├── src/
│   ├── api/
│   │   └── user.ts          # API 调用函数
│   ├── components/
│   └── main.ts
├── mock.yml                 # Mock 配置文件
├── vite.config.ts          # Vite 配置
└── package.json
```

## 🔧 完整配置示例

### 1. 安装插件

```bash
npm install vite-plugin-mock-system --save-dev
```

### 2. Vite 配置 (vite.config.ts)

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue' // 或 react
import mockSystem from 'vite-plugin-mock-system'

export default defineConfig({
  plugins: [
    vue(), // 或 react()
    mockSystem({
      configPath: './mock.yml',
      basePath: '/api/mock',
      watch: true,
      enable: process.env.NODE_ENV === 'development'
    })
  ],
  server: {
    port: 3000
  }
})
```

### 3. Mock 配置文件 (mock.yml)

```yaml
# Mock System 配置
enable: true
basePath: /api/mock

modules:
  # 用户模块
  user:
    enable: true
    description: "用户管理相关接口"
    apis:
      "GET /user/profile":
        enable: true
        description: "获取当前用户信息"
        delay: 300
        response:
          code: 200
          message: "success"
          data:
            "id": "@integer(1,1000)"
            "username": "@word(5,10)"
            "nickname": "@cname"
            "email": "@email"
            "avatar": "@image('200x200', '#50B347', '#FFF', 'Avatar')"
            "phone": "@phone"
            "createTime": "@datetime"
            "lastLoginTime": "@datetime"
            "status|1": ["active", "inactive", "pending"]
            "role|1": ["admin", "user", "guest"]
            "permissions|3-5": ["@word"]
      
      "GET /user/list":
        enable: true
        description: "获取用户列表"
        delay: 500
        response:
          code: 200
          message: "success"
          "data|10-20":
            - "id|+1": 1
              "username": "@word(5,10)"
              "nickname": "@cname"
              "email": "@email"
              "avatar": "@image('100x100')"
              "status|1": ["active", "inactive"]
              "createTime": "@datetime"
          pagination:
            "total": "@integer(100,500)"
            "current": 1
            "pageSize": 20
            "totalPages": "@integer(5,25)"
      
      "POST /user/login":
        enable: true
        description: "用户登录"
        delay: 800
        response:
          code: 200
          message: "登录成功"
          data:
            "token": "@guid"
            "refreshToken": "@guid"
            "expiresIn": 7200
            user:
              "id": "@integer(1,1000)"
              "username": "@word(5,10)"
              "nickname": "@cname"
              "role": "admin"
      
      "PUT /user/profile":
        enable: true
        description: "更新用户信息"
        delay: 400
        response:
          code: 200
          message: "更新成功"
          data:
            "updateTime": "@now"
  
  # 商品模块
  product:
    enable: true
    description: "商品管理相关接口"
    apis:
      "GET /product/list":
        enable: true
        description: "获取商品列表"
        delay: 600
        response:
          code: 200
          message: "success"
          "data|15-30":
            - "id|+1": 1
              "name": "@ctitle(3,8)"
              "description": "@cparagraph(1,3)"
              "price": "@float(10,1000,2,2)"
              "originalPrice": "@float(1000,2000,2,2)"
              "stock": "@integer(0,100)"
              "category|1": ["电子产品", "服装", "食品", "图书", "家居"]
              "images|2-5": ["@image('300x300')"]
              "status|1": ["on_sale", "off_sale", "out_of_stock"]
              "createTime": "@datetime"
              "updateTime": "@datetime"
          pagination:
            "total": "@integer(100,1000)"
            "current": 1
            "pageSize": 20
      
      "GET /product/detail":
        enable: true
        description: "获取商品详情"
        delay: 300
        response:
          code: 200
          message: "success"
          data:
            "id": "@integer(1,1000)"
            "name": "@ctitle(5,15)"
            "description": "@cparagraph(3,8)"
            "price": "@float(50,2000,2,2)"
            "originalPrice": "@float(2000,5000,2,2)"
            "stock": "@integer(10,200)"
            "category": "@ctitle(2,4)"
            "brand": "@ctitle(2,6)"
            "images|5-10": ["@image('800x600')"]
            "specifications":
              "weight": "@float(0.1,10,1,2)kg"
              "dimensions": "@integer(10,100)x@integer(10,100)x@integer(5,50)cm"
              "color|1": ["红色", "蓝色", "绿色", "黑色", "白色"]
            "reviews|10-50":
              - "id|+1": 1
                "user": "@cname"
                "rating": "@integer(1,5)"
                "comment": "@cparagraph(1,2)"
                "createTime": "@datetime"
            "status": "on_sale"
            "createTime": "@datetime"
            "updateTime": "@datetime"
  
  # 订单模块
  order:
    enable: true
    description: "订单管理相关接口"
    apis:
      "GET /order/list":
        enable: true
        description: "获取订单列表"
        delay: 400
        response:
          code: 200
          message: "success"
          "data|8-15":
            - "id": "@integer(100000,999999)"
              "orderNo": "ORD@datetime('yyyyMMddHHmmss')@integer(1000,9999)"
              "userId": "@integer(1,1000)"
              "userName": "@cname"
              "totalAmount": "@float(50,2000,2,2)"
              "status|1": ["pending", "paid", "shipped", "delivered", "cancelled"]
              "items|1-5":
                - "productId": "@integer(1,100)"
                  "productName": "@ctitle(3,8)"
                  "price": "@float(10,500,2,2)"
                  "quantity": "@integer(1,5)"
                  "image": "@image('100x100')"
              "shippingAddress":
                "name": "@cname"
                "phone": "@phone"
                "address": "@county(true)"
              "createTime": "@datetime"
              "updateTime": "@datetime"
          pagination:
            "total": "@integer(50,200)"
            "current": 1
            "pageSize": 10
```

### 4. API 调用函数 (src/api/user.ts)

```typescript
// API 基础配置
const API_BASE_URL = process.env.NODE_ENV === 'development' 
  ? '/api/mock'  // 开发环境使用 Mock API
  : '/api'       // 生产环境使用真实 API

// 用户相关 API
export const userApi = {
  // 获取用户信息
  getProfile: async () => {
    const response = await fetch(`${API_BASE_URL}/user/profile`)
    return response.json()
  },
  
  // 获取用户列表
  getUserList: async (params?: { page?: number; pageSize?: number }) => {
    const query = new URLSearchParams(params as any).toString()
    const response = await fetch(`${API_BASE_URL}/user/list?${query}`)
    return response.json()
  },
  
  // 用户登录
  login: async (data: { username: string; password: string }) => {
    const response = await fetch(`${API_BASE_URL}/user/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    return response.json()
  },
  
  // 更新用户信息
  updateProfile: async (data: any) => {
    const response = await fetch(`${API_BASE_URL}/user/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    return response.json()
  }
}

// 商品相关 API
export const productApi = {
  // 获取商品列表
  getList: async (params?: { page?: number; pageSize?: number; category?: string }) => {
    const query = new URLSearchParams(params as any).toString()
    const response = await fetch(`${API_BASE_URL}/product/list?${query}`)
    return response.json()
  },
  
  // 获取商品详情
  getDetail: async (id: number) => {
    const response = await fetch(`${API_BASE_URL}/product/detail?id=${id}`)
    return response.json()
  }
}

// 订单相关 API
export const orderApi = {
  // 获取订单列表
  getList: async (params?: { page?: number; pageSize?: number; status?: string }) => {
    const query = new URLSearchParams(params as any).toString()
    const response = await fetch(`${API_BASE_URL}/order/list?${query}`)
    return response.json()
  }
}
```

### 5. 在组件中使用 (Vue 示例)

```vue
<template>
  <div>
    <h1>用户列表</h1>
    <div v-if="loading">加载中...</div>
    <div v-else>
      <div v-for="user in users" :key="user.id" class="user-card">
        <img :src="user.avatar" :alt="user.nickname" />
        <h3>{{ user.nickname }}</h3>
        <p>{{ user.email }}</p>
        <span :class="`status-${user.status}`">{{ user.status }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { userApi } from '@/api/user'

const users = ref([])
const loading = ref(false)

const fetchUsers = async () => {
  loading.value = true
  try {
    const result = await userApi.getUserList({ page: 1, pageSize: 20 })
    if (result.code === 200) {
      users.value = result.data
    }
  } catch (error) {
    console.error('获取用户列表失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchUsers()
})
</script>

<style scoped>
.user-card {
  border: 1px solid #ddd;
  padding: 16px;
  margin: 8px;
  border-radius: 8px;
}

.status-active {
  color: green;
}

.status-inactive {
  color: red;
}
</style>
```

### 6. React 组件示例

```tsx
import React, { useState, useEffect } from 'react'
import { userApi } from '../api/user'

interface User {
  id: number
  nickname: string
  email: string
  avatar: string
  status: string
}

const UserList: React.FC = () => {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const result = await userApi.getUserList({ page: 1, pageSize: 20 })
      if (result.code === 200) {
        setUsers(result.data)
      }
    } catch (error) {
      console.error('获取用户列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  if (loading) {
    return <div>加载中...</div>
  }

  return (
    <div>
      <h1>用户列表</h1>
      {users.map(user => (
        <div key={user.id} className="user-card">
          <img src={user.avatar} alt={user.nickname} />
          <h3>{user.nickname}</h3>
          <p>{user.email}</p>
          <span className={`status-${user.status}`}>{user.status}</span>
        </div>
      ))}
    </div>
  )
}

export default UserList
```

## 🎯 开发流程

1. **启动开发服务器**
   ```bash
   npm run dev
   ```

2. **访问 Mock 管理界面**
   - 打开浏览器访问 `http://localhost:3000/api/mock`
   - 查看所有可用的 Mock API
   - 在线测试接口响应

3. **调试和测试**
   - 在浏览器中访问 `http://localhost:3000/api/mock/user/profile`
   - 查看生成的 Mock 数据
   - 根据需要调整 `mock.yml` 配置

4. **查看请求日志**
   - 在 Mock 管理界面的日志页面查看所有请求记录
   - 监控接口调用情况和性能

## 💡 最佳实践

### 1. 环境区分

```typescript
// vite.config.ts
export default defineConfig({
  plugins: [
    mockSystem({
      enable: process.env.NODE_ENV === 'development',
      configPath: process.env.VITE_MOCK_CONFIG || './mock.yml'
    })
  ]
})
```

### 2. 数据一致性

```yaml
# 保持数据结构一致
response:
  code: 200          # 统一状态码
  message: "success" # 统一消息字段
  data: {}           # 统一数据字段
```

### 3. 合理的延迟设置

```yaml
# 模拟真实网络环境
delay: 200   # 快速接口
delay: 500   # 普通接口
delay: 1000  # 慢速接口
```

### 4. 模块化管理

```yaml
modules:
  user:    # 用户模块
  product: # 商品模块
  order:   # 订单模块
  system:  # 系统模块
```

这样的配置让你可以轻松地在开发环境中使用 Mock 数据，而在生产环境中切换到真实 API，大大提高了开发效率！
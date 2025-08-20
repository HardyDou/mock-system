import typescript from '@rollup/plugin-typescript';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import terser from '@rollup/plugin-terser';
import json from '@rollup/plugin-json';
import dts from 'rollup-plugin-dts';

const isProduction = process.env.NODE_ENV === 'production';

// Node.js 内置模块列表
const nodeBuiltins = [
  'fs', 'path', 'events', 'util', 'stream', 'os', 'crypto', 'http', 'https', 
  'url', 'querystring', 'zlib', 'buffer', 'child_process', 'cluster', 'dgram',
  'dns', 'domain', 'net', 'readline', 'repl', 'tls', 'tty', 'vm', 'worker_threads'
];

// 外部依赖列表
const externalDeps = [
  'vite', 'express', 'cors', 'mockjs', 'js-yaml', 'chokidar', 'fsevents',
  ...nodeBuiltins
];

// 主要构建配置
const buildConfigs = [
  // ESM build
  {
    input: 'vite-plugin-mockSystem.ts',
    output: {
      file: 'dist/esm/vite-plugin-mockSystem.js',
      format: 'esm',
      sourcemap: true
    },
    plugins: [
      nodeResolve({
        preferBuiltins: true
      }),
      commonjs(),
      json(),
      typescript({
        tsconfig: './tsconfig.plugin.esm.json',
        sourceMap: true
      }),
      ...(isProduction ? [terser()] : [])
    ],
    external: externalDeps
  },
  // CJS build
  {
    input: 'vite-plugin-mockSystem.ts',
    output: {
      file: 'dist/vite-plugin-mockSystem.js',
      format: 'cjs',
      sourcemap: true,
      exports: 'auto'
    },
    plugins: [
      nodeResolve({
        preferBuiltins: true
      }),
      commonjs(),
      json(),
      typescript({
        tsconfig: './tsconfig.plugin.json',
        sourceMap: true,
        module: 'esnext'
      }),
      ...(isProduction ? [terser()] : [])
    ],
    external: externalDeps
  }
  // 注意：移除了 UMD 构建，因为 Vite 插件主要在 Node.js 环境中使用
  // 如果需要浏览器兼容性，可以考虑单独的构建配置
];

// 类型声明文件构建
const dtsConfig = {
  input: 'vite-plugin-mockSystem.ts',
  output: {
    file: 'dist/vite-plugin-mockSystem.d.ts',
    format: 'esm'
  },
  plugins: [
    dts({
      tsconfig: './tsconfig.plugin.json'
    })
  ]
};

export default [...buildConfigs, dtsConfig];
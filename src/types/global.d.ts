import type { ElectronAPI } from '../../electron/preload';

/**
 * 扩展 Window 接口，添加 api 属性
 * 这是通过 Electron preload 脚本暴露的安全 API
 */
declare global {
  interface Window {
    api: ElectronAPI;
  }
}

export {};

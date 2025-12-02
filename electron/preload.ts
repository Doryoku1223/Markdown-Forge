import { contextBridge, ipcRenderer } from 'electron';
import type { AppSettings, FileOperationResult, SaveFileParams } from './types';

/**
 * 暴露给渲染进程的 API 接口定义
 */
export interface ElectronAPI {
  /**
   * 打开 Markdown 文件
   * @returns 文件操作结果，包含文件路径和内容
   */
  openMdFile: () => Promise<FileOperationResult>;

  /**
   * 通过路径打开 Markdown 文件
   * @param filePath 文件路径
   * @returns 文件操作结果
   */
  openMdFileByPath: (filePath: string) => Promise<FileOperationResult>;

  /**
   * 保存 Markdown 文件
   * @param params 保存参数，包含文件路径（可选）和内容
   * @returns 文件操作结果
   */
  saveMdFile: (params: SaveFileParams) => Promise<FileOperationResult>;

  /**
   * 获取应用设置
   * @returns 应用设置
   */
  getSettings: () => Promise<AppSettings>;

  /**
   * 更新应用设置
   * @param partialSettings 要更新的设置字段
   * @returns 更新后的完整设置
   */
  setSettings: (partialSettings: Partial<AppSettings>) => Promise<AppSettings>;

  /**
   * 设置窗口标题
   * @param title 新标题
   */
  setWindowTitle: (title: string) => void;

  /**
   * 设置未保存更改状态
   * @param value 是否有未保存更改
   */
  setUnsavedChanges: (value: boolean) => void;

  /**
   * 监听关闭前保存请求
   * @param callback 回调函数
   * @returns 取消监听的函数
   */
  onRequestSaveBeforeClose: (callback: () => void) => () => void;

  /**
   * 通知保存完成，可以关闭窗口
   */
  saveCompleteClose: () => void;

  /**
   * 切换全屏
   */
  toggleFullscreen: () => void;

  /**
   * 监听菜单打开文件事件
   */
  onMenuOpenFile: (callback: () => void) => () => void;

  /**
   * 监听菜单保存文件事件
   */
  onMenuSaveFile: (callback: () => void) => () => void;

  /**
   * 监听菜单另存为事件
   */
  onMenuSaveAs: (callback: () => void) => () => void;

  /**
   * 监听打开最近文件事件
   */
  onOpenRecentFile: (callback: (filePath: string) => void) => () => void;

  /**
   * 监听切换沉浸模式事件
   */
  onToggleZenMode: (callback: () => void) => () => void;

  /**
   * 监听切换大纲事件
   */
  onToggleOutline: (callback: () => void) => () => void;

  /**
   * 监听切换主题事件
   */
  onToggleTheme: (callback: () => void) => () => void;

  /**
   * 刷新最近文件菜单
   */
  refreshRecentMenu: () => void;
}

/**
 * 通过 contextBridge 安全地暴露 API 到渲染进程
 * 遵循 Electron 安全最佳实践：
 * - 禁用 nodeIntegration
 * - 启用 contextIsolation
 * - 仅暴露有限的、经过验证的 API
 */
contextBridge.exposeInMainWorld('api', {
  openMdFile: (): Promise<FileOperationResult> => {
    return ipcRenderer.invoke('open-md-file');
  },

  openMdFileByPath: (filePath: string): Promise<FileOperationResult> => {
    return ipcRenderer.invoke('open-md-file-by-path', filePath);
  },

  saveMdFile: (params: SaveFileParams): Promise<FileOperationResult> => {
    return ipcRenderer.invoke('save-md-file', params);
  },

  getSettings: (): Promise<AppSettings> => {
    return ipcRenderer.invoke('get-settings');
  },

  setSettings: (partialSettings: Partial<AppSettings>): Promise<AppSettings> => {
    return ipcRenderer.invoke('set-settings', partialSettings);
  },

  setWindowTitle: (title: string): void => {
    ipcRenderer.send('set-window-title', title);
  },

  setUnsavedChanges: (value: boolean): void => {
    ipcRenderer.send('set-unsaved-changes', value);
  },

  onRequestSaveBeforeClose: (callback: () => void): (() => void) => {
    const handler = () => callback();
    ipcRenderer.on('request-save-before-close', handler);
    return () => {
      ipcRenderer.removeListener('request-save-before-close', handler);
    };
  },

  saveCompleteClose: (): void => {
    ipcRenderer.send('save-complete-close');
  },

  toggleFullscreen: (): void => {
    ipcRenderer.send('toggle-fullscreen');
  },

  onMenuOpenFile: (callback: () => void): (() => void) => {
    const handler = () => callback();
    ipcRenderer.on('menu-open-file', handler);
    return () => {
      ipcRenderer.removeListener('menu-open-file', handler);
    };
  },

  onMenuSaveFile: (callback: () => void): (() => void) => {
    const handler = () => callback();
    ipcRenderer.on('menu-save-file', handler);
    return () => {
      ipcRenderer.removeListener('menu-save-file', handler);
    };
  },

  onMenuSaveAs: (callback: () => void): (() => void) => {
    const handler = () => callback();
    ipcRenderer.on('menu-save-as', handler);
    return () => {
      ipcRenderer.removeListener('menu-save-as', handler);
    };
  },

  onOpenRecentFile: (callback: (filePath: string) => void): (() => void) => {
    const handler = (_event: Electron.IpcRendererEvent, filePath: string) => callback(filePath);
    ipcRenderer.on('open-recent-file', handler);
    return () => {
      ipcRenderer.removeListener('open-recent-file', handler);
    };
  },

  onToggleZenMode: (callback: () => void): (() => void) => {
    const handler = () => callback();
    ipcRenderer.on('toggle-zen-mode', handler);
    return () => {
      ipcRenderer.removeListener('toggle-zen-mode', handler);
    };
  },

  onToggleOutline: (callback: () => void): (() => void) => {
    const handler = () => callback();
    ipcRenderer.on('toggle-outline', handler);
    return () => {
      ipcRenderer.removeListener('toggle-outline', handler);
    };
  },

  onToggleTheme: (callback: () => void): (() => void) => {
    const handler = () => callback();
    ipcRenderer.on('toggle-theme', handler);
    return () => {
      ipcRenderer.removeListener('toggle-theme', handler);
    };
  },

  refreshRecentMenu: (): void => {
    ipcRenderer.send('refresh-recent-menu');
  },
} as ElectronAPI);

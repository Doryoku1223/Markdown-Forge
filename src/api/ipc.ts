/**
 * IPC 通信封装模块
 * 统一管理所有与 Electron 主进程的通信
 * 避免在各个组件中直接调用 window.api
 */

import type { AppSettings, FileOperationResult, SaveFileParams } from '../types';

/**
 * 检查是否在 Electron 环境中运行
 */
export function isElectronEnvironment(): boolean {
  return typeof window !== 'undefined' && typeof window.api !== 'undefined';
}

/**
 * 打开 Markdown 文件
 * @returns 文件操作结果
 */
export async function openMdFile(): Promise<FileOperationResult> {
  if (!isElectronEnvironment()) {
    console.warn('Not in Electron environment, openMdFile is not available');
    return { success: false, error: '非 Electron 环境' };
  }
  return window.api.openMdFile();
}

/**
 * 通过路径打开 Markdown 文件
 * @param filePath 文件路径
 * @returns 文件操作结果
 */
export async function openMdFileByPath(filePath: string): Promise<FileOperationResult> {
  if (!isElectronEnvironment()) {
    console.warn('Not in Electron environment, openMdFileByPath is not available');
    return { success: false, error: '非 Electron 环境' };
  }
  return window.api.openMdFileByPath(filePath);
}

/**
 * 保存 Markdown 文件
 * @param params 保存参数
 * @returns 文件操作结果
 */
export async function saveMdFile(params: SaveFileParams): Promise<FileOperationResult> {
  if (!isElectronEnvironment()) {
    console.warn('Not in Electron environment, saveMdFile is not available');
    return { success: false, error: '非 Electron 环境' };
  }
  return window.api.saveMdFile(params);
}

/**
 * 获取应用设置
 * @returns 应用设置
 */
export async function getSettings(): Promise<AppSettings> {
  if (!isElectronEnvironment()) {
    console.warn('Not in Electron environment, returning default settings');
    return {
      plantUmlServer: 'https://www.plantuml.com/plantuml',
      theme: 'light',
    };
  }
  return window.api.getSettings();
}

/**
 * 更新应用设置
 * @param partialSettings 要更新的设置字段
 * @returns 更新后的完整设置
 */
export async function setSettings(partialSettings: Partial<AppSettings>): Promise<AppSettings> {
  if (!isElectronEnvironment()) {
    console.warn('Not in Electron environment, setSettings is not available');
    return {
      plantUmlServer: 'https://www.plantuml.com/plantuml',
      theme: 'light',
      ...partialSettings,
    };
  }
  return window.api.setSettings(partialSettings);
}

/**
 * 设置窗口标题
 * @param title 窗口标题
 */
export function setWindowTitle(title: string): void {
  if (!isElectronEnvironment()) {
    document.title = title;
    return;
  }
  window.api.setWindowTitle(title);
}

/**
 * 设置未保存更改状态
 * @param value 是否有未保存更改
 */
export function setUnsavedChanges(value: boolean): void {
  if (!isElectronEnvironment()) {
    return;
  }
  window.api.setUnsavedChanges(value);
}

/**
 * 监听关闭前保存请求
 * @param callback 回调函数
 * @returns 取消监听的函数
 */
export function onRequestSaveBeforeClose(callback: () => void): () => void {
  if (!isElectronEnvironment()) {
    return () => {};
  }
  return window.api.onRequestSaveBeforeClose(callback);
}

/**
 * 通知保存完成，可以关闭窗口
 */
export function saveCompleteClose(): void {
  if (!isElectronEnvironment()) {
    return;
  }
  window.api.saveCompleteClose();
}

/**
 * 切换全屏
 */
export function toggleFullscreen(): void {
  if (!isElectronEnvironment()) {
    return;
  }
  window.api.toggleFullscreen();
}

/**
 * 监听菜单打开文件事件
 */
export function onMenuOpenFile(callback: () => void): () => void {
  if (!isElectronEnvironment()) {
    return () => {};
  }
  return window.api.onMenuOpenFile(callback);
}

/**
 * 监听菜单保存文件事件
 */
export function onMenuSaveFile(callback: () => void): () => void {
  if (!isElectronEnvironment()) {
    return () => {};
  }
  return window.api.onMenuSaveFile(callback);
}

/**
 * 监听菜单另存为事件
 */
export function onMenuSaveAs(callback: () => void): () => void {
  if (!isElectronEnvironment()) {
    return () => {};
  }
  return window.api.onMenuSaveAs(callback);
}

/**
 * 监听打开最近文件事件
 */
export function onOpenRecentFile(callback: (filePath: string) => void): () => void {
  if (!isElectronEnvironment()) {
    return () => {};
  }
  return window.api.onOpenRecentFile(callback);
}

/**
 * 监听切换沉浸模式事件
 */
export function onToggleZenMode(callback: () => void): () => void {
  if (!isElectronEnvironment()) {
    return () => {};
  }
  return window.api.onToggleZenMode(callback);
}

/**
 * 监听切换大纲事件
 */
export function onToggleOutline(callback: () => void): () => void {
  if (!isElectronEnvironment()) {
    return () => {};
  }
  return window.api.onToggleOutline(callback);
}

/**
 * 监听切换主题事件
 */
export function onToggleTheme(callback: () => void): () => void {
  if (!isElectronEnvironment()) {
    return () => {};
  }
  return window.api.onToggleTheme(callback);
}

/**
 * 刷新最近文件菜单
 */
export function refreshRecentMenu(): void {
  if (!isElectronEnvironment()) {
    return;
  }
  window.api.refreshRecentMenu();
}

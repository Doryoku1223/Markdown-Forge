import Store from 'electron-store';
import { AppSettings, RecentFile } from './types';

/**
 * 默认设置
 */
const defaultSettings: AppSettings = {
  plantUmlServer: 'https://www.plantuml.com/plantuml',
  theme: 'light',
  recentFilePath: undefined,
  autoSaveEnabled: false,
  autoSaveInterval: 30000,
  // 新增默认值
  zenModeOnStartup: false,
  editorFontFamily: 'Cascadia Code',
  editorFontSize: 14,
  previewFontFamily: 'Segoe UI',
  themePreset: 'light-doc',
  outlinePanelVisible: true,
  recentFiles: [],
};

/**
 * 设置存储模式定义
 */
interface StoreSchema {
  settings: AppSettings;
}

/**
 * 创建 electron-store 实例
 */
const store = new Store<StoreSchema>({
  name: 'markdown-toolbox-settings',
  defaults: {
    settings: defaultSettings,
  },
});

/**
 * 获取当前设置
 * @returns 应用设置
 */
export function getSettings(): AppSettings {
  return store.get('settings', defaultSettings);
}

/**
 * 更新设置（部分更新）
 * @param partialSettings 要更新的设置字段
 * @returns 更新后的完整设置
 */
export function setSettings(partialSettings: Partial<AppSettings>): AppSettings {
  const currentSettings = getSettings();
  const newSettings: AppSettings = {
    ...currentSettings,
    ...partialSettings,
  };
  store.set('settings', newSettings);
  return newSettings;
}

/**
 * 重置设置为默认值
 * @returns 默认设置
 */
export function resetSettings(): AppSettings {
  store.set('settings', defaultSettings);
  return defaultSettings;
}

/**
 * 添加最近文件
 * @param filePath 文件路径
 */
export function addRecentFile(filePath: string): AppSettings {
  const settings = getSettings();
  const recentFiles: RecentFile[] = settings.recentFiles || [];
  
  // 移除已存在的相同路径
  const filtered = recentFiles.filter(f => f.path !== filePath);
  
  // 添加到开头
  filtered.unshift({
    path: filePath,
    timestamp: Date.now(),
  });
  
  // 只保留最近 10 个
  const trimmed = filtered.slice(0, 10);
  
  return setSettings({ recentFiles: trimmed });
}

/**
 * 清除最近文件列表
 */
export function clearRecentFiles(): AppSettings {
  return setSettings({ recentFiles: [] });
}

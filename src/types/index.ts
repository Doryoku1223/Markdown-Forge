/**
 * 编辑器字体选项
 */
export type EditorFontFamily = 'JetBrains Mono' | 'Fira Code' | 'Cascadia Code' | 'System';

/**
 * 编辑器字体大小选项
 */
export type EditorFontSize = 12 | 14 | 16 | 18;

/**
 * 预览区字体选项
 */
export type PreviewFontFamily = 'Segoe UI' | 'System';

/**
 * 主题预设选项
 */
export type ThemePreset = 'dark-ide' | 'light-doc';

/**
 * 最近文件记录
 */
export interface RecentFile {
  path: string;
  timestamp: number;
}

/**
 * 应用设置接口
 */
export interface AppSettings {
  plantUmlServer: string;
  theme: 'light' | 'dark';
  recentFilePath?: string;
  autoSaveEnabled?: boolean;
  autoSaveInterval?: number; // 毫秒
  
  // 沉浸模式
  zenModeOnStartup?: boolean;
  
  // 字体配置
  editorFontFamily?: EditorFontFamily;
  editorFontSize?: EditorFontSize;
  previewFontFamily?: PreviewFontFamily;
  
  // 主题预设
  themePreset?: ThemePreset;
  
  // 大纲面板
  outlinePanelVisible?: boolean;
  
  // 最近文件
  recentFiles?: RecentFile[];
}

/**
 * 文件操作结果接口
 */
export interface FileOperationResult {
  success: boolean;
  filePath?: string;
  content?: string;
  error?: string;
}

/**
 * 保存文件参数接口
 */
export interface SaveFileParams {
  filePath?: string;
  content: string;
}

/**
 * ElectronAPI 接口（与 preload.ts 中定义一致）
 */
export interface ElectronAPI {
  openMdFile: () => Promise<FileOperationResult>;
  openMdFileByPath: (filePath: string) => Promise<FileOperationResult>;
  saveMdFile: (params: SaveFileParams) => Promise<FileOperationResult>;
  getSettings: () => Promise<AppSettings>;
  setSettings: (partialSettings: Partial<AppSettings>) => Promise<AppSettings>;
  setWindowTitle: (title: string) => void;
  setUnsavedChanges: (value: boolean) => void;
  onRequestSaveBeforeClose: (callback: () => void) => () => void;
  saveCompleteClose: () => void;
  toggleFullscreen: () => void;
  onMenuOpenFile: (callback: () => void) => () => void;
  onMenuSaveFile: (callback: () => void) => () => void;
  onMenuSaveAs: (callback: () => void) => () => void;
  onOpenRecentFile: (callback: (filePath: string) => void) => () => void;
  onToggleZenMode: (callback: () => void) => () => void;
  onToggleOutline: (callback: () => void) => () => void;
  onToggleTheme: (callback: () => void) => () => void;
  refreshRecentMenu: () => void;
}

declare global {
  interface Window {
    api: ElectronAPI;
  }
}

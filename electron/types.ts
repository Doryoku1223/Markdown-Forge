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
  /** 文件路径 */
  path: string;
  /** 最后访问时间戳 */
  timestamp: number;
}

/**
 * 应用设置接口定义
 */
export interface AppSettings {
  /** PlantUML 服务器地址 */
  plantUmlServer: string;
  /** 当前主题 */
  theme: 'light' | 'dark';
  /** 最近打开的文件路径 */
  recentFilePath?: string;
  /** 是否启用自动保存 */
  autoSaveEnabled?: boolean;
  /** 自动保存间隔（毫秒） */
  autoSaveInterval?: number;
  
  // === 新增：沉浸模式 ===
  /** 默认启动时是否开启沉浸模式 */
  zenModeOnStartup?: boolean;
  
  // === 新增：字体配置 ===
  /** 编辑器字体 */
  editorFontFamily?: EditorFontFamily;
  /** 编辑器字体大小 */
  editorFontSize?: EditorFontSize;
  /** 预览区字体 */
  previewFontFamily?: PreviewFontFamily;
  
  // === 新增：主题预设 ===
  /** 主题预设 */
  themePreset?: ThemePreset;
  
  // === 新增：大纲面板 ===
  /** 大纲面板是否显示 */
  outlinePanelVisible?: boolean;
  
  // === 新增：最近文件 ===
  /** 最近打开的文件列表 */
  recentFiles?: RecentFile[];
}

/**
 * 文件操作结果接口
 */
export interface FileOperationResult {
  /** 是否成功 */
  success: boolean;
  /** 文件路径 */
  filePath?: string;
  /** 文件内容 */
  content?: string;
  /** 错误信息 */
  error?: string;
}

/**
 * 保存文件参数接口
 */
export interface SaveFileParams {
  /** 文件路径（可选，无则弹出另存为对话框） */
  filePath?: string;
  /** 文件内容 */
  content: string;
}

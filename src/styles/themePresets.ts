/**
 * 主题预设系统
 * 定义 Dark IDE 和 Light Doc 两种预设
 */

import type { ThemePreset } from '../types';

/**
 * 主题预设配置接口
 */
export interface ThemePresetConfig {
  /** 预设名称 */
  name: string;
  /** 基础主题 */
  baseTheme: 'light' | 'dark';
  /** 编辑器背景色 */
  editorBg: string;
  /** 编辑器前景色 */
  editorFg: string;
  /** 预览区背景色 */
  previewBg: string;
  /** 预览区前景色 */
  previewFg: string;
  /** 工具栏背景色 */
  toolbarBg: string;
  /** 边框颜色 */
  borderColor: string;
  /** 分隔线颜色 */
  dividerColor: string;
  /** 强调色 */
  accentColor: string;
  /** 行高亮背景 */
  lineHighlight: string;
}

/**
 * 主题预设配置
 */
export const themePresets: Record<ThemePreset, ThemePresetConfig> = {
  'dark-ide': {
    name: 'Dark IDE',
    baseTheme: 'dark',
    editorBg: '#1e1e1e',
    editorFg: '#d4d4d4',
    previewBg: '#252526',
    previewFg: '#cccccc',
    toolbarBg: '#323233',
    borderColor: '#3c3c3c',
    dividerColor: '#007acc',
    accentColor: '#0078d4',
    lineHighlight: '#2a2d2e',
  },
  'light-doc': {
    name: 'Light Doc',
    baseTheme: 'light',
    editorBg: '#fafafa',
    editorFg: '#333333',
    previewBg: '#ffffff',
    previewFg: '#24292e',
    toolbarBg: '#f5f5f5',
    borderColor: '#e1e4e8',
    dividerColor: '#0078d4',
    accentColor: '#0078d4',
    lineHighlight: '#f3f4f6',
  },
};

/**
 * 获取预设配置
 */
export function getPresetConfig(preset: ThemePreset): ThemePresetConfig {
  return themePresets[preset] || themePresets['light-doc'];
}

/**
 * 应用主题预设到 DOM
 */
export function applyThemePreset(preset: ThemePreset): void {
  const config = getPresetConfig(preset);
  const root = document.documentElement;
  
  // 设置 data-theme 属性
  root.setAttribute('data-theme', config.baseTheme);
  root.setAttribute('data-preset', preset);
  
  // 设置 CSS 变量
  root.style.setProperty('--editor-bg', config.editorBg);
  root.style.setProperty('--editor-fg', config.editorFg);
  root.style.setProperty('--preview-bg', config.previewBg);
  root.style.setProperty('--preview-fg', config.previewFg);
  root.style.setProperty('--toolbar-bg', config.toolbarBg);
  root.style.setProperty('--preset-border-color', config.borderColor);
  root.style.setProperty('--preset-divider-color', config.dividerColor);
  root.style.setProperty('--preset-accent-color', config.accentColor);
  root.style.setProperty('--line-highlight', config.lineHighlight);
}

/**
 * 获取字体 CSS 值
 */
export function getFontFamilyCSS(fontFamily: string): string {
  switch (fontFamily) {
    case 'JetBrains Mono':
      return "'JetBrains Mono', 'Fira Code', 'Consolas', monospace";
    case 'Fira Code':
      return "'Fira Code', 'Consolas', monospace";
    case 'Cascadia Code':
      return "'Cascadia Code', 'Fira Code', 'Consolas', monospace";
    case 'System':
      return "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif";
    case 'Segoe UI':
      return "'Segoe UI Variable', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif";
    default:
      return fontFamily;
  }
}

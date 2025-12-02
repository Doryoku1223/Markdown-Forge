/**
 * Mermaid 初始化配置模块
 * 集中管理 Mermaid 图表渲染的配置
 * 使用单例模式确保只初始化一次
 */

import mermaid from 'mermaid';

/**
 * Mermaid 主题类型
 */
export type MermaidTheme = 'default' | 'dark' | 'forest' | 'neutral';

/**
 * 当前是否已初始化
 */
let isInitialized = false;

/**
 * 当前主题
 */
let currentTheme: 'light' | 'dark' = 'light';

/**
 * 获取对应应用主题的 Mermaid 主题
 */
export function getMermaidTheme(appTheme: 'light' | 'dark'): MermaidTheme {
  return appTheme === 'dark' ? 'dark' : 'default';
}

/**
 * 获取 Mermaid 配置
 */
function getMermaidConfig(theme: 'light' | 'dark') {
  return {
    startOnLoad: false,
    theme: getMermaidTheme(theme),
    securityLevel: 'loose' as const,
    fontFamily: '"Segoe UI Variable", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    flowchart: {
      useMaxWidth: true,
      htmlLabels: true,
      curve: 'basis' as const,
    },
    sequence: {
      useMaxWidth: true,
      diagramMarginX: 50,
      diagramMarginY: 10,
      actorMargin: 50,
      boxMargin: 10,
      boxTextMargin: 5,
      noteMargin: 10,
      messageMargin: 35,
    },
    gantt: {
      titleTopMargin: 25,
      barHeight: 20,
      barGap: 4,
      topPadding: 50,
      leftPadding: 75,
      gridLineStartPadding: 35,
      fontSize: 11,
    },
  };
}

/**
 * 初始化 Mermaid 配置（单例模式）
 * @param theme 应用主题
 */
export function initializeMermaid(theme: 'light' | 'dark'): void {
  if (!isInitialized) {
    mermaid.initialize(getMermaidConfig(theme));
    isInitialized = true;
    currentTheme = theme;
  }
}

/**
 * 更新 Mermaid 主题
 * 只有当主题真正改变时才重新初始化
 * @param theme 应用主题
 */
export function updateMermaidTheme(theme: 'light' | 'dark'): void {
  if (currentTheme !== theme) {
    currentTheme = theme;
    // 使用 mermaid.initialize 更新配置
    mermaid.initialize(getMermaidConfig(theme));
  }
}

/**
 * 获取当前主题
 */
export function getCurrentMermaidTheme(): 'light' | 'dark' {
  return currentTheme;
}

// 默认初始化
initializeMermaid('light');

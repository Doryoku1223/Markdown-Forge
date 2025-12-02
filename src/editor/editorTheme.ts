/**
 * Monaco Editor 主题配置模块
 * 定义亮色/暗色主题的编辑器配置
 */

import type { editor } from 'monaco-editor';

/**
 * 亮色主题编辑器配置
 */
export const lightEditorTheme: editor.IStandaloneThemeData = {
  base: 'vs',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '6a9955' },
    { token: 'keyword', foreground: '0000ff' },
    { token: 'string', foreground: 'a31515' },
    { token: 'number', foreground: '098658' },
  ],
  colors: {
    'editor.background': '#ffffff',
    'editor.foreground': '#1a1a1a',
    'editor.lineHighlightBackground': '#f5f5f5',
    'editorLineNumber.foreground': '#999999',
    'editorLineNumber.activeForeground': '#1a1a1a',
    'editor.selectionBackground': '#add6ff',
    'editor.inactiveSelectionBackground': '#e5ebf1',
    'editorCursor.foreground': '#000000',
    'editorWhitespace.foreground': '#d1d1d1',
  },
};

/**
 * 暗色主题编辑器配置
 */
export const darkEditorTheme: editor.IStandaloneThemeData = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '6a9955' },
    { token: 'keyword', foreground: '569cd6' },
    { token: 'string', foreground: 'ce9178' },
    { token: 'number', foreground: 'b5cea8' },
  ],
  colors: {
    'editor.background': '#2d2d2d',
    'editor.foreground': '#d4d4d4',
    'editor.lineHighlightBackground': '#383838',
    'editorLineNumber.foreground': '#858585',
    'editorLineNumber.activeForeground': '#c6c6c6',
    'editor.selectionBackground': '#264f78',
    'editor.inactiveSelectionBackground': '#3a3d41',
    'editorCursor.foreground': '#aeafad',
    'editorWhitespace.foreground': '#404040',
  },
};

/**
 * Monaco Editor 通用选项
 */
export const editorOptions: editor.IStandaloneEditorConstructionOptions = {
  language: 'markdown',
  fontSize: 14,
  fontFamily: "'Cascadia Code', 'Fira Code', 'Consolas', monospace",
  fontLigatures: true,
  lineNumbers: 'on',
  wordWrap: 'on',
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  automaticLayout: true,
  tabSize: 2,
  insertSpaces: true,
  renderWhitespace: 'selection',
  lineHeight: 1.6,
  padding: { top: 16, bottom: 16 },
  scrollbar: {
    verticalScrollbarSize: 10,
    horizontalScrollbarSize: 10,
  },
  overviewRulerBorder: false,
  hideCursorInOverviewRuler: true,
  renderLineHighlight: 'line',
  contextmenu: true,
  quickSuggestions: false,
  suggestOnTriggerCharacters: false,
  acceptSuggestionOnEnter: 'off',
  tabCompletion: 'off',
  wordBasedSuggestions: 'off',
  occurrencesHighlight: 'off',
  selectionHighlight: false,
  codeLens: false,
  folding: true,
  foldingHighlight: false,
  matchBrackets: 'near',
  links: true,
  cursorBlinking: 'smooth',
  cursorSmoothCaretAnimation: 'on',
  smoothScrolling: true,
};

/**
 * 获取主题名称
 */
export function getEditorThemeName(theme: 'light' | 'dark'): string {
  return theme === 'dark' ? 'markdown-toolbox-dark' : 'markdown-toolbox-light';
}

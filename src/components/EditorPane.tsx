import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import * as monaco from 'monaco-editor';
import {
  lightEditorTheme,
  darkEditorTheme,
  editorOptions,
  getEditorThemeName,
} from '../editor/editorTheme';
import type { EditorFontFamily, EditorFontSize } from '../types';

// 字体映射
const fontFamilyMap: Record<EditorFontFamily, string> = {
  'cascadia-code': "'Cascadia Code', 'Fira Code', Consolas, monospace",
  'fira-code': "'Fira Code', 'Cascadia Code', Consolas, monospace",
  consolas: "Consolas, 'Courier New', monospace",
  'jetbrains-mono': "'JetBrains Mono', 'Fira Code', Consolas, monospace",
};

const fontSizeMap: Record<EditorFontSize, number> = {
  small: 12,
  medium: 14,
  large: 16,
  'x-large': 18,
};

// 注册自定义主题（只注册一次）
let themesRegistered = false;
function ensureThemesRegistered() {
  if (!themesRegistered) {
    monaco.editor.defineTheme('markdown-toolbox-light', lightEditorTheme);
    monaco.editor.defineTheme('markdown-toolbox-dark', darkEditorTheme);
    themesRegistered = true;
  }
}

interface EditorPaneProps {
  /** 当前文本内容 */
  value: string;
  /** 文本变更回调 */
  onChange: (value: string) => void;
  /** 当前主题 */
  theme: 'light' | 'dark';
  /** 编辑器字体 */
  fontFamily?: EditorFontFamily;
  /** 编辑器字号 */
  fontSize?: EditorFontSize;
  /** 滚动事件回调（用于同步滚动） */
  onScroll?: (scrollTop: number, scrollHeight: number, clientHeight: number) => void;
}

export interface EditorPaneRef {
  /** 滚动到指定行 */
  scrollToLine: (line: number) => void;
  /** 获取编辑器实例 */
  getEditor: () => monaco.editor.IStandaloneCodeEditor | null;
}

/**
 * 编辑器面板组件
 * 使用 Monaco Editor 提供专业的 Markdown 编辑体验
 */
const EditorPane = forwardRef<EditorPaneRef, EditorPaneProps>(({
  value,
  onChange,
  theme,
  fontFamily = 'cascadia-code',
  fontSize = 'medium',
  onScroll,
}, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const isUpdatingRef = useRef(false);

  // 暴露给父组件的方法
  useImperativeHandle(ref, () => ({
    scrollToLine: (line: number) => {
      if (editorRef.current) {
        editorRef.current.revealLineInCenter(line);
      }
    },
    getEditor: () => editorRef.current,
  }));

  // 初始化编辑器
  useEffect(() => {
    if (!containerRef.current) return;

    ensureThemesRegistered();

    const editor = monaco.editor.create(containerRef.current, {
      value: value,
      language: 'markdown',
      theme: getEditorThemeName(theme),
      fontFamily: fontFamilyMap[fontFamily],
      fontSize: fontSizeMap[fontSize],
      ...editorOptions,
    });

    editorRef.current = editor;

    // 监听内容变化
    const contentDisposable = editor.onDidChangeModelContent(() => {
      if (!isUpdatingRef.current) {
        const newValue = editor.getValue();
        onChange(newValue);
      }
    });

    // 监听滚动事件
    const scrollDisposable = editor.onDidScrollChange((e) => {
      if (onScroll && e.scrollTopChanged) {
        const scrollTop = editor.getScrollTop();
        const scrollHeight = editor.getScrollHeight();
        const clientHeight = editor.getLayoutInfo().height;
        onScroll(scrollTop, scrollHeight, clientHeight);
      }
    });

    // 处理窗口大小变化
    const handleResize = () => {
      editor.layout();
    };
    window.addEventListener('resize', handleResize);

    // 使用 ResizeObserver 监听容器大小变化
    const resizeObserver = new ResizeObserver(() => {
      editor.layout();
    });
    resizeObserver.observe(containerRef.current);

    // 聚焦编辑器
    editor.focus();

    return () => {
      contentDisposable.dispose();
      scrollDisposable.dispose();
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      editor.dispose();
      editorRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 同步外部 value 变化到编辑器（如打开文件）
  useEffect(() => {
    if (editorRef.current) {
      const currentValue = editorRef.current.getValue();
      if (currentValue !== value) {
        isUpdatingRef.current = true;
        editorRef.current.setValue(value);
        isUpdatingRef.current = false;
      }
    }
  }, [value]);

  // 主题切换
  useEffect(() => {
    if (editorRef.current) {
      monaco.editor.setTheme(getEditorThemeName(theme));
    }
  }, [theme]);

  // 字体设置变更
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.updateOptions({
        fontFamily: fontFamilyMap[fontFamily],
        fontSize: fontSizeMap[fontSize],
      });
    }
  }, [fontFamily, fontSize]);

  return (
    <div className="editor-pane">
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
});

EditorPane.displayName = 'EditorPane';

export default EditorPane;

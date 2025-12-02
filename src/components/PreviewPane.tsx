import React, { useRef, useImperativeHandle, forwardRef, useMemo, useState, useEffect } from 'react';
import MarkdownRenderer from '../markdown/MarkdownRenderer';
import type { PreviewFontFamily } from '../types';

// 预览字体映射
const previewFontFamilyMap: Record<PreviewFontFamily, string> = {
  'system-ui': "'Segoe UI Variable', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  'georgia': "Georgia, 'Times New Roman', serif",
  'inter': "Inter, 'Segoe UI', sans-serif",
  'source-serif': "'Source Serif Pro', Georgia, serif",
};

// 防抖延迟（毫秒）
const DEBOUNCE_DELAY = 150;

interface PreviewPaneProps {
  /** Markdown 内容 */
  content: string;
  /** 当前主题 */
  theme: 'light' | 'dark';
  /** PlantUML 服务器地址 */
  plantUmlServer: string;
  /** 预览字体 */
  fontFamily?: PreviewFontFamily;
}

/**
 * 预览面板暴露的方法
 */
export interface PreviewPaneRef {
  /** 设置滚动位置（百分比） */
  setScrollPercent: (percent: number) => void;
  /** 滚动到指定标题 */
  scrollToHeading: (headingId: string) => void;
}

/**
 * 预览面板组件
 * 实时渲染 Markdown 内容（带防抖优化）
 */
const PreviewPane = forwardRef<PreviewPaneRef, PreviewPaneProps>(({
  content,
  theme,
  plantUmlServer,
  fontFamily = 'system-ui',
}, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // 防抖处理：延迟渲染内容以提高大文件性能
  const [debouncedContent, setDebouncedContent] = useState(content);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedContent(content);
    }, DEBOUNCE_DELAY);
    
    return () => clearTimeout(timer);
  }, [content]);

  // 暴露滚动控制方法给父组件
  useImperativeHandle(ref, () => ({
    setScrollPercent: (percent: number) => {
      if (containerRef.current) {
        const { scrollHeight, clientHeight } = containerRef.current;
        const maxScroll = scrollHeight - clientHeight;
        containerRef.current.scrollTop = maxScroll * percent;
      }
    },
    scrollToHeading: (headingId: string) => {
      if (containerRef.current) {
        // 查找对应的标题元素
        const heading = containerRef.current.querySelector(`#${CSS.escape(headingId)}`);
        if (heading) {
          heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    },
  }), []);

  // 计算字体样式
  const fontStyle = useMemo(() => ({
    fontFamily: previewFontFamilyMap[fontFamily],
  }), [fontFamily]);

  return (
    <div className="preview-pane">
      <div className="preview-content" ref={containerRef} style={fontStyle}>
        <MarkdownRenderer
          content={debouncedContent}
          theme={theme}
          plantUmlServer={plantUmlServer}
        />
      </div>
    </div>
  );
});

PreviewPane.displayName = 'PreviewPane';

export default PreviewPane;

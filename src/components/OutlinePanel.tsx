import React, { useMemo } from 'react';

/**
 * 大纲条目接口
 */
export interface OutlineItem {
  /** 唯一标识 */
  id: string;
  /** 标题级别 (1-6) */
  level: number;
  /** 标题文本 */
  text: string;
  /** 在文档中的位置（行号比例） */
  position: number;
}

interface OutlinePanelProps {
  /** Markdown 内容 */
  content: string;
  /** 是否可见 */
  visible: boolean;
  /** 点击条目回调 */
  onItemClick: (item: OutlineItem) => void;
  /** 关闭面板回调 */
  onClose: () => void;
}

/**
 * 从 Markdown 内容解析大纲
 */
function parseOutline(content: string): OutlineItem[] {
  const lines = content.split('\n');
  const outline: OutlineItem[] = [];
  const totalLines = lines.length;
  
  let inCodeBlock = false;
  
  lines.forEach((line, index) => {
    // 检测代码块边界
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      return;
    }
    
    // 跳过代码块内的内容
    if (inCodeBlock) return;
    
    // 匹配标题行 (# ~ ######)，支持有无空格的情况
    // 例如: "# 标题" 或 "#标题" 或 "## 3.1 系统用例分析"
    const match = line.match(/^(#{1,6})\s*(.+)$/);
    if (match) {
      const level = match[1].length;
      const text = match[2].trim();
      
      // 跳过空标题
      if (!text) return;
      
      // 移除 Markdown 格式符号
      const cleanText = text
        .replace(/\*\*(.+?)\*\*/g, '$1') // 粗体
        .replace(/\*(.+?)\*/g, '$1')     // 斜体
        .replace(/`(.+?)`/g, '$1')       // 代码
        .replace(/\[(.+?)\]\(.+?\)/g, '$1'); // 链接
      
      outline.push({
        id: `heading-${index}`,
        level,
        text: cleanText,
        position: index / totalLines,
      });
    }
  });
  
  return outline;
}

/**
 * 大纲面板组件
 * 显示 Markdown 文档的标题层级结构
 */
const OutlinePanel: React.FC<OutlinePanelProps> = ({
  content,
  visible,
  onItemClick,
  onClose,
}) => {
  // 解析大纲
  const outline = useMemo(() => parseOutline(content), [content]);

  if (!visible) return null;

  return (
    <div className="outline-panel">
      <div className="outline-header">
        <span className="outline-title">大纲</span>
        <button className="outline-close" onClick={onClose} title="关闭大纲">
          <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
            <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
          </svg>
        </button>
      </div>
      <div className="outline-content">
        {outline.length === 0 ? (
          <div className="outline-empty">
            <span>暂无标题</span>
            <p>使用 # 创建标题以生成大纲</p>
          </div>
        ) : (
          <ul className="outline-list">
            {outline.map((item) => (
              <li
                key={item.id}
                className={`outline-item outline-level-${item.level}`}
                onClick={() => onItemClick(item)}
                title={item.text}
              >
                <span className="outline-item-icon">
                  {item.level === 1 ? 'H1' : item.level === 2 ? 'H2' : item.level === 3 ? 'H3' : 'H4'}
                </span>
                <span className="outline-item-text">{item.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default OutlinePanel;

import React, { useMemo } from 'react';

interface StatusBarProps {
  /** 当前文件路径 */
  filePath?: string;
  /** 文本内容（用于统计） */
  content: string;
  /** 当前主题 */
  theme: 'light' | 'dark';
  /** 是否开启自动保存 */
  autoSaveEnabled?: boolean;
  /** 是否有未保存的更改 */
  hasUnsavedChanges?: boolean;
}

/**
 * 计算行数和字数
 */
function calculateStats(content: string): { lines: number; words: number; chars: number } {
  const lines = content.split('\n').length;
  // 中文和英文字数统计
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const chars = content.length;
  return { lines, words, chars };
}

/**
 * 截断文件路径用于显示
 */
function truncatePath(path: string, maxLength: number = 50): string {
  if (path.length <= maxLength) return path;
  
  const parts = path.split(/[\\/]/);
  if (parts.length <= 2) return path;
  
  // 保留开头和结尾
  const start = parts[0];
  const end = parts.slice(-2).join('/');
  
  return `${start}/.../${end}`;
}

/**
 * 状态栏组件
 * 显示文件路径、统计信息和应用状态
 */
const StatusBar: React.FC<StatusBarProps> = ({
  filePath,
  content,
  theme,
  autoSaveEnabled = false,
  hasUnsavedChanges = false,
}) => {
  const stats = useMemo(() => calculateStats(content), [content]);
  const displayPath = filePath ? truncatePath(filePath) : '未保存的文件';

  return (
    <div className="status-bar">
      <div className="status-bar-left">
        <span 
          className="status-item file-path" 
          title={filePath || '未保存的文件'}
        >
          {hasUnsavedChanges && <span className="unsaved-dot" title="有未保存的更改">●</span>}
          {displayPath}
        </span>
      </div>
      
      <div className="status-bar-right">
        <span className="status-item" title="行数">
          行 {stats.lines}
        </span>
        <span className="status-item" title="字符数">
          字符 {stats.chars}
        </span>
        {autoSaveEnabled && (
          <span className="status-item auto-save" title="自动保存已开启">
            ⟳ 自动保存
          </span>
        )}
        <span className="status-item theme-indicator" title={`当前主题: ${theme === 'light' ? '亮色' : '暗色'}`}>
          {theme === 'light' ? '☀️ Light' : '🌙 Dark'}
        </span>
      </div>
    </div>
  );
};

export default StatusBar;

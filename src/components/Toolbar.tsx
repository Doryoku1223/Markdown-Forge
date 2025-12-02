import React from 'react';

interface ToolbarProps {
  /** 当前文件名 */
  fileName?: string;
  /** 当前主题 */
  theme: 'light' | 'dark';
  /** 是否沉浸模式 */
  zenMode: boolean;
  /** 大纲是否可见 */
  outlineVisible: boolean;
  /** 打开文件回调 */
  onOpenFile: () => void;
  /** 保存文件回调 */
  onSaveFile: () => void;
  /** 打开设置回调 */
  onOpenSettings: () => void;
  /** 主题切换回调 */
  onToggleTheme: () => void;
  /** 沉浸模式切换回调 */
  onToggleZenMode: () => void;
  /** 大纲切换回调 */
  onToggleOutline: () => void;
}

/**
 * 工具栏组件
 * 包含应用标题、文件名显示和操作按钮
 */
const Toolbar: React.FC<ToolbarProps> = ({
  fileName,
  theme,
  zenMode,
  outlineVisible,
  onOpenFile,
  onSaveFile,
  onOpenSettings,
  onToggleTheme,
  onToggleZenMode,
  onToggleOutline,
}) => {
  return (
    <div className="toolbar">
      <div className="toolbar-left">
        <span className="app-title">Markdown Forge</span>
        <span className="file-name">
          {fileName ? `— ${fileName}` : '— 未命名'}
        </span>
      </div>
      <div className="toolbar-right">
        <button className="toolbar-btn" onClick={onOpenFile} title="打开文件 (Ctrl+O)">
          <svg viewBox="0 0 16 16" fill="currentColor">
            <path d="M6.5 1A1.5 1.5 0 0 0 5 2.5V3H1.5A1.5 1.5 0 0 0 0 4.5v8A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H8.621l-.94-1.412A1.5 1.5 0 0 0 6.432 2.5H6.5V2.5zm-.121 1.5h.053l.94 1.412A1.5 1.5 0 0 0 8.621 5.5H14.5a.5.5 0 0 1 .5.5v6.5a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5v-8a.5.5 0 0 1 .5-.5H5V2.5a.5.5 0 0 1 .379-.485z"/>
          </svg>
          打开
        </button>
        <button className="toolbar-btn primary" onClick={onSaveFile} title="保存文件 (Ctrl+S)">
          <svg viewBox="0 0 16 16" fill="currentColor">
            <path d="M2 1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4.414A1 1 0 0 0 14.707 4L12 1.293A1 1 0 0 0 11.586 1H2zm0 1h9.586L14 4.414V14H2V2zm5 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-3 2a3 3 0 1 1 6 0 3 3 0 0 1-6 0z"/>
          </svg>
          保存
        </button>
        
        <div className="toolbar-separator" />
        
        <button 
          className={`toolbar-btn icon-only ${outlineVisible ? 'active' : ''}`}
          onClick={onToggleOutline} 
          title="切换大纲 (Ctrl+Shift+O)"
        >
          <svg viewBox="0 0 16 16" fill="currentColor">
            <path d="M2 2h4v1H2V2zm0 3h8v1H2V5zm0 3h6v1H2V8zm0 3h10v1H2v-1zm12-6h-2V3h2v2zm0 3h-2V6h2v2zm0 3h-2V9h2v2z"/>
          </svg>
        </button>
        
        <button 
          className={`toolbar-btn icon-only ${zenMode ? 'active' : ''}`}
          onClick={onToggleZenMode} 
          title="沉浸模式 (Ctrl+Shift+Z)"
        >
          <svg viewBox="0 0 16 16" fill="currentColor">
            <path d="M5.828 10.172a.5.5 0 0 0-.707 0l-4.096 4.096V11.5a.5.5 0 0 0-1 0v3.975a.5.5 0 0 0 .5.5H4.5a.5.5 0 0 0 0-1H1.732l4.096-4.096a.5.5 0 0 0 0-.707zm4.344 0a.5.5 0 0 1 .707 0l4.096 4.096V11.5a.5.5 0 1 1 1 0v3.975a.5.5 0 0 1-.5.5H11.5a.5.5 0 0 1 0-1h2.768l-4.096-4.096a.5.5 0 0 1 0-.707zm0-4.344a.5.5 0 0 0 .707 0l4.096-4.096V4.5a.5.5 0 1 0 1 0V.525a.5.5 0 0 0-.5-.5H11.5a.5.5 0 0 0 0 1h2.768l-4.096 4.096a.5.5 0 0 0 0 .707zm-4.344 0a.5.5 0 0 1-.707 0L1.025 1.732V4.5a.5.5 0 0 1-1 0V.525a.5.5 0 0 1 .5-.5H4.5a.5.5 0 0 1 0 1H1.732l4.096 4.096a.5.5 0 0 1 0 .707z"/>
          </svg>
        </button>
        
        <div className="toolbar-separator" />
        
        <button className="toolbar-btn icon-only" onClick={onToggleTheme} title="切换主题">
          {theme === 'light' ? (
            <svg viewBox="0 0 16 16" fill="currentColor">
              <path d="M6 .278a.768.768 0 0 1 .08.858 7.208 7.208 0 0 0-.878 3.46c0 4.021 3.278 7.277 7.318 7.277.527 0 1.04-.055 1.533-.16a.787.787 0 0 1 .81.316.733.733 0 0 1-.031.893A8.349 8.349 0 0 1 8.344 16C3.734 16 0 12.286 0 7.71 0 4.266 2.114 1.312 5.124.06A.752.752 0 0 1 6 .278z"/>
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0 1a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM8 0a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 0zm0 13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13zm8-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5zM3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8zm10.657-5.657a.5.5 0 0 1 0 .707l-1.414 1.415a.5.5 0 1 1-.707-.708l1.414-1.414a.5.5 0 0 1 .707 0zm-9.193 9.193a.5.5 0 0 1 0 .707L3.05 13.657a.5.5 0 0 1-.707-.707l1.414-1.414a.5.5 0 0 1 .707 0zm9.193 2.121a.5.5 0 0 1-.707 0l-1.414-1.414a.5.5 0 0 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .707zM4.464 4.465a.5.5 0 0 1-.707 0L2.343 3.05a.5.5 0 1 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .708z"/>
            </svg>
          )}
        </button>
        <button className="toolbar-btn icon-only" onClick={onOpenSettings} title="设置">
          <svg viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492zM5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0z"/>
            <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52l-.094-.319zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115l.094-.319z"/>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Toolbar;

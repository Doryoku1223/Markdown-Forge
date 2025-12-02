import React, { useState, useEffect } from 'react';
import type { 
  EditorFontFamily, 
  EditorFontSize, 
  PreviewFontFamily, 
  ThemePreset 
} from '../types';

interface SettingsDialogProps {
  /** 对话框是否打开 */
  isOpen: boolean;
  /** 当前 PlantUML 服务器地址 */
  plantUmlServer: string;
  /** 当前主题 */
  theme: 'light' | 'dark';
  /** 自动保存是否启用 */
  autoSaveEnabled: boolean;
  /** 自动保存间隔（毫秒） */
  autoSaveInterval: number;
  /** 默认沉浸模式 */
  zenModeOnStartup: boolean;
  /** 编辑器字体 */
  editorFontFamily: EditorFontFamily;
  /** 编辑器字体大小 */
  editorFontSize: EditorFontSize;
  /** 预览区字体 */
  previewFontFamily: PreviewFontFamily;
  /** 主题预设 */
  themePreset: ThemePreset;
  /** 关闭对话框回调 */
  onClose: () => void;
  /** 保存设置回调 */
  onSave: (settings: {
    plantUmlServer: string;
    theme: 'light' | 'dark';
    autoSaveEnabled: boolean;
    autoSaveInterval: number;
    zenModeOnStartup: boolean;
    editorFontFamily: EditorFontFamily;
    editorFontSize: EditorFontSize;
    previewFontFamily: PreviewFontFamily;
    themePreset: ThemePreset;
  }) => void;
}

/**
 * 设置对话框组件
 * 用于配置应用的各项设置
 */
const SettingsDialog: React.FC<SettingsDialogProps> = ({
  isOpen,
  plantUmlServer,
  theme,
  autoSaveEnabled,
  autoSaveInterval,
  zenModeOnStartup,
  editorFontFamily,
  editorFontSize,
  previewFontFamily,
  themePreset,
  onClose,
  onSave,
}) => {
  // 本地状态
  const [localServer, setLocalServer] = useState(plantUmlServer);
  const [localTheme, setLocalTheme] = useState(theme);
  const [localAutoSave, setLocalAutoSave] = useState(autoSaveEnabled);
  const [localInterval, setLocalInterval] = useState(autoSaveInterval / 1000);
  const [localZenMode, setLocalZenMode] = useState(zenModeOnStartup);
  const [localEditorFont, setLocalEditorFont] = useState(editorFontFamily);
  const [localEditorFontSize, setLocalEditorFontSize] = useState(editorFontSize);
  const [localPreviewFont, setLocalPreviewFont] = useState(previewFontFamily);
  const [localThemePreset, setLocalThemePreset] = useState(themePreset);

  // 当 props 变化时更新本地状态
  useEffect(() => {
    setLocalServer(plantUmlServer);
    setLocalTheme(theme);
    setLocalAutoSave(autoSaveEnabled);
    setLocalInterval(autoSaveInterval / 1000);
    setLocalZenMode(zenModeOnStartup);
    setLocalEditorFont(editorFontFamily);
    setLocalEditorFontSize(editorFontSize);
    setLocalPreviewFont(previewFontFamily);
    setLocalThemePreset(themePreset);
  }, [
    plantUmlServer, theme, autoSaveEnabled, autoSaveInterval,
    zenModeOnStartup, editorFontFamily, editorFontSize, 
    previewFontFamily, themePreset, isOpen
  ]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave({
      plantUmlServer: localServer.trim() || 'https://www.plantuml.com/plantuml',
      theme: localTheme,
      autoSaveEnabled: localAutoSave,
      autoSaveInterval: Math.max(5, localInterval) * 1000,
      zenModeOnStartup: localZenMode,
      editorFontFamily: localEditorFont,
      editorFontSize: localEditorFontSize,
      previewFontFamily: localPreviewFont,
      themePreset: localThemePreset,
    });
    onClose();
  };

  const handleRestoreDefaults = () => {
    setLocalServer('https://www.plantuml.com/plantuml');
    setLocalTheme('light');
    setLocalAutoSave(false);
    setLocalInterval(30);
    setLocalZenMode(false);
    setLocalEditorFont('Cascadia Code');
    setLocalEditorFontSize(14);
    setLocalPreviewFont('Segoe UI');
    setLocalThemePreset('light-doc');
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // 主题预设改变时自动切换基础主题
  const handlePresetChange = (preset: ThemePreset) => {
    setLocalThemePreset(preset);
    setLocalTheme(preset === 'dark-ide' ? 'dark' : 'light');
  };

  return (
    <div className="dialog-overlay" onClick={handleOverlayClick}>
      <div className="dialog dialog-large" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h2 className="dialog-title">设置</h2>
          <button className="dialog-close" onClick={onClose} title="关闭">
            <svg viewBox="0 0 16 16" fill="currentColor" width="16" height="16">
              <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
            </svg>
          </button>
        </div>
        <div className="dialog-body">
          {/* 外观设置 */}
          <div className="settings-section">
            <h3 className="settings-section-title">外观</h3>
            
            {/* 主题预设 */}
            <div className="form-group">
              <label className="form-label">主题预设</label>
              <div className="preset-selector">
                <button
                  className={`preset-btn ${localThemePreset === 'light-doc' ? 'active' : ''}`}
                  onClick={() => handlePresetChange('light-doc')}
                >
                  <span className="preset-preview light-preview">
                    <span className="preview-editor"></span>
                    <span className="preview-divider"></span>
                    <span className="preview-content"></span>
                  </span>
                  <span className="preset-name">Light Doc</span>
                </button>
                <button
                  className={`preset-btn ${localThemePreset === 'dark-ide' ? 'active' : ''}`}
                  onClick={() => handlePresetChange('dark-ide')}
                >
                  <span className="preset-preview dark-preview">
                    <span className="preview-editor"></span>
                    <span className="preview-divider"></span>
                    <span className="preview-content"></span>
                  </span>
                  <span className="preset-name">Dark IDE</span>
                </button>
              </div>
            </div>

            {/* 沉浸模式 */}
            <div className="form-group">
              <label className="form-label checkbox-label">
                <input
                  type="checkbox"
                  checked={localZenMode}
                  onChange={(e) => setLocalZenMode(e.target.checked)}
                />
                <span>启动时默认进入沉浸模式</span>
              </label>
            </div>
          </div>

          {/* 字体设置 */}
          <div className="settings-section">
            <h3 className="settings-section-title">字体</h3>
            
            {/* 编辑器字体 */}
            <div className="form-group">
              <label className="form-label" htmlFor="editorFont">编辑器字体</label>
              <select
                id="editorFont"
                className="form-select"
                value={localEditorFont}
                onChange={(e) => setLocalEditorFont(e.target.value as EditorFontFamily)}
              >
                <option value="JetBrains Mono">JetBrains Mono</option>
                <option value="Fira Code">Fira Code</option>
                <option value="Cascadia Code">Cascadia Code</option>
                <option value="System">System (系统默认)</option>
              </select>
            </div>

            {/* 编辑器字号 */}
            <div className="form-group">
              <label className="form-label" htmlFor="editorFontSize">编辑器字号</label>
              <select
                id="editorFontSize"
                className="form-select"
                value={localEditorFontSize}
                onChange={(e) => setLocalEditorFontSize(parseInt(e.target.value) as EditorFontSize)}
              >
                <option value="12">12px</option>
                <option value="14">14px</option>
                <option value="16">16px</option>
                <option value="18">18px</option>
              </select>
            </div>

            {/* 预览区字体 */}
            <div className="form-group">
              <label className="form-label" htmlFor="previewFont">预览区字体</label>
              <select
                id="previewFont"
                className="form-select"
                value={localPreviewFont}
                onChange={(e) => setLocalPreviewFont(e.target.value as PreviewFontFamily)}
              >
                <option value="Segoe UI">Segoe UI</option>
                <option value="System">System (系统默认)</option>
              </select>
            </div>
          </div>

          {/* 编辑器设置 */}
          <div className="settings-section">
            <h3 className="settings-section-title">编辑器</h3>
            <div className="form-group">
              <label className="form-label checkbox-label">
                <input
                  type="checkbox"
                  checked={localAutoSave}
                  onChange={(e) => setLocalAutoSave(e.target.checked)}
                />
                <span>启用自动保存</span>
              </label>
              {localAutoSave && (
                <div className="form-row">
                  <label className="form-label" htmlFor="autoSaveInterval">
                    自动保存间隔（秒）
                  </label>
                  <input
                    id="autoSaveInterval"
                    type="number"
                    className="form-input small"
                    value={localInterval}
                    onChange={(e) => setLocalInterval(parseInt(e.target.value) || 30)}
                    min={5}
                    max={300}
                  />
                </div>
              )}
            </div>
          </div>

          {/* 服务设置 */}
          <div className="settings-section">
            <h3 className="settings-section-title">服务</h3>
            <div className="form-group">
              <label className="form-label" htmlFor="plantUmlServer">
                PlantUML 服务器地址
              </label>
              <input
                id="plantUmlServer"
                type="text"
                className="form-input"
                value={localServer}
                onChange={(e) => setLocalServer(e.target.value)}
                placeholder="https://www.plantuml.com/plantuml"
              />
            </div>
          </div>
        </div>
        <div className="dialog-footer">
          <button 
            className="toolbar-btn" 
            onClick={handleRestoreDefaults}
            title="恢复所有设置为默认值"
          >
            恢复默认
          </button>
          <div className="dialog-footer-right">
            <button className="toolbar-btn" onClick={onClose}>
              取消
            </button>
            <button className="toolbar-btn primary" onClick={handleSave}>
              保存
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsDialog;

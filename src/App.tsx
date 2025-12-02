import React, { useState, useEffect, useCallback, useRef } from 'react';
import Toolbar from './components/Toolbar';
import EditorPane from './components/EditorPane';
import PreviewPane, { PreviewPaneRef } from './components/PreviewPane';
import SettingsDialog from './components/SettingsDialog';
import Toast from './components/Toast';
import StatusBar from './components/StatusBar';
import OutlinePanel, { OutlineItem } from './components/OutlinePanel';
import { 
  getSettings, 
  setSettings, 
  openMdFile, 
  openMdFileByPath,
  saveMdFile, 
  setWindowTitle,
  setUnsavedChanges,
  onRequestSaveBeforeClose,
  saveCompleteClose,
  onMenuOpenFile,
  onMenuSaveFile,
  onMenuSaveAs,
  onOpenRecentFile,
  onToggleZenMode,
  onToggleOutline,
  onToggleTheme,
} from './api/ipc';
import { updateMermaidTheme } from './markdown/mermaidConfig';
import { applyThemePreset, getFontFamilyCSS } from './styles/themePresets';
import type { 
  EditorFontFamily, 
  EditorFontSize, 
  PreviewFontFamily, 
  ThemePreset 
} from './types';

/**
 * 默认 Markdown 示例内容
 */
const DEFAULT_CONTENT = `# 欢迎使用 Markdown Forge

这是一个支持 **Mermaid** 和 **PlantUML** 的 Markdown 编辑器。

## 功能特性

- ✅ GitHub 风格 Markdown (GFM)
- ✅ 表格支持
- ✅ 任务列表
- ✅ 代码高亮
- ✅ Mermaid 图表
- ✅ PlantUML 图表
- ✅ 沉浸模式 (Zen Mode)
- ✅ 文档大纲 (TOC)

## 代码示例

\`\`\`typescript
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

console.log(greet("World"));
\`\`\`

## 表格示例

| 功能 | 状态 | 说明 |
|------|------|------|
| Markdown 渲染 | ✅ | 支持 GFM |
| Mermaid | ✅ | 流程图、时序图等 |
| PlantUML | ✅ | 通过服务器渲染 |

## 任务列表

- [x] 创建项目结构
- [x] 实现 Markdown 渲染
- [x] 添加 Mermaid 支持
- [x] 添加 PlantUML 支持
- [x] 沉浸模式
- [x] 大纲视图
- [ ] 更多功能待添加...

## Mermaid 流程图

\`\`\`mermaid
graph TD
    A[开始] --> B{是否有文件?}
    B -->|是| C[打开文件]
    B -->|否| D[新建文件]
    C --> E[编辑内容]
    D --> E
    E --> F[保存文件]
    F --> G[结束]
\`\`\`

## Mermaid 时序图

\`\`\`mermaid
sequenceDiagram
    participant U as 用户
    participant E as 编辑器
    participant R as 渲染器
    
    U->>E: 输入 Markdown
    E->>R: 发送内容
    R->>R: 解析并渲染
    R-->>U: 显示预览
\`\`\`

## PlantUML 类图

\`\`\`plantuml
@startuml
class MarkdownEditor {
  +content: string
  +theme: Theme
  +open()
  +save()
  +render()
}

class MermaidRenderer {
  +render(code: string)
}

class PlantUMLRenderer {
  +serverUrl: string
  +render(code: string)
}

MarkdownEditor --> MermaidRenderer
MarkdownEditor --> PlantUMLRenderer
@enduml
\`\`\`

---

> 💡 提示：
> - 按 **F11** 切换全屏
> - 按 **Ctrl+Shift+Z** 切换沉浸模式
> - 按 **Ctrl+Shift+O** 切换大纲
> - 点击工具栏的设置按钮可以更改主题和字体
`;

/**
 * Toast 消息接口
 */
interface ToastMessage {
  id: number;
  message: string;
  type: 'info' | 'success' | 'error';
}

/**
 * 主应用组件
 */
const App: React.FC = () => {
  // 状态管理
  const [text, setText] = useState(DEFAULT_CONTENT);
  const [savedText, setSavedText] = useState(DEFAULT_CONTENT);
  const [currentFilePath, setCurrentFilePath] = useState<string | undefined>();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [plantUmlServer, setPlantUmlServer] = useState('https://www.plantuml.com/plantuml');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [leftWidth, setLeftWidth] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(false);
  const [autoSaveInterval, setAutoSaveInterval] = useState(30000);
  
  // 新增状态
  const [zenMode, setZenMode] = useState(false);
  const [outlineVisible, setOutlineVisible] = useState(true);
  const [themePreset, setThemePreset] = useState<ThemePreset>('light-doc');
  const [editorFontFamily, setEditorFontFamily] = useState<EditorFontFamily>('Cascadia Code');
  const [editorFontSize, setEditorFontSize] = useState<EditorFontSize>(14);
  const [previewFontFamily, setPreviewFontFamily] = useState<PreviewFontFamily>('Segoe UI');
  const [zenModeOnStartup, setZenModeOnStartup] = useState(false);

  const toastIdRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<PreviewPaneRef>(null);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isClosingRef = useRef(false);

  // 计算是否有未保存更改
  const hasChanges = text !== savedText;

  /**
   * 处理编辑器滚动事件，同步预览区滚动
   */
  const handleEditorScroll = useCallback((scrollTop: number, scrollHeight: number, clientHeight: number) => {
    if (previewRef.current) {
      const maxScroll = scrollHeight - clientHeight;
      const percent = maxScroll > 0 ? scrollTop / maxScroll : 0;
      previewRef.current.setScrollPercent(percent);
    }
  }, []);

  /**
   * 显示 Toast 消息
   */
  const showToast = useCallback((message: string, type: 'info' | 'success' | 'error' = 'info') => {
    const id = ++toastIdRef.current;
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  /**
   * 移除 Toast 消息
   */
  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  /**
   * 应用字体设置到 CSS 变量
   */
  const applyFontSettings = useCallback(() => {
    const root = document.documentElement;
    root.style.setProperty('--editor-font-family', getFontFamilyCSS(editorFontFamily));
    root.style.setProperty('--editor-font-size', `${editorFontSize}px`);
    root.style.setProperty('--preview-font-family', getFontFamilyCSS(previewFontFamily));
  }, [editorFontFamily, editorFontSize, previewFontFamily]);

  /**
   * 初始化：加载设置
   */
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await getSettings();
        setTheme(settings.theme);
        setPlantUmlServer(settings.plantUmlServer);
        setAutoSaveEnabled(settings.autoSaveEnabled ?? false);
        setAutoSaveInterval(settings.autoSaveInterval ?? 30000);
        setZenModeOnStartup(settings.zenModeOnStartup ?? false);
        setEditorFontFamily(settings.editorFontFamily ?? 'Cascadia Code');
        setEditorFontSize(settings.editorFontSize ?? 14);
        setPreviewFontFamily(settings.previewFontFamily ?? 'Segoe UI');
        setThemePreset(settings.themePreset ?? 'light-doc');
        setOutlineVisible(settings.outlinePanelVisible ?? true);
        
        // 应用主题预设
        applyThemePreset(settings.themePreset ?? 'light-doc');
        updateMermaidTheme(settings.theme);
        
        // 如果设置了启动时进入沉浸模式
        if (settings.zenModeOnStartup) {
          setZenMode(true);
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      }
    };
    loadSettings();
  }, []);

  /**
   * 应用主题和字体
   */
  useEffect(() => {
    applyThemePreset(themePreset);
    updateMermaidTheme(theme);
    applyFontSettings();
  }, [theme, themePreset, applyFontSettings]);

  /**
   * 更新窗口标题
   */
  useEffect(() => {
    const fileName = currentFilePath 
      ? currentFilePath.split(/[\\/]/).pop() 
      : '未命名';
    const unsavedMark = hasChanges ? '• ' : '';
    setWindowTitle(`${unsavedMark}${fileName} - Markdown Forge`);
  }, [currentFilePath, hasChanges]);

  /**
   * 同步未保存更改状态到主进程
   */
  useEffect(() => {
    setUnsavedChanges(hasChanges);
  }, [hasChanges]);

  /**
   * 保存文件的 ref 引用
   */
  const handleSaveFileRef = useRef<(silent?: boolean, forceDialog?: boolean) => Promise<boolean>>();

  /**
   * 监听主进程菜单事件
   */
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    
    cleanups.push(onMenuOpenFile(() => {
      handleOpenFile();
    }));
    
    cleanups.push(onMenuSaveFile(() => {
      handleSaveFileRef.current?.();
    }));
    
    cleanups.push(onMenuSaveAs(() => {
      handleSaveFileRef.current?.(false, true);
    }));
    
    cleanups.push(onOpenRecentFile(async (filePath: string) => {
      await handleOpenRecentFile(filePath);
    }));
    
    cleanups.push(onToggleZenMode(() => {
      setZenMode(prev => !prev);
    }));
    
    cleanups.push(onToggleOutline(() => {
      setOutlineVisible(prev => !prev);
    }));
    
    cleanups.push(onToggleTheme(() => {
      handleToggleTheme();
    }));
    
    return () => {
      cleanups.forEach(cleanup => cleanup());
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * 监听关闭前保存请求
   */
  useEffect(() => {
    const cleanup = onRequestSaveBeforeClose(async () => {
      if (isClosingRef.current) return;
      isClosingRef.current = true;
      
      const success = handleSaveFileRef.current ? await handleSaveFileRef.current() : false;
      if (success) {
        saveCompleteClose();
      } else {
        isClosingRef.current = false;
      }
    });

    return cleanup;
  }, []);

  /**
   * 自动保存功能
   */
  useEffect(() => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }

    if (autoSaveEnabled && hasChanges && currentFilePath) {
      autoSaveTimerRef.current = setTimeout(async () => {
        if (handleSaveFileRef.current) {
          await handleSaveFileRef.current(true);
        }
      }, autoSaveInterval);
    }

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [autoSaveEnabled, hasChanges, currentFilePath, text, autoSaveInterval]);

  /**
   * 键盘快捷键处理
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Esc 退出沉浸模式
      if (e.key === 'Escape' && zenMode) {
        setZenMode(false);
        return;
      }
      
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'o':
            e.preventDefault();
            handleOpenFile();
            break;
          case 's':
            e.preventDefault();
            if (e.shiftKey) {
              handleSaveFileRef.current?.(false, true); // 另存为
            } else {
              handleSaveFileRef.current?.();
            }
            break;
        }
        
        // Ctrl+Shift 组合键
        if (e.shiftKey) {
          switch (e.key.toLowerCase()) {
            case 'z':
              e.preventDefault();
              setZenMode(prev => !prev);
              break;
            case 'o':
              e.preventDefault();
              setOutlineVisible(prev => !prev);
              break;
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zenMode]);

  /**
   * 拖拽打开文件
   */
  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    
    const handleDrop = async (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        const file = files[0];
        if (file.name.endsWith('.md') || file.name.endsWith('.markdown')) {
          // 使用 FileReader 读取文件
          const reader = new FileReader();
          reader.onload = (event) => {
            const content = event.target?.result as string;
            if (content) {
              setText(content);
              setSavedText(content);
              // 对于拖拽的文件，我们无法获取完整路径（浏览器安全限制）
              // 但在 Electron 中可以通过 file.path 获取
              const filePath = (file as any).path;
              if (filePath) {
                setCurrentFilePath(filePath);
              }
              showToast('文件已打开', 'success');
            }
          };
          reader.readAsText(file);
        } else {
          showToast('请拖入 .md 文件', 'error');
        }
      }
    };
    
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('drop', handleDrop);
    
    return () => {
      document.removeEventListener('dragover', handleDragOver);
      document.removeEventListener('drop', handleDrop);
    };
  }, [showToast]);

  /**
   * 打开文件
   */
  const handleOpenFile = useCallback(async () => {
    try {
      const result = await openMdFile();
      if (result.success && result.content !== undefined) {
        setText(result.content);
        setSavedText(result.content);
        setCurrentFilePath(result.filePath);
        showToast('文件已打开', 'success');
      } else if (result.error) {
        showToast(`打开失败: ${result.error}`, 'error');
      }
    } catch (err) {
      showToast('打开文件时发生错误', 'error');
    }
  }, [showToast]);

  /**
   * 打开最近文件
   */
  const handleOpenRecentFile = useCallback(async (filePath: string) => {
    try {
      const result = await openMdFileByPath(filePath);
      if (result.success && result.content !== undefined) {
        setText(result.content);
        setSavedText(result.content);
        setCurrentFilePath(result.filePath);
        showToast('文件已打开', 'success');
      } else if (result.error) {
        showToast(`打开失败: ${result.error}`, 'error');
      }
    } catch (err) {
      showToast('打开文件时发生错误', 'error');
    }
  }, [showToast]);

  /**
   * 保存文件
   */
  const handleSaveFile = useCallback(async (silent = false, forceDialog = false): Promise<boolean> => {
    try {
      const result = await saveMdFile({
        filePath: forceDialog ? undefined : currentFilePath,
        content: text,
      });
      if (result.success) {
        setCurrentFilePath(result.filePath);
        setSavedText(text);
        if (!silent) {
          showToast('文件已保存', 'success');
        }
        return true;
      } else if (result.error) {
        showToast(`保存失败: ${result.error}`, 'error');
        return false;
      }
    } catch (err) {
      showToast('保存文件时发生错误', 'error');
      return false;
    }
    return false;
  }, [currentFilePath, text, showToast]);

  // 更新 ref
  useEffect(() => {
    handleSaveFileRef.current = handleSaveFile;
  }, [handleSaveFile]);

  /**
   * 切换主题
   */
  const handleToggleTheme = useCallback(async () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    const newPreset: ThemePreset = newTheme === 'dark' ? 'dark-ide' : 'light-doc';
    setTheme(newTheme);
    setThemePreset(newPreset);
    try {
      await setSettings({ theme: newTheme, themePreset: newPreset });
    } catch (err) {
      console.error('Failed to save theme:', err);
    }
  }, [theme]);

  /**
   * 切换沉浸模式
   */
  const handleToggleZenMode = useCallback(() => {
    setZenMode(prev => !prev);
  }, []);

  /**
   * 切换大纲
   */
  const handleToggleOutline = useCallback(async () => {
    const newValue = !outlineVisible;
    setOutlineVisible(newValue);
    try {
      await setSettings({ outlinePanelVisible: newValue });
    } catch (err) {
      console.error('Failed to save outline visibility:', err);
    }
  }, [outlineVisible]);

  /**
   * 大纲点击处理
   */
  const handleOutlineItemClick = useCallback((item: OutlineItem) => {
    if (previewRef.current) {
      previewRef.current.setScrollPercent(item.position);
    }
  }, []);

  /**
   * 保存设置
   */
  const handleSaveSettings = useCallback(async (newSettings: {
    plantUmlServer: string;
    theme: 'light' | 'dark';
    autoSaveEnabled: boolean;
    autoSaveInterval: number;
    zenModeOnStartup: boolean;
    editorFontFamily: EditorFontFamily;
    editorFontSize: EditorFontSize;
    previewFontFamily: PreviewFontFamily;
    themePreset: ThemePreset;
  }) => {
    setPlantUmlServer(newSettings.plantUmlServer);
    setTheme(newSettings.theme);
    setAutoSaveEnabled(newSettings.autoSaveEnabled);
    setAutoSaveInterval(newSettings.autoSaveInterval);
    setZenModeOnStartup(newSettings.zenModeOnStartup);
    setEditorFontFamily(newSettings.editorFontFamily);
    setEditorFontSize(newSettings.editorFontSize);
    setPreviewFontFamily(newSettings.previewFontFamily);
    setThemePreset(newSettings.themePreset);
    
    try {
      await setSettings(newSettings);
      showToast('设置已保存', 'success');
    } catch (err) {
      showToast('保存设置失败', 'error');
    }
  }, [showToast]);

  /**
   * 处理分隔条拖拽 - 使用 RAF 优化性能
   */
  const handleDividerMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    // 拖动时添加一个覆盖层，防止 iframe/编辑器捕获鼠标事件
    document.body.style.userSelect = 'none';
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    let rafId: number | null = null;
    let pendingWidth: number | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      pendingWidth = ((e.clientX - rect.left) / rect.width) * 100;
      pendingWidth = Math.min(80, Math.max(20, pendingWidth));
      
      // 使用 RAF 批量更新，避免频繁重渲染
      if (rafId === null) {
        rafId = requestAnimationFrame(() => {
          if (pendingWidth !== null) {
            setLeftWidth(pendingWidth);
          }
          rafId = null;
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.body.style.userSelect = '';
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [isDragging]);

  // 获取当前文件名
  const fileName = currentFilePath?.split(/[\\/]/).pop();

  return (
    <div className={`app-container ${zenMode ? 'zen-mode' : ''}`}>
      {/* 工具栏（沉浸模式时隐藏） */}
      {!zenMode && (
        <Toolbar
          fileName={fileName}
          theme={theme}
          zenMode={zenMode}
          outlineVisible={outlineVisible}
          onOpenFile={handleOpenFile}
          onSaveFile={() => handleSaveFile()}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleTheme={handleToggleTheme}
          onToggleZenMode={handleToggleZenMode}
          onToggleOutline={handleToggleOutline}
        />
      )}
      
      <div 
        className="main-content" 
        ref={containerRef}
        style={{ cursor: isDragging ? 'col-resize' : undefined }}
      >
        {/* 编辑器区域 */}
        <div 
          className="editor-container"
          style={{ width: `${leftWidth}%`, flexShrink: 0 }}
        >
          <EditorPane 
            value={text} 
            onChange={setText} 
            theme={theme}
            onScroll={handleEditorScroll}
          />
        </div>
        
        {/* 分隔条 */}
        <div 
          className={`divider ${isDragging ? 'dragging' : ''}`}
          onMouseDown={handleDividerMouseDown}
        />
        
        {/* 预览区域 */}
        <div 
          className="preview-container" 
          style={{ 
            flex: 1, 
            minWidth: 0,
            pointerEvents: isDragging ? 'none' : 'auto'
          }}
        >
          {/* 拖动时显示覆盖层，防止重渲染 */}
          {isDragging && <div className="preview-overlay" />}
          <PreviewPane
            ref={previewRef}
            content={text}
            theme={theme}
            plantUmlServer={plantUmlServer}
          />
        </div>
        
        {/* 大纲面板 */}
        <OutlinePanel
          content={text}
          visible={outlineVisible && !zenMode}
          onItemClick={handleOutlineItemClick}
          onClose={() => setOutlineVisible(false)}
        />
      </div>

      {/* 状态栏（沉浸模式时隐藏） */}
      {!zenMode && (
        <StatusBar
          filePath={currentFilePath}
          content={text}
          theme={theme}
          autoSaveEnabled={autoSaveEnabled}
        />
      )}

      {/* 沉浸模式退出提示 */}
      {zenMode && (
        <div className="zen-mode-hint">
          按 Esc 或 Ctrl+Shift+Z 退出沉浸模式
        </div>
      )}

      {/* 设置对话框 */}
      <SettingsDialog
        isOpen={settingsOpen}
        plantUmlServer={plantUmlServer}
        theme={theme}
        autoSaveEnabled={autoSaveEnabled}
        autoSaveInterval={autoSaveInterval}
        zenModeOnStartup={zenModeOnStartup}
        editorFontFamily={editorFontFamily}
        editorFontSize={editorFontSize}
        previewFontFamily={previewFontFamily}
        themePreset={themePreset}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
      />

      {/* Toast 消息 */}
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
};

export default App;

import { app, BrowserWindow, ipcMain, dialog, Menu, MenuItemConstructorOptions } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { openMdFile, saveMdFile } from './fileSystem';
import { getSettings, setSettings, addRecentFile, clearRecentFiles } from './settingsStore';
import type { SaveFileParams, AppSettings, RecentFile } from './types';

/**
 * 主窗口引用
 */
let mainWindow: BrowserWindow | null = null;

/**
 * 是否有未保存更改（由渲染进程同步）
 */
let hasUnsavedChanges = false;

/**
 * 判断是否为开发环境
 */
const isDev = process.env.NODE_ENV === 'development';

/**
 * 创建应用菜单
 */
function createMenu(): void {
  const settings = getSettings();
  const recentFiles = settings.recentFiles || [];

  const recentFilesSubmenu: MenuItemConstructorOptions[] = recentFiles.length > 0
    ? [
        ...recentFiles.map((file: RecentFile) => ({
          label: file.path.split(/[\\/]/).pop() || file.path,
          sublabel: file.path,
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('open-recent-file', file.path);
            }
          },
        })),
        { type: 'separator' as const },
        {
          label: '清除最近文件',
          click: () => {
            clearRecentFiles();
            createMenu(); // 刷新菜单
          },
        },
      ]
    : [{ label: '(无最近文件)', enabled: false }];

  const template: MenuItemConstructorOptions[] = [
    {
      label: '文件(&F)',
      submenu: [
        {
          label: '打开...',
          accelerator: 'CmdOrCtrl+O',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('menu-open-file');
            }
          },
        },
        {
          label: '最近文件',
          submenu: recentFilesSubmenu,
        },
        { type: 'separator' },
        {
          label: '保存',
          accelerator: 'CmdOrCtrl+S',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('menu-save-file');
            }
          },
        },
        {
          label: '另存为...',
          accelerator: 'CmdOrCtrl+Shift+S',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('menu-save-as');
            }
          },
        },
        { type: 'separator' },
        {
          label: '退出',
          accelerator: 'Alt+F4',
          click: () => {
            app.quit();
          },
        },
      ],
    },
    {
      label: '视图(&V)',
      submenu: [
        {
          label: '切换全屏',
          accelerator: 'F11',
          click: () => {
            if (mainWindow) {
              mainWindow.setFullScreen(!mainWindow.isFullScreen());
            }
          },
        },
        {
          label: '沉浸模式',
          accelerator: 'CmdOrCtrl+Shift+Z',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('toggle-zen-mode');
            }
          },
        },
        { type: 'separator' },
        {
          label: '切换大纲',
          accelerator: 'CmdOrCtrl+Shift+O',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('toggle-outline');
            }
          },
        },
        { type: 'separator' },
        {
          label: '切换主题',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('toggle-theme');
            }
          },
        },
        { type: 'separator' },
        {
          label: '重新加载',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            if (mainWindow) {
              mainWindow.reload();
            }
          },
        },
        {
          label: '开发者工具',
          accelerator: 'F12',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.toggleDevTools();
            }
          },
        },
      ],
    },
    {
      label: '帮助(&H)',
      submenu: [
        {
          label: '关于 Markdown Forge',
          click: () => {
            if (mainWindow) {
              dialog.showMessageBox(mainWindow, {
                type: 'info',
                title: '关于',
                message: 'Markdown Forge',
                detail: '版本 1.1.0\n\n一个支持 Mermaid 和 PlantUML 的 Markdown 编辑器。',
              });
            }
          },
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

/**
 * 创建主窗口
 */
function createWindow(): void {
  // 获取图标路径
  const iconPath = isDev 
    ? path.join(__dirname, '../build/icon.ico')
    : path.join(process.resourcesPath, 'icon.ico');

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'Markdown Forge',
    icon: iconPath,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
    // Windows 11 风格设置
    frame: true,
    backgroundColor: '#ffffff',
  });

  // 创建菜单
  createMenu();

  // 根据环境加载不同内容
  if (isDev) {
    // 开发环境：加载 Vite 开发服务器
    mainWindow.loadURL('http://localhost:5173');
    // 打开开发者工具
    mainWindow.webContents.openDevTools();
  } else {
    // 生产环境：加载打包后的文件
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // 窗口关闭事件
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // 窗口关闭前确认
  mainWindow.on('close', (e) => {
    if (hasUnsavedChanges && mainWindow) {
      e.preventDefault();
      
      const choice = dialog.showMessageBoxSync(mainWindow, {
        type: 'warning',
        buttons: ['保存', '不保存', '取消'],
        defaultId: 0,
        cancelId: 2,
        title: '未保存的更改',
        message: '你有未保存的更改',
        detail: '是否在关闭前保存更改？',
      });

      if (choice === 0) {
        // 保存：通知渲染进程保存
        mainWindow.webContents.send('request-save-before-close');
      } else if (choice === 1) {
        // 不保存：强制关闭
        hasUnsavedChanges = false;
        mainWindow.close();
      }
      // choice === 2: 取消，不做任何事
    }
  });

  // 处理拖拽打开文件
  mainWindow.webContents.on('will-navigate', (event) => {
    event.preventDefault();
  });
}

/**
 * 注册 IPC 处理程序
 * 所有主进程与渲染进程的通信都通过这些处理程序进行
 */
function registerIpcHandlers(): void {
  /**
   * 处理打开 Markdown 文件请求
   */
  ipcMain.handle('open-md-file', async () => {
    const result = await openMdFile(mainWindow);
    if (result.success && result.filePath) {
      addRecentFile(result.filePath);
      createMenu(); // 刷新菜单
    }
    return result;
  });

  /**
   * 处理通过路径打开 Markdown 文件
   */
  ipcMain.handle('open-md-file-by-path', async (_event, filePath: string) => {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      addRecentFile(filePath);
      createMenu();
      return { success: true, filePath, content };
    } catch (error) {
      return { success: false, error: `无法读取文件: ${error}` };
    }
  });

  /**
   * 处理保存 Markdown 文件请求
   */
  ipcMain.handle('save-md-file', async (_event, params: SaveFileParams) => {
    const result = await saveMdFile(mainWindow, params);
    if (result.success && result.filePath) {
      addRecentFile(result.filePath);
      createMenu();
    }
    return result;
  });

  /**
   * 获取应用设置
   */
  ipcMain.handle('get-settings', async (): Promise<AppSettings> => {
    return getSettings();
  });

  /**
   * 更新应用设置
   */
  ipcMain.handle('set-settings', async (_event, partialSettings: Partial<AppSettings>): Promise<AppSettings> => {
    return setSettings(partialSettings);
  });

  /**
   * 设置窗口标题
   */
  ipcMain.on('set-window-title', (_event, title: string) => {
    if (mainWindow) {
      mainWindow.setTitle(title);
    }
  });

  /**
   * 更新未保存更改状态
   */
  ipcMain.on('set-unsaved-changes', (_event, value: boolean) => {
    hasUnsavedChanges = value;
  });

  /**
   * 关闭前保存完成，可以关闭窗口
   */
  ipcMain.on('save-complete-close', () => {
    hasUnsavedChanges = false;
    if (mainWindow) {
      mainWindow.close();
    }
  });

  /**
   * 切换全屏
   */
  ipcMain.on('toggle-fullscreen', () => {
    if (mainWindow) {
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
    }
  });

  /**
   * 刷新最近文件菜单
   */
  ipcMain.on('refresh-recent-menu', () => {
    createMenu();
  });
}

/**
 * 应用就绪时创建窗口
 */
app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();

  // macOS 特殊处理：点击 dock 图标时重新创建窗口
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

/**
 * 所有窗口关闭时退出应用（Windows/Linux）
 */
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

/**
 * 安全性：阻止新窗口创建
 */
app.on('web-contents-created', (_event, contents) => {
  contents.setWindowOpenHandler(() => {
    return { action: 'deny' };
  });
});

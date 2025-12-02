# Markdown Forge

一个 Windows 11 桌面端 Markdown 工具箱应用，支持 Mermaid 和 PlantUML 图表渲染。

## 功能特性

### 编辑器
- ✅ Monaco Editor 专业代码编辑器
- ✅ 语法高亮和智能提示
- ✅ 编辑区与预览区滚动同步
- ✅ 自动保存（可配置开关和间隔）
- ✅ 键盘快捷键 (Ctrl+O 打开, Ctrl+S 保存)
- ✅ 可配置字体（Cascadia Code, Fira Code, JetBrains Mono 等）
- ✅ 可配置字号

### Markdown 渲染
- ✅ GitHub 风格 Markdown (GFM) 支持
- ✅ 代码块语法高亮
- ✅ 表格、任务列表支持
- ✅ Mermaid 图表（流程图、时序图、类图等）
- ✅ PlantUML 图表（支持自定义服务器）
- ✅ 可配置预览字体

### 界面
- ✅ Windows 11 风格 UI
- ✅ 亮色/暗色主题切换
- ✅ 主题预设（暗色 IDE / 亮色文档）
- ✅ 全屏模式 (F11)
- ✅ 沉浸模式 (Zen Mode) - 隐藏工具栏和状态栏
- ✅ 大纲面板 (TOC) - 文档结构导航
- ✅ 状态栏（文件路径、行数/字数统计、主题指示）
- ✅ 可调整的分屏布局

### 文件操作
- ✅ 文件打开/保存
- ✅ 最近文件列表
- ✅ 拖放打开文件
- ✅ 未保存更改提示
- ✅ 窗口标题显示文件状态

## 开发

### 环境要求

- Node.js 18+
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

这将同时启动 Vite 开发服务器和 Electron 应用。

### 构建

```bash
# 构建前端
npm run build

# 打包为 Windows 安装包
npm run build:electron
```

打包后的安装包将位于 `dist_electron` 目录。

## 项目结构

```
├── build/                  # 构建资源（图标等）
├── electron/               # Electron 主进程代码
│   ├── main.ts            # 主进程入口
│   ├── preload.ts         # 预加载脚本
│   ├── fileSystem.ts      # 文件系统操作
│   └── settingsStore.ts   # 设置存储
├── src/                    # 前端 React 代码
│   ├── main.tsx           # React 入口
│   ├── App.tsx            # 主应用组件
│   ├── api/               # IPC 通信封装
│   │   └── ipc.ts
│   ├── components/        # UI 组件
│   │   ├── EditorPane.tsx     # Monaco 编辑器
│   │   ├── PreviewPane.tsx    # Markdown 预览
│   │   ├── Toolbar.tsx        # 工具栏
│   │   ├── StatusBar.tsx      # 状态栏
│   │   ├── SettingsDialog.tsx # 设置对话框
│   │   ├── OutlinePanel.tsx   # 大纲面板 (TOC)
│   │   └── Toast.tsx          # 消息提示
│   ├── editor/            # 编辑器配置
│   │   └── editorTheme.ts # Monaco 主题
│   ├── markdown/          # Markdown 渲染组件
│   │   ├── MarkdownRenderer.tsx
│   │   ├── MermaidBlock.tsx
│   │   ├── PlantUMLBlock.tsx
│   │   └── mermaidConfig.ts
│   ├── styles/            # 样式文件
│   │   ├── index.css      # 全局样式
│   │   ├── markdown.css   # Markdown 渲染样式
│   │   └── themePresets.ts # 主题预设配置
│   └── types/             # TypeScript 类型定义
│       └── index.ts
├── package.json
├── tsconfig.json
├── tsconfig.electron.json
├── vite.config.ts
├── README.md
└── TODO.md                # 开发进度
```

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| F11 | 切换全屏 |
| Ctrl+Shift+Z | 切换沉浸模式 |
| Ctrl+Shift+O | 切换大纲面板 |
| Ctrl+O | 打开文件 |
| Ctrl+S | 保存文件 |
| Ctrl+F | 查找（编辑器内） |
| Ctrl+H | 替换（编辑器内） |
| Ctrl+Z | 撤销 |
| Ctrl+Y | 重做 |

## 使用 Mermaid

在 Markdown 中使用 Mermaid 代码块：

````markdown
```mermaid
graph TD
    A[开始] --> B{判断}
    B -->|是| C[执行]
    B -->|否| D[结束]
```
````

支持的图表类型：流程图、时序图、类图、状态图、甘特图等。

## 使用 PlantUML

在 Markdown 中使用 PlantUML 代码块：

````markdown
```plantuml
@startuml
Alice -> Bob: Hello
Bob --> Alice: Hi
@enduml
```
````

### 修改 PlantUML 服务器

默认使用公共服务器 `https://www.plantuml.com/plantuml`。

可以通过以下方式更改：
1. 点击工具栏的设置按钮
2. 在"服务"分组下修改"PlantUML 服务器地址"
3. 点击保存

## 图标

请将应用图标放置在 `build/icon.ico` 路径下。图标应为 256x256 像素的 ICO 格式文件。

## 许可证

MIT

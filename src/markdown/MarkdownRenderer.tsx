import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneLight, oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import type { Components } from 'react-markdown';
import MermaidBlock from './MermaidBlock';
import PlantUMLBlock from './PlantUMLBlock';
import '../styles/markdown.css';

interface MarkdownRendererProps {
  /** Markdown 文本内容 */
  content: string;
  /** 当前主题 */
  theme: 'light' | 'dark';
  /** PlantUML 服务器地址 */
  plantUmlServer: string;
}

/**
 * 生成标题的 ID（用于锚点链接）
 */
function generateHeadingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5]+/g, '-') // 保留中文字符
    .replace(/^-+|-+$/g, '');
}

/**
 * Markdown 渲染器组件
 * 支持 GFM、代码高亮、Mermaid 和 PlantUML
 */
const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  theme,
  plantUmlServer,
}) => {
  // 根据主题选择代码高亮样式
  const codeStyle = theme === 'dark' ? oneDark : oneLight;

  // 自定义 Markdown 组件
  const components: Components = useMemo(() => ({
    /**
     * 自定义标题渲染，添加 id 以支持锚点跳转
     */
    h1({ children }) {
      const text = String(children);
      const id = generateHeadingId(text);
      return <h1 id={id}>{children}</h1>;
    },
    h2({ children }) {
      const text = String(children);
      const id = generateHeadingId(text);
      return <h2 id={id}>{children}</h2>;
    },
    h3({ children }) {
      const text = String(children);
      const id = generateHeadingId(text);
      return <h3 id={id}>{children}</h3>;
    },
    h4({ children }) {
      const text = String(children);
      const id = generateHeadingId(text);
      return <h4 id={id}>{children}</h4>;
    },
    h5({ children }) {
      const text = String(children);
      const id = generateHeadingId(text);
      return <h5 id={id}>{children}</h5>;
    },
    h6({ children }) {
      const text = String(children);
      const id = generateHeadingId(text);
      return <h6 id={id}>{children}</h6>;
    },

    /**
     * 自定义代码块渲染
     * - mermaid: 使用 MermaidBlock 渲染
     * - plantuml: 使用 PlantUMLBlock 渲染
     * - 其他: 使用 SyntaxHighlighter 渲染
     */
    code({ className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const language = match ? match[1] : '';
      const codeString = String(children).replace(/\n$/, '');

      // 检查是否是内联代码
      // react-markdown v9+ 不再提供 inline 属性，需要通过其他方式判断
      const isInline = !className && !codeString.includes('\n');

      if (isInline) {
        return (
          <code className={className} {...props}>
            {children}
          </code>
        );
      }

      // Mermaid 图表
      if (language === 'mermaid') {
        return <MermaidBlock code={codeString} />;
      }

      // PlantUML 图表
      if (language === 'plantuml') {
        return <PlantUMLBlock code={codeString} serverUrl={plantUmlServer} />;
      }

      // 其他代码使用语法高亮
      return (
        <SyntaxHighlighter
          style={codeStyle}
          language={language || 'text'}
          PreTag="div"
          className="syntax-highlighter"
          showLineNumbers={codeString.split('\n').length > 3}
          wrapLines={true}
          wrapLongLines={true}
        >
          {codeString}
        </SyntaxHighlighter>
      );
    },

    /**
     * 自定义表格样式
     */
    table({ children }) {
      return <table>{children}</table>;
    },

    /**
     * 自定义任务列表项
     */
    li({ children, className, ...props }) {
      // GFM 任务列表
      if (className?.includes('task-list-item')) {
        return (
          <li className="task-list-item" {...props}>
            {children}
          </li>
        );
      }
      return <li {...props}>{children}</li>;
    },

    /**
     * 自定义无序列表
     */
    ul({ children, className, ...props }) {
      const isTaskList = className?.includes('contains-task-list');
      return (
        <ul className={isTaskList ? 'contains-task-list' : undefined} {...props}>
          {children}
        </ul>
      );
    },
  }), [codeStyle, plantUmlServer]);

  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;

import React, { useMemo, useState, useCallback } from 'react';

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

/**
 * 树形节点接口
 */
interface TreeNode extends OutlineItem {
  /** 子节点 */
  children: TreeNode[];
  /** 是否展开 */
  expanded?: boolean;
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
    const trimmedLine = line.trim();
    if (trimmedLine.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      return;
    }
    
    // 跳过代码块内的内容
    if (inCodeBlock) return;
    
    // 匹配标题行 (# ~ ######)
    // 支持: "# 标题" "## 📖 项目简介" "###5. 启动服务" 等格式
    // 使用更宽松的匹配：# 后面可以有0个或多个空格
    const match = trimmedLine.match(/^(#{1,6})[\s\u00A0]*(.+)$/);
    if (match) {
      const level = match[1].length;
      let text = match[2].trim();
      
      // 跳过空标题
      if (!text) return;
      
      // 保留原始文本（包含 emoji），只移除 Markdown 格式符号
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
 * 将扁平的大纲列表转换为树形结构
 */
function buildTree(items: OutlineItem[]): TreeNode[] {
  const root: TreeNode[] = [];
  const stack: TreeNode[] = [];

  for (const item of items) {
    const node: TreeNode = { ...item, children: [], expanded: true };

    // 找到合适的父节点
    while (stack.length > 0 && stack[stack.length - 1].level >= item.level) {
      stack.pop();
    }

    if (stack.length === 0) {
      root.push(node);
    } else {
      stack[stack.length - 1].children.push(node);
    }

    stack.push(node);
  }

  return root;
}

/**
 * 树形节点组件
 */
interface TreeNodeComponentProps {
  node: TreeNode;
  expandedIds: Set<string>;
  onToggle: (id: string) => void;
  onItemClick: (item: OutlineItem) => void;
  depth: number;
}

const TreeNodeComponent: React.FC<TreeNodeComponentProps> = ({
  node,
  expandedIds,
  onToggle,
  onItemClick,
  depth,
}) => {
  const hasChildren = node.children.length > 0;
  const isExpanded = expandedIds.has(node.id);
  
  // 根据标题级别计算缩进：一级标题无缩进，二级缩进一层，以此类推
  const indent = (node.level - 1) * 16;

  return (
    <li className="outline-tree-node">
      <div
        className={`outline-item outline-level-${node.level}`}
        style={{ paddingLeft: `${12 + indent}px` }}
      >
        {hasChildren ? (
          <span
            className={`outline-toggle ${isExpanded ? 'expanded' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggle(node.id);
            }}
          >
            <svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor">
              <path d="M6 4l4 4-4 4V4z" />
            </svg>
          </span>
        ) : (
          <span className="outline-toggle-placeholder" />
        )}
        <span
          className="outline-item-text"
          onClick={() => onItemClick(node)}
          title={node.text}
        >
          {node.text}
        </span>
      </div>
      {hasChildren && isExpanded && (
        <ul className="outline-tree-children">
          {node.children.map((child) => (
            <TreeNodeComponent
              key={child.id}
              node={child}
              expandedIds={expandedIds}
              onToggle={onToggle}
              onItemClick={onItemClick}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

/**
 * 大纲面板组件
 * 显示 Markdown 文档的标题层级结构（树形可折叠）
 */
const OutlinePanel: React.FC<OutlinePanelProps> = ({
  content,
  visible,
  onItemClick,
  onClose,
}) => {
  // 解析大纲并构建树形结构
  const outline = useMemo(() => parseOutline(content), [content]);
  const tree = useMemo(() => buildTree(outline), [outline]);

  // 初始化所有节点为展开状态
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    return new Set(outline.map(item => item.id));
  });

  // 当大纲变化时，自动展开新节点
  React.useEffect(() => {
    setExpandedIds(prev => {
      const newSet = new Set(prev);
      outline.forEach(item => newSet.add(item.id));
      return newSet;
    });
  }, [outline]);

  // 切换节点展开/折叠状态
  const handleToggle = useCallback((id: string) => {
    setExpandedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, []);

  // 全部展开
  const handleExpandAll = useCallback(() => {
    setExpandedIds(new Set(outline.map(item => item.id)));
  }, [outline]);

  // 全部折叠
  const handleCollapseAll = useCallback(() => {
    setExpandedIds(new Set());
  }, []);

  if (!visible) return null;

  return (
    <div className="outline-panel">
      <div className="outline-header">
        <span className="outline-title">大纲</span>
        <div className="outline-actions">
          <button
            className="outline-action-btn"
            onClick={handleExpandAll}
            title="全部展开"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
              <path d="M1 3.5a.5.5 0 0 1 .5-.5h13a.5.5 0 0 1 0 1h-13a.5.5 0 0 1-.5-.5zM1 8a.5.5 0 0 1 .5-.5h13a.5.5 0 0 1 0 1h-13A.5.5 0 0 1 1 8zm0 4.5a.5.5 0 0 1 .5-.5h13a.5.5 0 0 1 0 1h-13a.5.5 0 0 1-.5-.5z"/>
            </svg>
          </button>
          <button
            className="outline-action-btn"
            onClick={handleCollapseAll}
            title="全部折叠"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
              <path d="M2 3.5a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5z"/>
            </svg>
          </button>
          <button className="outline-close" onClick={onClose} title="关闭大纲">
            <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
              <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
            </svg>
          </button>
        </div>
      </div>
      <div className="outline-content">
        {tree.length === 0 ? (
          <div className="outline-empty">
            <span>暂无标题</span>
            <p>使用 # 创建标题以生成大纲</p>
          </div>
        ) : (
          <ul className="outline-tree">
            {tree.map((node) => (
              <TreeNodeComponent
                key={node.id}
                node={node}
                expandedIds={expandedIds}
                onToggle={handleToggle}
                onItemClick={onItemClick}
                depth={0}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default OutlinePanel;

import React, { useEffect, useRef, useState, useId } from 'react';
import mermaid from 'mermaid';

interface MermaidBlockProps {
  /** Mermaid 代码 */
  code: string;
}

/**
 * Mermaid 图表渲染组件
 * 将 Mermaid 代码渲染为 SVG 图形
 */
const MermaidBlock: React.FC<MermaidBlockProps> = ({ code }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const uniqueId = useId().replace(/:/g, '_');

  useEffect(() => {
    const renderDiagram = async () => {
      if (!containerRef.current || !code.trim()) return;

      try {
        setError(null);
        
        // 清空容器
        containerRef.current.innerHTML = '';

        // 生成唯一 ID（Mermaid 要求）
        const id = `mermaid-${uniqueId}-${Date.now()}`;

        // 渲染 Mermaid 图表
        const { svg } = await mermaid.render(id, code.trim());
        
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : '渲染 Mermaid 图表时发生未知错误';
        setError(errorMessage);
        console.error('Mermaid render error:', err);
      }
    };

    renderDiagram();
  }, [code, uniqueId]);

  if (error) {
    return (
      <div className="mermaid-container">
        <div className="mermaid-error">
          <strong>⚠️ Mermaid 渲染错误</strong>
          <p>{error}</p>
          <div className="mermaid-error-code">
            {code}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mermaid-container" ref={containerRef}>
      {/* Mermaid SVG 将被插入到这里 */}
    </div>
  );
};

export default MermaidBlock;

import React, { useEffect, useRef, useState, useId, useCallback } from 'react';
import mermaid from 'mermaid';

interface MermaidBlockProps {
  /** Mermaid 代码 */
  code: string;
}

/**
 * 复制 SVG 到剪贴板
 */
async function copySvgToClipboard(svgElement: SVGElement): Promise<boolean> {
  try {
    const svgString = new XMLSerializer().serializeToString(svgElement);
    await navigator.clipboard.writeText(svgString);
    return true;
  } catch (err) {
    console.error('Failed to copy SVG:', err);
    return false;
  }
}

/**
 * 下载 SVG 文件
 */
function downloadSvg(svgElement: SVGElement, filename: string = 'diagram.svg') {
  const svgString = new XMLSerializer().serializeToString(svgElement);
  const blob = new Blob([svgString], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * 下载 PNG 文件
 */
function downloadPng(svgElement: SVGElement, filename: string = 'diagram.png') {
  const svgString = new XMLSerializer().serializeToString(svgElement);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const img = new Image();
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  img.onload = () => {
    // 使用 2x 分辨率提高清晰度
    const scale = 2;
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    ctx.scale(scale, scale);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, img.width, img.height);
    ctx.drawImage(img, 0, 0);
    
    canvas.toBlob((blob) => {
      if (blob) {
        const pngUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(pngUrl);
      }
    }, 'image/png');
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

/**
 * Mermaid 图表渲染组件
 * 将 Mermaid 代码渲染为 SVG 图形
 */
const MermaidBlock: React.FC<MermaidBlockProps> = ({ code }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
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

  // 右键菜单处理
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setMenuPosition({ x: e.clientX, y: e.clientY });
    setShowMenu(true);
  }, []);

  // 点击其他地方关闭菜单
  useEffect(() => {
    const handleClick = () => setShowMenu(false);
    if (showMenu) {
      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }
  }, [showMenu]);

  const getSvgElement = (): SVGElement | null => {
    return containerRef.current?.querySelector('svg') || null;
  };

  const handleCopy = async () => {
    const svg = getSvgElement();
    if (svg) {
      const success = await copySvgToClipboard(svg);
      if (success) {
        // 可以显示成功提示
      }
    }
    setShowMenu(false);
  };

  const handleSaveSvg = () => {
    const svg = getSvgElement();
    if (svg) {
      downloadSvg(svg, `mermaid-diagram-${Date.now()}.svg`);
    }
    setShowMenu(false);
  };

  const handleSavePng = () => {
    const svg = getSvgElement();
    if (svg) {
      downloadPng(svg, `mermaid-diagram-${Date.now()}.png`);
    }
    setShowMenu(false);
  };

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
    <div className="mermaid-container" onContextMenu={handleContextMenu}>
      <div ref={containerRef}>
        {/* Mermaid SVG 将被插入到这里 */}
      </div>
      {showMenu && (
        <div 
          className="diagram-context-menu"
          style={{ left: menuPosition.x, top: menuPosition.y }}
        >
          <button onClick={handleCopy}>📋 复制 SVG</button>
          <button onClick={handleSaveSvg}>💾 另存为 SVG</button>
          <button onClick={handleSavePng}>🖼️ 另存为 PNG</button>
        </div>
      )}
    </div>
  );
};

export default MermaidBlock;

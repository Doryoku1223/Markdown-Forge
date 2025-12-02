import React, { useState, useEffect, useCallback, useRef } from 'react';
import { buildPlantUmlUrl } from './plantUmlEncoder';

interface PlantUMLBlockProps {
  /** PlantUML 代码 */
  code: string;
  /** PlantUML 服务器地址 */
  serverUrl: string;
}

/**
 * 复制图片到剪贴板
 */
async function copyImageToClipboard(imgElement: HTMLImageElement): Promise<boolean> {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = imgElement.naturalWidth;
    canvas.height = imgElement.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imgElement, 0, 0);
    
    const blob = await new Promise<Blob | null>((resolve) => 
      canvas.toBlob(resolve, 'image/png')
    );
    
    if (blob) {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      return true;
    }
    return false;
  } catch (err) {
    console.error('Failed to copy image:', err);
    return false;
  }
}

/**
 * 下载图片
 */
function downloadImage(imgElement: HTMLImageElement, filename: string, format: 'svg' | 'png') {
  if (format === 'svg') {
    // 直接下载 SVG
    const a = document.createElement('a');
    a.href = imgElement.src;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } else {
    // 转换为 PNG
    const canvas = document.createElement('canvas');
    const scale = 2;
    canvas.width = imgElement.naturalWidth * scale;
    canvas.height = imgElement.naturalHeight * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.scale(scale, scale);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, imgElement.naturalWidth, imgElement.naturalHeight);
    ctx.drawImage(imgElement, 0, 0);
    
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    }, 'image/png');
  }
}

/**
 * PlantUML 图表渲染组件
 * 通过 PlantUML 服务器将代码渲染为 SVG 图片
 */
const PlantUMLBlock: React.FC<PlantUMLBlockProps> = ({ code, serverUrl }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [showMenu, setShowMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!code.trim()) {
      setError('PlantUML 代码为空');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // 构建图片 URL
      const url = buildPlantUmlUrl(serverUrl, code.trim(), 'svg');
      setImageUrl(url);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '编码 PlantUML 时发生错误';
      setError(errorMessage);
      setLoading(false);
    }
  }, [code, serverUrl]);

  const handleImageLoad = () => {
    setLoading(false);
    setError(null);
  };

  const handleImageError = () => {
    setLoading(false);
    setError(`无法渲染 PlantUML 图表。\n\n请检查：\n• PlantUML 代码语法是否正确\n• 网络连接是否正常\n• PlantUML 服务器 (${serverUrl}) 是否可用\n\n如需更换服务器，请点击工具栏的设置按钮。`);
  };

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

  const handleCopy = async () => {
    if (imgRef.current) {
      await copyImageToClipboard(imgRef.current);
    }
    setShowMenu(false);
  };

  const handleSaveSvg = () => {
    if (imgRef.current) {
      downloadImage(imgRef.current, `plantuml-diagram-${Date.now()}.svg`, 'svg');
    }
    setShowMenu(false);
  };

  const handleSavePng = () => {
    if (imgRef.current) {
      downloadImage(imgRef.current, `plantuml-diagram-${Date.now()}.png`, 'png');
    }
    setShowMenu(false);
  };

  if (error) {
    return (
      <div className="plantuml-container">
        <div className="plantuml-error">
          <strong>⚠️ PlantUML 渲染错误</strong>
          <pre>{error}</pre>
        </div>
      </div>
    );
  }

  return (
    <div className="plantuml-container" onContextMenu={handleContextMenu}>
      {loading && (
        <div className="plantuml-loading">正在加载 PlantUML 图表...</div>
      )}
      {imageUrl && (
        <img
          ref={imgRef}
          src={imageUrl}
          alt="PlantUML Diagram"
          onLoad={handleImageLoad}
          onError={handleImageError}
          style={{ display: loading ? 'none' : 'block' }}
          crossOrigin="anonymous"
        />
      )}
      {showMenu && (
        <div 
          className="diagram-context-menu"
          style={{ left: menuPosition.x, top: menuPosition.y }}
        >
          <button onClick={handleCopy}>📋 复制图片</button>
          <button onClick={handleSaveSvg}>💾 另存为 SVG</button>
          <button onClick={handleSavePng}>🖼️ 另存为 PNG</button>
        </div>
      )}
    </div>
  );
};

export default PlantUMLBlock;

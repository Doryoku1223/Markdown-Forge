import React, { useState, useEffect } from 'react';
import { buildPlantUmlUrl } from './plantUmlEncoder';

interface PlantUMLBlockProps {
  /** PlantUML 代码 */
  code: string;
  /** PlantUML 服务器地址 */
  serverUrl: string;
}

/**
 * PlantUML 图表渲染组件
 * 通过 PlantUML 服务器将代码渲染为 SVG 图片
 */
const PlantUMLBlock: React.FC<PlantUMLBlockProps> = ({ code, serverUrl }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');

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
    <div className="plantuml-container">
      {loading && (
        <div className="plantuml-loading">正在加载 PlantUML 图表...</div>
      )}
      {imageUrl && (
        <img
          src={imageUrl}
          alt="PlantUML Diagram"
          onLoad={handleImageLoad}
          onError={handleImageError}
          style={{ display: loading ? 'none' : 'block' }}
        />
      )}
    </div>
  );
};

export default PlantUMLBlock;

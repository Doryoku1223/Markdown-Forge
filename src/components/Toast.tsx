import React, { useState, useEffect } from 'react';

interface ToastProps {
  /** 消息内容 */
  message: string;
  /** 消息类型 */
  type?: 'info' | 'success' | 'error';
  /** 显示时长（毫秒） */
  duration?: number;
  /** 关闭回调 */
  onClose: () => void;
}

/**
 * Toast 消息组件
 * 用于显示临时通知消息
 */
const Toast: React.FC<ToastProps> = ({
  message,
  type = 'info',
  duration = 3000,
  onClose,
}) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 200);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!visible) return null;

  return (
    <div className={`toast ${type}`}>
      {message}
    </div>
  );
};

export default Toast;

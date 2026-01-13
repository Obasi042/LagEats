import React, { useEffect, useState } from 'react';
import { AppNotification } from '../types';
import { X, CheckCircle, Info, Bell, Flame } from 'lucide-react';

interface ToastProps {
  notification: AppNotification | null;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ notification, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (notification) {
      setIsVisible(true);
      // Auto dismiss after 4 seconds
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300); // Wait for animation
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification, onClose]);

  if (!notification) return null;

  const getIcon = () => {
    switch (notification.type) {
      case 'success': return <CheckCircle size={20} className="text-green-500" />;
      case 'alert': return <Bell size={20} className="text-amber-500" />;
      case 'promo': return <Flame size={20} className="text-red-500" />;
      default: return <Info size={20} className="text-blue-500" />;
    }
  };

  const getBgColor = () => {
     // Apple style blurred glass or solid white
     return 'bg-white/90 backdrop-blur-md';
  };

  return (
    <div 
      className={`fixed top-4 left-4 right-4 z-[60] transform transition-all duration-500 ease-in-out ${
        isVisible ? 'translate-y-0 opacity-100' : '-translate-y-24 opacity-0'
      }`}
    >
      <div className={`${getBgColor()} shadow-xl rounded-2xl p-4 border border-gray-100 flex items-start`}>
        <div className="bg-gray-50 p-2 rounded-full mr-3 shrink-0">
          {getIcon()}
        </div>
        <div className="flex-1 mr-2">
          <h4 className="text-sm font-bold text-gray-900">{notification.title}</h4>
          <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{notification.body}</p>
        </div>
        <button 
          onClick={() => setIsVisible(false)}
          className="text-gray-400 hover:text-gray-600 p-1"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default Toast;

import React, { useState } from 'react';
import { AppEntry, Credential } from '../types';

interface AppCardProps {
  app: AppEntry;
  index: number;
  isEditMode: boolean;
  userCredential?: Credential;
  onEdit: (app: AppEntry) => void;
  onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDragEnd: () => void;
  onAccess?: () => void; 
  isDragging?: boolean;
}

const getCategoryStyles = (category: string) => {
  switch (category) {
    case '工作': return 'bg-[#4D96FF] text-white shadow-[#4D96FF]/30';
    case '社交': return 'bg-[#FF6B6B] text-white shadow-[#FF6B6B]/30';
    case '娱乐': return 'bg-[#FFD93D] text-slate-800 shadow-[#FFD93D]/30';
    case '工具': return 'bg-[#6BCB77] text-white shadow-[#6BCB77]/30';
    case '金融': return 'bg-[#118AB2] text-white shadow-[#118AB2]/30';
    case '购物': return 'bg-[#FF9FF3] text-white shadow-[#FF9FF3]/30';
    default: return 'bg-[#A29BFE] text-white shadow-[#A29BFE]/30';
  }
};

const AppCard: React.FC<AppCardProps> = ({ 
  app, 
  index, 
  isEditMode,
  userCredential,
  onEdit, 
  onDelete, 
  onDragStart, 
  onDragOver, 
  onDragEnd,
  onAccess,
  isDragging 
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const copyToClipboard = (text: string, key: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const categoryStyle = getCategoryStyles(app.category);
  const accentColor = categoryStyle.split(' ')[0].replace('bg-[', '').replace(']', '');

  return (
    <div 
      draggable={isEditMode}
      onDragStart={(e) => isEditMode && onDragStart(e, index)}
      onDragOver={(e) => isEditMode && onDragOver(e, index)}
      onDragEnd={onDragEnd}
      className={`bento-card group relative rounded-[2.5rem] p-6 flex flex-col h-full ${isEditMode ? 'cursor-grab active:cursor-grabbing border-dashed border-slate-300' : 'cursor-default'} ${isDragging ? 'opacity-20 scale-95' : ''}`}
    >
      {/* 只有在非编辑模式下才有跳转链接 */}
      {!isEditMode && (
        <a 
          href={app.url} 
          target="_blank" 
          rel="noopener noreferrer" 
          onClick={() => onAccess?.()}
          className="absolute inset-0 z-10 rounded-[2.5rem]"
          title={`跳转至 ${app.name}`}
        ></a>
      )}

      <div className={`absolute top-5 right-5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${categoryStyle} z-20 shadow-md`}>
        {app.category}
      </div>

      <div className="relative z-20 pointer-events-none flex flex-col h-full">
        <div className="flex items-center space-x-4 mb-4">
          <div 
            className="w-16 h-16 rounded-[1.25rem] bg-white shadow-lg flex items-center justify-center border-2 border-slate-50 overflow-hidden shrink-0 transition-transform group-hover:rotate-3 p-2"
          >
            {app.icon ? (
              <img src={app.icon} alt={app.name} className="w-full h-full object-contain" />
            ) : (
              <i className="fa-solid fa-rocket text-3xl" style={{ color: accentColor }}></i>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-black text-slate-800 text-xl leading-tight truncate pr-8">
              {app.name}
            </h3>
            <span className="text-[10px] text-slate-400 font-bold truncate flex items-center mt-1 uppercase tracking-wider">
              {new URL(app.url).hostname}
            </span>
          </div>
        </div>

        <p className="text-slate-500 text-sm leading-relaxed mb-6 font-medium line-clamp-2 min-h-[2.5rem]">
          {app.description || "点击开启你的数字探索之旅..."}
        </p>

        {userCredential ? (
          <div className="mt-auto bg-slate-50/50 rounded-3xl p-4 border-2 border-white relative z-20 pointer-events-auto space-y-3 shadow-inner">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">专属资产凭证</span>
              <button 
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowDetails(!showDetails); }}
                className={`text-[9px] px-3 py-1 rounded-full font-black uppercase transition-all flex items-center gap-2 ${showDetails ? 'bg-blue-100 text-blue-600' : 'bg-[#4D96FF] text-white shadow-md hover:scale-105'}`}
              >
                <i className={`fa-solid ${showDetails ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                {showDetails ? '隐藏信息' : '点击查看'}
              </button>
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-100 shadow-sm group/row relative overflow-hidden">
                   <div className="flex flex-col min-w-0">
                      <span className="text-[8px] font-bold text-slate-300 uppercase leading-none mb-1">账号 ID</span>
                      <span className={`text-xs font-black transition-all duration-300 ${showDetails ? 'text-slate-700' : 'text-slate-300 blur-sm select-none'}`}>
                        {userCredential.username || '未设置'}
                      </span>
                   </div>
                   <button 
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); copyToClipboard(userCredential.username, 'u'); }}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${copiedKey === 'u' ? 'bg-[#6BCB77] text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                      disabled={!showDetails}
                    >
                      <i className={`fa-solid ${copiedKey === 'u' ? 'fa-check' : 'fa-user-tag'} text-[10px]`}></i>
                    </button>
                </div>
                <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-100 shadow-sm relative overflow-hidden">
                   <div className="flex flex-col min-w-0">
                      <span className="text-[8px] font-bold text-slate-300 uppercase leading-none mb-1">访问密码</span>
                      <span className={`text-xs font-black transition-all duration-300 ${showDetails ? 'text-slate-700' : 'text-slate-300 blur-sm select-none'}`}>
                        {showDetails ? userCredential.password : '••••••••'}
                      </span>
                   </div>
                   <button 
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); copyToClipboard(userCredential.password, 'p'); }}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${copiedKey === 'p' ? 'bg-[#6BCB77] text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                      disabled={!showDetails}
                    >
                      <i className={`fa-solid ${copiedKey === 'p' ? 'fa-check' : 'fa-key'} text-[10px]`}></i>
                    </button>
                </div>
            </div>
          </div>
        ) : !isEditMode && (
          <div className="mt-auto py-2 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
             <p className="text-[9px] font-bold text-slate-400 text-center uppercase tracking-widest">请联系管理员授权此资产</p>
          </div>
        )}

        {!isEditMode && (
          <div className="mt-4 flex justify-between items-center">
            <div className="h-1.5 w-16 rounded-full opacity-30" style={{ background: accentColor }}></div>
            <span className="text-xs font-black opacity-0 group-hover:opacity-100 group-hover:translate-x-0 translate-x-4 transition-all" style={{ color: accentColor }}>
              立即应用 <i className="fa-solid fa-arrow-right-long ml-2"></i>
            </span>
          </div>
        )}
      </div>

      {isEditMode && (
        <div className="absolute top-4 left-4 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-all z-30 scale-90 group-hover:scale-100 pointer-events-auto">
          <button 
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(app); }}
            className="w-10 h-10 rounded-2xl bg-white shadow-xl border-2 border-slate-50 flex items-center justify-center text-slate-600 hover:text-[#4D96FF] hover:border-[#4D96FF] transition-all"
          >
            <i className="fa-solid fa-pen-to-square text-sm"></i>
          </button>
          <button 
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(app.id); }}
            className="w-10 h-10 rounded-2xl bg-white shadow-xl border-2 border-slate-50 flex items-center justify-center text-slate-600 hover:text-[#FF6B6B] hover:border-[#FF6B6B] transition-all"
          >
            <i className="fa-solid fa-trash-can text-sm"></i>
          </button>
        </div>
      )}
    </div>
  );
};

export default AppCard;

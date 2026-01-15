
import React, { useState, useEffect } from 'react';
import { AppEntry } from '../types';
import Button from './Button';
import { enhanceAppData } from '../services/geminiService';

interface AppModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (app: Partial<AppEntry>) => void;
  editingApp?: AppEntry | null;
  availableCategories: string[];
}

const AppModal: React.FC<AppModalProps> = ({ isOpen, onClose, onSave, editingApp, availableCategories }) => {
  const [formData, setFormData] = useState<Partial<AppEntry>>({
    name: '',
    url: '',
    icon: '',
    category: '其他',
    description: '',
  });
  const [isEnhancing, setIsEnhancing] = useState(false);

  useEffect(() => {
    if (editingApp) {
      setFormData(editingApp);
    } else {
      setFormData({
        name: '',
        url: '',
        icon: '',
        category: availableCategories[0] || '其他',
        description: '',
      });
    }
  }, [editingApp, isOpen, availableCategories]);

  const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, icon: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAutoFill = async () => {
    if (!formData.name || !formData.url) return;
    setIsEnhancing(true);
    const result = await enhanceAppData(formData.name, formData.url);
    if (result) {
      const validatedCategory = availableCategories.includes(result.category) 
        ? result.category 
        : (availableCategories[0] || '其他');

      setFormData(prev => ({
        ...prev,
        description: result.description,
        category: validatedCategory
      }));
    }
    setIsEnhancing(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" onClick={onClose}></div>
      <div className="relative bg-white rounded-[2.5rem] w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col">
        <div className="bg-white px-8 py-6 border-b border-slate-100 flex justify-between items-center shrink-0">
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">{editingApp ? '编辑应用资产' : '新增应用资产'}</h2>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <form className="p-8 space-y-6 overflow-y-auto no-scrollbar flex-1" onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">应用名称</label>
              <input 
                type="text" 
                required
                className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-[#4D96FF] transition-all text-sm font-bold"
                placeholder="例如: GitHub"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">所属分类</label>
              <select 
                className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-[#4D96FF] transition-all text-sm font-bold appearance-none cursor-pointer"
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
              >
                {availableCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">跳转链接</label>
            <div className="relative">
              <input 
                type="url" 
                required
                className="w-full pl-12 pr-5 py-3.5 bg-slate-50 border-2 border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-[#4D96FF] transition-all text-sm font-bold"
                placeholder="https://example.com"
                value={formData.url}
                onChange={e => setFormData({ ...formData, url: e.target.value })}
              />
              <i className="fa-solid fa-link absolute left-5 top-1/2 -translate-y-1/2 text-slate-300"></i>
            </div>
            {formData.name && formData.url && (
              <button 
                type="button" 
                onClick={handleAutoFill}
                disabled={isEnhancing}
                className="text-[11px] text-[#4D96FF] font-black hover:text-[#3b82f6] flex items-center mt-2 ml-1"
              >
                {isEnhancing ? <i className="fa-solid fa-circle-notch animate-spin mr-2"></i> : <i className="fa-solid fa-wand-magic-sparkles mr-2"></i>}
                AI 智能补全描述与分类
              </button>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">应用图标</label>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                {formData.icon ? (
                  <img src={formData.icon} alt="Preview" className="w-full h-full object-contain p-2" />
                ) : (
                  <i className="fa-solid fa-image text-slate-200 text-xl"></i>
                )}
              </div>
              <div className="flex-1">
                <input type="file" accept="image/*" onChange={handleIconUpload} className="hidden" id="icon-upload" />
                <label 
                  htmlFor="icon-upload" 
                  className="inline-flex items-center px-6 py-3 border-2 border-slate-100 rounded-xl text-xs font-black text-slate-700 bg-white hover:bg-slate-50 hover:border-[#4D96FF] transition-all cursor-pointer shadow-sm"
                >
                  <i className="fa-solid fa-cloud-arrow-up mr-2 text-[#4D96FF]"></i> 上传本地图标
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">应用介绍</label>
            <textarea 
              rows={3}
              className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-[#4D96FF] transition-all text-sm font-bold no-scrollbar"
              placeholder="简要说明该资产的使用场景或说明..."
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            ></textarea>
          </div>

          <div className="bg-blue-50/50 p-6 rounded-3xl border-2 border-blue-50 space-y-2">
             <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-2">
                <i className="fa-solid fa-info-circle"></i> 关于账号凭证
             </h4>
             <p className="text-xs font-bold text-slate-500 leading-relaxed">
                资产创建完成后，请前往“管理中心”->“用户管理”为特定成员分配该资产，并设置其专属的访问账号和密码。
             </p>
          </div>

          <div className="flex justify-end space-x-4 pt-8 sticky bottom-0 bg-white pb-2">
            <button type="button" onClick={onClose} className="px-8 py-4 text-sm font-black text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest">取消</button>
            <Button variant="primary" type="submit" size="lg" className="px-12 shadow-xl shadow-[#4D96FF]/20">提交资产</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AppModal;

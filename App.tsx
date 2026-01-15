
import React, { useState, useEffect, useMemo } from 'react';
import { AppEntry, User, Credential } from './types';
import { INITIAL_APPS, INITIAL_CATEGORIES, INITIAL_USERS, MOCK_APPS_POOL, MOCK_USERS_POOL } from './constants';
import AppCard from './components/AppCard';
import AppModal from './components/AppModal';
import Button from './components/Button';

const App: React.FC = () => {
  const [apps, setApps] = useState<AppEntry[]>(() => {
    const saved = localStorage.getItem('pulse_apps');
    return saved ? JSON.parse(saved) : INITIAL_APPS;
  });

  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('pulse_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('pulse_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = sessionStorage.getItem('pulse_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUserMgmtOpen, setIsUserMgmtOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<AppEntry | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  // 加载最近访问历史
  useEffect(() => {
    if (currentUser) {
      const historyKey = `pulse_history_${currentUser.username}`;
      const saved = localStorage.getItem(historyKey);
      if (saved) setRecentIds(JSON.parse(saved));
    } else {
      setRecentIds([]);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('pulse_apps', JSON.stringify(apps));
  }, [apps]);

  useEffect(() => {
    localStorage.setItem('pulse_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('pulse_users', JSON.stringify(users));
  }, [users]);

  const handleAccessApp = (appId: string) => {
    if (!currentUser) return;
    const historyKey = `pulse_history_${currentUser.username}`;
    setRecentIds(prev => {
      const filtered = prev.filter(id => id !== appId);
      const updated = [appId, ...filtered].slice(0, 8); // 最多保留8个
      localStorage.setItem(historyKey, JSON.stringify(updated));
      return updated;
    });
  };

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const user = users.find(u => u.username === loginForm.username && u.password === loginForm.password);
    
    if (user) {
      setLoginError(null);
      setCurrentUser(user);
      sessionStorage.setItem('pulse_current_user', JSON.stringify(user));
    } else {
      setLoginError('账号或密码不正确，请检查后重试');
    }
  };

  const quickLogin = (u: string, p: string) => {
    setLoginError(null);
    const user = [...users, ...MOCK_USERS_POOL].find(userObj => userObj.username === u && userObj.password === p);
    if (user) {
      if (!users.find(existing => existing.username === u)) {
        setUsers(prev => [...prev, user]);
      }
      setCurrentUser(user);
      sessionStorage.setItem('pulse_current_user', JSON.stringify(user));
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('pulse_current_user');
    setIsEditMode(false);
  };

  const isAdmin = currentUser?.role === 'admin';

  const filteredApps = useMemo(() => {
    let baseApps = apps;
    if (!isAdmin && currentUser) {
      baseApps = apps.filter(app => (currentUser.assignedAppIds || []).includes(app.id));
    }

    return baseApps.filter(app => {
      const name = app.name || '';
      const desc = app.description || '';
      const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          desc.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === '全部' || app.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [apps, searchQuery, selectedCategory, currentUser, isAdmin]);

  const recentApps = useMemo(() => {
    const availableAppIds = filteredApps.map(a => a.id);
    return recentIds
      .filter(id => availableAppIds.includes(id))
      .map(id => apps.find(a => a.id === id))
      .filter((a): a is AppEntry => !!a);
  }, [recentIds, apps, filteredApps]);

  const handleSaveApp = (appData: Partial<AppEntry>) => {
    if (editingApp) {
      setApps(apps.map(a => a.id === editingApp.id ? { ...a, ...appData } as AppEntry : a));
    } else {
      const newApp: AppEntry = {
        ...appData,
        id: Date.now().toString(),
        createdAt: Date.now(),
      } as AppEntry;
      setApps([newApp, ...apps]);
      
      if (isAdmin && currentUser) {
        const updatedUsers = users.map(u => 
          u.id === currentUser.id ? { 
            ...u, 
            assignedAppIds: [...(u.assignedAppIds || []), newApp.id],
            userCredentials: { ...u.userCredentials, [newApp.id]: { username: '', password: '' } }
          } : u
        );
        setUsers(updatedUsers);
      }
    }
    setIsModalOpen(false);
    setEditingApp(null);
  };

  const handleEditApp = (app: AppEntry) => {
    setEditingApp(app);
    setIsModalOpen(true);
  };

  const handleDeleteApp = (id: string) => {
    if (window.confirm('确定要移除这个应用吗？')) {
      setApps(apps.filter(a => a.id !== id));
      setUsers(users.map(u => {
        const { [id]: removed, ...restCreds } = (u.userCredentials || {});
        return {
          ...u,
          assignedAppIds: (u.assignedAppIds || []).filter(appId => appId !== id),
          userCredentials: restCreds
        };
      }));
    }
  };

  const handleConfirmAddCategory = () => {
    const trimmed = newCategoryInput.trim();
    if (trimmed) {
      if (!categories.includes(trimmed)) {
        setCategories([...categories, trimmed]);
        setNewCategoryInput('');
        setIsAddingCategory(false);
      } else {
        alert('分类已存在！');
      }
    }
  };

  const handleDeleteCategory = (catToDelete: string) => {
    if (catToDelete === '其他') {
      alert('默认分类不可删除。');
      return;
    }
    if (window.confirm(`确认删除分类 "${catToDelete}" 吗？该分类下的应用将自动转入 "其他"。`)) {
      setCategories(categories.filter(c => c !== catToDelete));
      setApps(apps.map(a => a.category === catToDelete ? { ...a, category: '其他' } : a));
      if (selectedCategory === catToDelete) setSelectedCategory('全部');
    }
  };

  const handleAddMockUsers = () => {
    const currentUsersUsernames = users.map(u => u.username);
    const newUsersToAdd = MOCK_USERS_POOL.filter(mock => !currentUsersUsernames.includes(mock.username));
    if (newUsersToAdd.length === 0) {
      alert('模拟账号已全部在用户列表中！');
      return;
    }
    setUsers([...users, ...newUsersToAdd]);
    alert('已导入模拟用户及其专属凭证！');
  };

  const handleAddMockData = () => {
    const currentAppIds = apps.map(a => a.id);
    const newAppsToAdd = MOCK_APPS_POOL.filter(mock => !currentAppIds.includes(mock.id));
    if (newAppsToAdd.length === 0) {
      alert('模拟应用已全部在库中！');
      return;
    }
    setApps([...apps, ...newAppsToAdd]);
  };

  const onDragStart = (e: React.DragEvent, index: number) => {
    if (!isAdmin) return;
    setDraggedItemIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOver = (e: React.DragEvent, index: number) => {
    if (!isAdmin) return;
    e.preventDefault();
    if (draggedItemIndex === null || draggedItemIndex === index) return;
    const newApps = [...apps];
    const itemBeingDragged = filteredApps[draggedItemIndex];
    const itemBeingOver = filteredApps[index];
    if (!itemBeingDragged || !itemBeingOver) return;

    const actualDraggedIndex = apps.findIndex(a => a.id === itemBeingDragged.id);
    const actualOverIndex = apps.findIndex(a => a.id === itemBeingOver.id);
    if (actualDraggedIndex !== -1 && actualOverIndex !== -1) {
      const [reorderedItem] = newApps.splice(actualDraggedIndex, 1);
      newApps.splice(actualOverIndex, 0, reorderedItem);
      setApps(newApps);
      setDraggedItemIndex(index);
    }
  };

  const onDragEnd = () => setDraggedItemIndex(null);

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-6">
        <div className="w-full max-w-lg space-y-8 bento-card p-10 rounded-[3rem] animate-in slide-in-from-bottom-4 duration-500">
          <div className="text-center">
            <div className="w-20 h-20 bg-[#4D96FF] rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-[#4D96FF]/30 mx-auto mb-6 transform hover:scale-110 transition-transform">
              <i className="fa-solid fa-user-lock text-white text-4xl"></i>
            </div>
            <h2 className="text-4xl font-black text-slate-800 tracking-tighter mb-2">欢迎登录</h2>
            <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">天极智汇 · 导航工作台管理中心</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
               <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">选择角色预览 (DEMO)</span>
               <i className="fa-solid fa-bolt-lightning text-[#FFD93D] text-xs"></i>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
               <button onClick={() => quickLogin('admin', '123')} className="flex flex-col items-center p-4 bg-slate-800 text-white rounded-2xl hover:scale-105 transition-all shadow-md group border-2 border-transparent">
                 <i className="fa-solid fa-crown mb-2 group-hover:rotate-12 transition-transform"></i>
                 <span className="text-[10px] font-black uppercase">超级管理员</span>
               </button>
               {MOCK_USERS_POOL.slice(0, 5).map(mu => (
                 <button key={mu.id} onClick={() => quickLogin(mu.username, mu.password)} className="flex flex-col items-center p-4 bg-slate-50 border-2 border-transparent text-slate-600 rounded-2xl hover:border-[#4D96FF] hover:text-[#4D96FF] hover:scale-105 transition-all shadow-sm group">
                   <i className="fa-solid fa-user-astronaut mb-2 group-hover:-translate-y-1 transition-transform"></i>
                   <span className="text-[10px] font-black uppercase truncate w-full text-center">{mu.username.split('-')[1] || mu.username}</span>
                 </button>
               ))}
            </div>
          </div>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t-2 border-slate-50"></div>
            <span className="flex-shrink mx-4 text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">OR</span>
            <div className="flex-grow border-t-2 border-slate-50"></div>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="relative group">
                <input 
                  type="text" required placeholder="用户名"
                  className="w-full bg-slate-50 border-3 border-transparent rounded-2xl py-4 pl-12 pr-4 focus:bg-white focus:border-[#4D96FF] transition-all text-sm font-bold shadow-inner"
                  value={loginForm.username}
                  onChange={e => { setLoginForm({ ...loginForm, username: e.target.value }); setLoginError(null); }}
                />
                <i className="fa-solid fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#4D96FF] transition-colors"></i>
              </div>
              <div className="relative group">
                <input 
                  type="password" required placeholder="访问密码"
                  className="w-full bg-slate-50 border-3 border-transparent rounded-2xl py-4 pl-12 pr-4 focus:bg-white focus:border-[#4D96FF] transition-all text-sm font-bold shadow-inner"
                  value={loginForm.password}
                  onChange={e => { setLoginForm({ ...loginForm, password: e.target.value }); setLoginError(null); }}
                />
                <i className="fa-solid fa-key absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#4D96FF] transition-colors"></i>
              </div>
            </div>

            {loginError && (
              <div className="bg-rose-50 border border-rose-100 rounded-xl px-4 py-3 text-rose-500 text-[11px] font-black flex items-center animate-in fade-in duration-300">
                <i className="fa-solid fa-circle-exclamation mr-3 text-sm"></i>{loginError}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full rounded-2xl py-5 shadow-2xl shadow-[#4D96FF]/40 border-none bg-[#4D96FF] hover:bg-blue-600 text-white">立即进入空间</Button>
          </form>
          <div className="text-center text-[10px] font-black text-slate-300 uppercase tracking-widest pt-4">天极智汇导航系统 · v3.5 Stable</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="glass-header sticky top-0 z-40 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex flex-wrap justify-between items-center gap-6">
            <div className="flex items-center space-x-4 shrink-0">
              <div className="w-14 h-14 bg-[#4D96FF] rounded-[1.25rem] flex items-center justify-center shadow-xl shadow-[#4D96FF]/20 transition-all duration-500 hover:rotate-12">
                <i className="fa-solid fa-layer-group text-white text-2xl"></i>
              </div>
              <h1 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">天极智汇<span className="text-[#4D96FF]">导航工作台</span></h1>
            </div>

            <div className="flex-1 max-w-lg min-w-[300px]">
              <div className="relative group">
                <input 
                  type="text" 
                  className="w-full bg-slate-100/60 border-3 border-transparent rounded-[1.5rem] py-4 pl-14 pr-6 focus:bg-white focus:border-[#4D96FF] focus:ring-8 focus:ring-[#4D96FF]/10 transition-all text-sm font-bold placeholder:text-slate-400 shadow-inner"
                  placeholder="搜索你的授权工具与资产..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <i className="fa-solid fa-search absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#4D96FF] transition-colors"></i>
              </div>
            </div>

            <div className="flex items-center space-x-5 shrink-0">
              {isAdmin ? (
                <div className="flex bg-slate-100 p-2 rounded-[1.5rem] border-2 border-white shadow-inner">
                  <button 
                    onClick={() => setIsEditMode(false)}
                    className={`px-6 py-2.5 rounded-2xl text-[11px] font-black transition-all ${!isEditMode ? 'bg-white text-[#4D96FF] shadow-lg scale-105' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    应用大厅
                  </button>
                  <button 
                    onClick={() => setIsEditMode(true)}
                    className={`px-6 py-2.5 rounded-2xl text-[11px] font-black transition-all ${isEditMode ? 'bg-[#FFD93D] text-slate-800 shadow-lg scale-105' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    管理中心
                  </button>
                </div>
              ) : (
                <div className="bg-slate-50 px-6 py-3 rounded-[1.5rem] border-2 border-white shadow-inner">
                   <span className="text-[11px] font-black text-[#4D96FF] uppercase tracking-widest"><i className="fa-solid fa-rocket mr-2"></i>我的工作台</span>
                </div>
              )}

              <div className="flex items-center space-x-3">
                <div className="flex flex-col items-end">
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter leading-none mb-1">
                    {isAdmin ? 'System Admin' : 'Member Access'}
                   </span>
                   <span className="text-xs font-black text-slate-800 uppercase tracking-widest">{currentUser.username}</span>
                </div>
                <button onClick={handleLogout} className="w-10 h-10 rounded-xl bg-slate-800 text-white flex items-center justify-center hover:bg-rose-500 transition-all shadow-lg transform hover:-rotate-12">
                  <i className="fa-solid fa-power-off text-xs"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-6 lg:px-10 py-12 w-full">
        <div className={`mb-12 p-12 rounded-[3.5rem] text-white shadow-2xl transition-all duration-700 relative overflow-hidden group ${isEditMode ? 'bg-[#4D96FF] shadow-blue-300/50' : 'bg-[#10B981] shadow-emerald-300/50'}`}>
           <div className="absolute top-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-[110px] -translate-y-1/2 translate-x-1/2"></div>
           <div className="relative z-10">
              <h2 className="text-5xl sm:text-7xl font-black mb-4 tracking-tighter">
                {isEditMode ? '资产实验室 ⚡️' : '天极智慧导航工作台 ⛵️'}
              </h2>
              <p className="text-white/95 text-xl font-bold max-w-2xl leading-relaxed">
                {isEditMode ? '管理员控制台已就绪。在这里您可以统筹全站分类、配置私有化凭证、并实时分配用户授权。' : `欢迎进入天极智慧导航空间！目前已解锁 ${filteredApps.length} 个授权资产，即刻开启高效旅程。`}
              </p>
              
              {isEditMode && isAdmin && (
                <div className="mt-8 flex flex-wrap gap-4">
                  <Button onClick={() => setIsModalOpen(true)} className="bg-white text-[#4D96FF] border-none shadow-xl hover:scale-105 py-4">
                    <i className="fa-solid fa-plus-circle mr-2"></i>创建新资产
                  </Button>
                  <Button variant="secondary" onClick={() => setIsUserMgmtOpen(true)} className="bg-white/15 text-white border-white/30 hover:bg-white/25 backdrop-blur-md">
                    <i className="fa-solid fa-users-gear mr-2"></i>全域管理中心
                  </Button>
                  <Button onClick={handleAddMockData} className="bg-amber-400 text-amber-900 border-none shadow-xl hover:bg-amber-300">
                    <i className="fa-solid fa-flask-vial mr-2"></i>补全模拟数据
                  </Button>
                </div>
              )}
           </div>
        </div>

        {/* 最近访问模块 */}
        {!isEditMode && recentApps.length > 0 && (
          <div className="mb-14 animate-in fade-in slide-in-from-top-4 duration-700">
             <div className="flex items-center justify-between mb-6 px-2">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
                   <i className="fa-solid fa-clock-rotate-left text-[#4D96FF]"></i> 最近访问应用
                </h3>
                <button 
                  onClick={() => {
                    if (currentUser) {
                       const historyKey = `pulse_history_${currentUser.username}`;
                       localStorage.removeItem(historyKey);
                       setRecentIds([]);
                    }
                  }}
                  className="text-[10px] font-black text-slate-300 hover:text-rose-400 transition-colors uppercase tracking-widest"
                >
                  清空记录
                </button>
             </div>
             <div className="flex overflow-x-auto gap-5 pb-6 no-scrollbar snap-x scroll-smooth">
                {recentApps.map(app => (
                  <a 
                    key={app.id}
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleAccessApp(app.id)}
                    className="snap-start flex-shrink-0 w-48 bg-white/60 hover:bg-white border-3 border-white p-5 rounded-[2rem] shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-500 group/recent"
                  >
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center p-2 border-2 border-white shadow-inner group-hover/recent:rotate-6 transition-transform">
                          {app.icon ? <img src={app.icon} alt="" className="w-full h-full object-contain" /> : <i className="fa-solid fa-rocket text-slate-300"></i>}
                       </div>
                       <div className="flex flex-col min-w-0">
                          <span className="text-xs font-black text-slate-800 truncate">{app.name}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase truncate">{app.category}</span>
                       </div>
                    </div>
                  </a>
                ))}
             </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 mb-10">
          <button 
            onClick={() => setSelectedCategory('全部')}
            className={`cat-chip px-10 py-4 rounded-[1.5rem] text-sm font-black transition-all border-3 ${selectedCategory === '全部' ? 'bg-slate-800 text-white border-slate-800 shadow-2xl scale-105' : 'bg-white text-slate-500 border-slate-100 hover:border-[#4D96FF] shadow-sm'}`}
          >
            全部
          </button>
          {categories.map(cat => (
            <div key={cat} className="relative group/cat shrink-0">
              <button 
                onClick={() => setSelectedCategory(cat)}
                className={`cat-chip px-10 py-4 rounded-[1.5rem] text-sm font-black transition-all border-3 ${selectedCategory === cat ? 'bg-[#4D96FF] text-white border-[#4D96FF] shadow-xl shadow-[#4D96FF]/20 scale-105' : 'bg-white text-slate-500 border-slate-100 hover:border-[#4D96FF] shadow-sm'}`}
              >
                {cat}
              </button>
              {isEditMode && isAdmin && cat !== '其他' && (
                <button 
                  onClick={() => handleDeleteCategory(cat)}
                  className="absolute -top-3 -right-3 w-8 h-8 bg-[#FF6B6B] text-white rounded-full flex items-center justify-center opacity-0 group-hover/cat:opacity-100 transition-all shadow-xl z-30 transform hover:scale-110 active:scale-90"
                >
                  <i className="fa-solid fa-times text-[10px]"></i>
                </button>
              )}
            </div>
          ))}
          {isEditMode && isAdmin && (
            <div className="flex items-center gap-2">
              {isAddingCategory ? (
                <div className="flex items-center gap-2 animate-in slide-in-from-left-2 duration-300">
                  <input 
                    autoFocus
                    type="text" 
                    className="px-6 py-4 rounded-[1.5rem] text-sm font-bold border-3 border-[#6BCB77] bg-white focus:outline-none shadow-lg w-40"
                    placeholder="分类名..."
                    value={newCategoryInput}
                    onChange={e => setNewCategoryInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleConfirmAddCategory()}
                  />
                  <button onClick={handleConfirmAddCategory} className="w-12 h-12 rounded-2xl bg-[#6BCB77] text-white flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform"><i className="fa-solid fa-check"></i></button>
                  <button onClick={() => setIsAddingCategory(false)} className="w-12 h-12 rounded-2xl bg-slate-200 text-slate-500 flex items-center justify-center transform hover:scale-110 transition-transform"><i className="fa-solid fa-xmark"></i></button>
                </div>
              ) : (
                <button 
                  onClick={() => setIsAddingCategory(true)}
                  className="cat-chip px-8 py-4 rounded-[1.5rem] text-sm font-black bg-white text-[#6BCB77] border-3 border-dashed border-[#6BCB77] hover:bg-[#6BCB77] hover:text-white transition-all flex items-center shadow-sm"
                >
                  <i className="fa-solid fa-plus-circle mr-3"></i>创建新分类
                </button>
              )}
            </div>
          )}
        </div>

        {filteredApps.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
            {filteredApps.map((app, index) => (
              <AppCard 
                key={app.id} 
                app={app} 
                index={index}
                isEditMode={isEditMode}
                userCredential={currentUser?.userCredentials?.[app.id]} 
                onEdit={handleEditApp} 
                onDelete={handleDeleteApp} 
                onDragStart={onDragStart}
                onDragOver={onDragOver}
                onDragEnd={onDragEnd}
                onAccess={() => handleAccessApp(app.id)} 
                isDragging={draggedItemIndex === index}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-40 bg-white/50 rounded-[4rem] border-4 border-dashed border-white shadow-inner">
            <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mb-8 shadow-2xl transform hover:scale-110 transition-transform">
              <i className="fa-solid fa-ghost text-[#4D96FF] text-5xl"></i>
            </div>
            <p className="text-slate-400 font-black text-2xl uppercase tracking-[0.2em]">暂无授权资产</p>
          </div>
        )}
      </main>

      <footer className="py-16 mt-auto border-t-3 border-slate-100 bg-white/30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-10 text-center">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <div className="w-10 h-10 bg-[#4D96FF] rounded-xl flex items-center justify-center shadow-lg">
                 <i className="fa-solid fa-shield-cat text-white text-lg"></i>
              </div>
              <span className="text-2xl font-black text-slate-800 tracking-tighter uppercase">天极智汇导航工作台</span>
            </div>
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">© 2024 天极实验室 · 智慧生产力工作台导航中心</p>
        </div>
      </footer>

      <AppModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingApp(null); }} 
        onSave={handleSaveApp} 
        editingApp={editingApp}
        availableCategories={categories}
      />

      {isUserMgmtOpen && (
        <ManagementCenterModal 
          isOpen={isUserMgmtOpen}
          onClose={() => setIsUserMgmtOpen(false)}
          users={users}
          setUsers={setUsers}
          apps={apps}
          onAddMockUsers={handleAddMockUsers}
        />
      )}
    </div>
  );
};

const ManagementCenterModal: React.FC<{
  isOpen: boolean, 
  onClose: () => void, 
  users: User[], 
  setUsers: (users: User[]) => void,
  apps: AppEntry[],
  onAddMockUsers: () => void
}> = ({ onClose, users, setUsers, apps, onAddMockUsers }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'apps'>('users');
  const [newUser, setNewUser] = useState({ username: '', password: '' });

  const handleAddUser = () => {
    if (!newUser.username || !newUser.password) return;
    const user: User = {
      id: Date.now().toString(),
      username: newUser.username,
      password: newUser.password,
      role: 'user',
      assignedAppIds: [],
      userCredentials: {}
    };
    setUsers([...users, user]);
    setNewUser({ username: '', password: '' });
  };

  const handleUpdatePassword = (userId: string, newPassword: string) => {
    setUsers(users.map(u => u.id === userId ? { ...u, password: newPassword } : u));
  };

  const handleUpdateUserCredential = (userId: string, appId: string, field: keyof Credential, value: string) => {
    setUsers(users.map(u => {
      if (u.id === userId) {
        const currentCreds = u.userCredentials || {};
        const cred = currentCreds[appId] || { username: '', password: '' };
        return {
          ...u,
          userCredentials: {
            ...currentCreds,
            [appId]: { ...cred, [field]: value }
          }
        };
      }
      return u;
    }));
  };

  const handleToggleApp = (userId: string, appId: string) => {
    setUsers(users.map(u => {
      if (u.id === userId) {
        const hasApp = (u.assignedAppIds || []).includes(appId);
        const nextIds = hasApp 
          ? (u.assignedAppIds || []).filter(id => id !== appId) 
          : [...(u.assignedAppIds || []), appId];
        
        return { ...u, assignedAppIds: nextIds };
      }
      return u;
    }));
  };

  const handleDeleteUser = (userId: string) => {
    if (userId.startsWith('admin')) return;
    if (window.confirm('确定要彻底删除此用户账号吗？')) {
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-xl" onClick={onClose}></div>
      <div className="relative bg-white rounded-[3.5rem] w-full max-w-6xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col border-4 border-white animate-in zoom-in-95 duration-300">
        <div className="p-10 border-b border-slate-100 shrink-0">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-4xl font-black text-slate-800 tracking-tighter">全域管理控制台</h2>
              <p className="text-[10px] font-black text-[#4D96FF] uppercase tracking-[0.3em] mt-2">天极智汇工作台 · 资产授权与“一人一密”私有化体系</p>
            </div>
            <div className="flex gap-4">
              <button onClick={onAddMockUsers} className="px-6 py-3 rounded-2xl bg-indigo-50 text-indigo-600 font-black text-xs hover:bg-indigo-100 transition-colors flex items-center gap-2 border-2 border-indigo-100">
                 <i className="fa-solid fa-user-plus"></i> 一键同步模拟凭证
              </button>
              <button onClick={onClose} className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition-all">
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>
          </div>

          <div className="flex bg-slate-100 p-2 rounded-[2rem] border-2 border-white shadow-inner max-w-md">
            <button 
              onClick={() => setActiveTab('users')}
              className={`flex-1 px-8 py-3 rounded-[1.5rem] text-[11px] font-black transition-all flex items-center justify-center gap-2 ${activeTab === 'users' ? 'bg-white text-[#4D96FF] shadow-lg' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <i className="fa-solid fa-users"></i> 按用户配置
            </button>
            <button 
              onClick={() => setActiveTab('apps')}
              className={`flex-1 px-8 py-3 rounded-[1.5rem] text-[11px] font-black transition-all flex items-center justify-center gap-2 ${activeTab === 'apps' ? 'bg-white text-[#4D96FF] shadow-lg' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <i className="fa-solid fa-cubes"></i> 按应用核查
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-10 no-scrollbar bg-[#F8F9FA]">
          {activeTab === 'users' ? (
            <div className="space-y-10">
              <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-50 shadow-inner space-y-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-3">
                   <span className="w-2 h-2 rounded-full bg-[#4D96FF]"></span> 注册新成员
                </h3>
                <div className="flex flex-wrap gap-4">
                  <input 
                    type="text" placeholder="成员姓名/ID" 
                    className="flex-1 min-w-[200px] px-6 py-4 rounded-2xl border-2 border-slate-100 text-sm font-bold shadow-sm focus:border-[#4D96FF] focus:outline-none transition-all"
                    value={newUser.username}
                    onChange={e => setNewUser({ ...newUser, username: e.target.value })}
                  />
                  <input 
                    type="text" placeholder="设置其初始登录密码" 
                    className="flex-1 min-w-[200px] px-6 py-4 rounded-2xl border-2 border-slate-100 text-sm font-bold shadow-sm focus:border-[#4D96FF] focus:outline-none transition-all"
                    value={newUser.password}
                    onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                  />
                  <Button onClick={handleAddUser} className="rounded-2xl px-12 py-4 shadow-xl border-none bg-[#4D96FF] text-white hover:scale-105">确认加入</Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-8">
                {users.map(user => (
                  <div key={user.id} className="bento-card p-8 rounded-[3rem] border border-slate-100 flex flex-col xl:flex-row gap-10 hover:border-[#4D96FF]/30 transition-all bg-white shadow-xl shadow-slate-200/50">
                    <div className="w-full xl:w-1/4 shrink-0 border-r-2 border-slate-50 pr-6">
                      <div className="flex items-center gap-4 mb-6">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl shadow-lg ${user.role === 'admin' ? 'bg-slate-800' : 'bg-[#4D96FF]'}`}>
                          <i className={`fa-solid ${user.role === 'admin' ? 'fa-user-gear' : 'fa-user-tie'}`}></i>
                        </div>
                        <div className="flex flex-col">
                           <span className="text-xl font-black text-slate-800 tracking-tight">{user.username}</span>
                           <span className={`text-[10px] font-black uppercase ${user.role === 'admin' ? 'text-indigo-500' : 'text-emerald-500'}`}>{user.role === 'admin' ? 'Administrator' : 'Access Member'}</span>
                        </div>
                      </div>
                      <div className="bg-slate-50 p-6 rounded-[2rem] mb-4 space-y-4 border border-slate-100 shadow-inner">
                        <div className="space-y-1">
                           <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">登录凭证</label>
                           <input 
                             type="text" value={user.password}
                             onChange={(e) => handleUpdatePassword(user.id, e.target.value)}
                             className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs font-black text-slate-800 focus:border-[#4D96FF] focus:outline-none transition-all shadow-sm"
                           />
                        </div>
                        <div className="flex justify-between items-center text-[10px] font-bold">
                           <span className="text-slate-400 uppercase">授权资产数:</span>
                           <span className="text-[#4D96FF] font-black">{(user.assignedAppIds || []).length} 项</span>
                        </div>
                      </div>
                      {user.role !== 'admin' && (
                        <button onClick={() => handleDeleteUser(user.id)} className="w-full py-4 rounded-2xl text-[10px] font-black text-rose-500 bg-rose-50 hover:bg-rose-500 hover:text-white transition-all uppercase tracking-widest border-2 border-rose-100 hover:border-rose-500">移除该成员</button>
                      )}
                    </div>

                    <div className="flex-1">
                      <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-2">
                         <i className="fa-solid fa-key text-[#FFD93D]"></i> 成员专属资产与凭证库 (Personal Vault)
                      </h4>
                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-2 mb-6">
                           {apps.map(app => {
                             const isAssigned = (user.assignedAppIds || []).includes(app.id);
                             return (
                               <button 
                                 key={app.id} onClick={() => handleToggleApp(user.id, app.id)}
                                 className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all border-2 flex items-center gap-2 ${isAssigned ? 'bg-slate-800 text-white border-slate-800 shadow-md' : 'bg-white text-slate-400 border-slate-100 hover:border-slate-300'}`}
                               >
                                 <i className={`fa-solid ${isAssigned ? 'fa-check-circle' : 'fa-plus-circle'}`}></i>
                                 {app.name}
                               </button>
                             );
                           })}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           {apps.filter(app => (user.assignedAppIds || []).includes(app.id)).map(app => {
                             const cred = (user.userCredentials || {})[app.id] || { username: '', password: '' };
                             return (
                               <div key={app.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-3">
                                  <div className="flex items-center gap-3 mb-2">
                                     <div className="w-8 h-8 rounded-lg bg-white p-1 border border-slate-100 shadow-sm shrink-0">
                                        <img src={app.icon} alt={app.name} className="w-full h-full object-contain" />
                                     </div>
                                     <span className="text-xs font-black text-slate-700">{app.name} 专属凭证</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2">
                                     <input 
                                       type="text" placeholder="账号"
                                       className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-[11px] font-bold focus:border-[#4D96FF] outline-none"
                                       value={cred.username}
                                       onChange={(e) => handleUpdateUserCredential(user.id, app.id, 'username', e.target.value)}
                                     />
                                     <input 
                                       type="text" placeholder="密码"
                                       className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-[11px] font-bold focus:border-[#4D96FF] outline-none"
                                       value={cred.password}
                                       onChange={(e) => handleUpdateUserCredential(user.id, app.id, 'password', e.target.value)}
                                     />
                                  </div>
                               </div>
                             );
                           })}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8">
              {apps.map(app => {
                const assignedUsers = users.filter(u => (u.assignedAppIds || []).includes(app.id));
                return (
                  <div key={app.id} className="bg-white p-8 rounded-[3.5rem] border border-slate-100 flex flex-col md:flex-row gap-10 hover:border-[#4D96FF]/30 transition-all shadow-xl shadow-slate-200/40 relative overflow-hidden">
                    <div className="w-full md:w-1/4 shrink-0 flex flex-col">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-[1.5rem] bg-slate-50 flex items-center justify-center p-3 border-2 border-white shadow-lg shrink-0">
                          {app.icon ? <img src={app.icon} alt={app.name} className="w-full h-full object-contain" /> : <i className="fa-solid fa-rocket text-2xl text-slate-300"></i>}
                        </div>
                        <div className="flex flex-col">
                           <h4 className="text-2xl font-black text-slate-800 tracking-tighter">{app.name}</h4>
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{app.category}</span>
                        </div>
                      </div>
                      <div className="bg-blue-50/50 p-6 rounded-[2rem] border border-blue-100">
                         <h5 className="text-[10px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-2 mb-2">
                            <i className="fa-solid fa-user-check"></i> 授权概况
                         </h5>
                         <p className="text-xs font-bold text-slate-600">该资产已分配给 <span className="text-blue-600 font-black">{assignedUsers.length}</span> 位成员，每人均持有独立加密凭证。</p>
                      </div>
                    </div>

                    <div className="flex-1">
                      <h5 className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-2">
                         <i className="fa-solid fa-list-check text-emerald-500"></i> 成员专属凭证详情 (Individual Credentials)
                      </h5>
                      {assignedUsers.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {assignedUsers.map(user => {
                            const cred = (user.userCredentials || {})[app.id] || { username: '', password: '' };
                            return (
                              <div key={user.id} className="bg-slate-50/70 p-5 rounded-[2rem] border border-slate-100 flex flex-col gap-3">
                                 <div className="flex items-center justify-between border-b border-slate-200/50 pb-2">
                                    <div className="flex items-center gap-2">
                                       <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[8px] text-white font-black">{user.username.charAt(0)}</div>
                                       <span className="text-xs font-black text-slate-800">{user.username}</span>
                                    </div>
                                    <span className="text-[8px] font-black text-emerald-500 uppercase tracking-tighter">Authorized</span>
                                 </div>
                                 <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                       <span className="text-[9px] font-bold text-slate-400 uppercase">私有账号</span>
                                       <input 
                                         type="text" value={cred.username}
                                         onChange={(e) => handleUpdateUserCredential(user.id, app.id, 'username', e.target.value)}
                                         className="bg-white border-2 border-transparent focus:border-[#4D96FF] rounded-lg px-3 py-1 text-[11px] font-black text-slate-700 w-32 outline-none shadow-sm"
                                       />
                                    </div>
                                    <div className="flex items-center justify-between">
                                       <span className="text-[9px] font-bold text-slate-400 uppercase">私有密码</span>
                                       <input 
                                         type="text" value={cred.password}
                                         onChange={(e) => handleUpdateUserCredential(user.id, app.id, 'password', e.target.value)}
                                         className="bg-white border-2 border-transparent focus:border-[#4D96FF] rounded-lg px-3 py-1 text-[11px] font-black text-slate-700 w-32 outline-none shadow-sm"
                                       />
                                    </div>
                                 </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="py-16 flex flex-col items-center justify-center bg-slate-50 rounded-[3rem] border-4 border-dashed border-white">
                           <i className="fa-solid fa-users-slash text-slate-200 text-4xl mb-4"></i>
                           <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">暂无授权成员</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-10 border-t border-slate-100 shrink-0 bg-white">
          <Button onClick={onClose} className="w-full rounded-2xl py-5 text-sm shadow-2xl shadow-slate-200 border-none bg-slate-800 text-white hover:bg-black transition-colors">
            确认并保存所有更改
          </Button>
        </div>
      </div>
    </div>
  );
};

export default App;

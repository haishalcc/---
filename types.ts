
export interface Credential {
  username: string;
  password: string;
}

export interface User {
  id: string;
  username: string;
  password: string;
  role: 'admin' | 'user';
  assignedAppIds: string[]; 
  // 新增：存储用户在特定应用下的私有凭证 { [appId]: { username, password } }
  userCredentials?: Record<string, Credential>;
}

export interface AppEntry {
  id: string;
  name: string;
  url: string;
  icon: string; 
  category: string;
  description: string;
  createdAt: number;
}

export interface AppState {
  apps: AppEntry[];
  searchQuery: string;
  selectedCategory: string;
  categories: string[];
  currentUser: User | null;
  users: User[];
}

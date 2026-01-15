
import { User, AppEntry } from './types';

export const INITIAL_CATEGORIES = ['工作', '社交', '娱乐', '工具', '购物', '金融', '其他'];

export const INITIAL_USERS: User[] = [
  {
    id: 'admin-1',
    username: 'admin',
    password: '123',
    role: 'admin',
    assignedAppIds: ['1', '2', '3', '4', '5'],
    userCredentials: {
      '1': { username: 'admin_gpt', password: 'admin_password' },
      '4': { username: 'admin_notion', password: 'admin_password' }
    }
  }
];

export const MOCK_USERS_POOL: User[] = [
  {
    id: 'user-mock-1',
    username: '产品经理-老王',
    password: '123',
    role: 'user',
    assignedAppIds: ['1', '4'],
    userCredentials: {
      '1': { username: 'laowang_ai', password: 'pw_wang_123' },
      '4': { username: 'wang_notion_pro', password: 'notion_wang_789' }
    }
  },
  {
    id: 'user-mock-2',
    username: '前端开发-小李',
    password: '123',
    role: 'user',
    assignedAppIds: ['1', '5'],
    userCredentials: {
      '1': { username: 'xiaoli_dev_ai', password: 'li_secret_456' },
      '5': { username: 'li_steam_gamer', password: 'steam_li_abc' }
    }
  }
];

export const MOCK_APPS_POOL: AppEntry[] = [
  {
    id: '6',
    name: 'Canva',
    url: 'https://www.canva.com',
    icon: 'https://www.canva.com/favicon.ico',
    category: '工作',
    description: '人人都能上手的在线设计平台，海量模板一键出图。',
    createdAt: Date.now()
  },
  {
    id: '7',
    name: 'Spotify',
    url: 'https://www.spotify.com',
    icon: 'https://www.scdn.co/mirror/static/images/apple-touch-icon.png',
    category: '娱乐',
    description: '数百万首歌曲和播客，随时随地开启听觉盛宴。',
    createdAt: Date.now()
  }
];

export const INITIAL_APPS: AppEntry[] = [
  {
    id: '1',
    name: 'ChatGPT',
    url: 'https://chat.openai.com',
    icon: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg',
    category: '工具',
    description: '宇宙最强 AI 助手，你的私人智慧大脑。',
    createdAt: Date.now() - 100000
  },
  {
    id: '2',
    name: 'Bilibili',
    url: 'https://www.bilibili.com',
    icon: 'https://www.bilibili.com/favicon.ico',
    category: '娱乐',
    description: '这就是年轻人的生活方式，你喜欢的视频都在这里。',
    createdAt: Date.now() - 200000
  },
  {
    id: '3',
    name: '小红书',
    url: 'https://www.xiaohongshu.com',
    icon: 'https://static.xiaohongshu.com/fe_static/common/favicon.ico',
    category: '社交',
    description: '标记我的生活，发现真实、美好、多元的世界。',
    createdAt: Date.now() - 300000
  },
  {
    id: '4',
    name: 'Notion',
    url: 'https://www.notion.so',
    icon: 'https://www.notion.so/images/favicon.ico',
    category: '工作',
    description: '新一代全能笔记工具，把一切整理得井井有条。',
    createdAt: Date.now() - 400000
  },
  {
    id: '5',
    name: 'Steam',
    url: 'https://store.steampowered.com',
    icon: 'https://store.steampowered.com/favicon.ico',
    category: '娱乐',
    description: '终极游戏目的地，开启你的数字冒险。',
    createdAt: Date.now() - 500000
  }
];

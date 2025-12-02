import { ViewState } from './types';

export const APP_NAME = "未来日記";
export const APP_VERSION = "System 3.0";

export const INITIAL_ENTRIES = [
  {
    id: 'init-1',
    timestamp: Date.now() - 100000,
    timeString: new Date(Date.now() - 100000).toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit' }),
    content: "系统初始化完成... 正在连接因果律服务器...",
    type: 'FUTURE'
  }
];

export const NAV_ITEMS = [
  { id: ViewState.TIMELINE, label: '时间轴', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
  { id: ViewState.COMPOSE, label: '观测', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' },
  { id: ViewState.PROFILE, label: '状态', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
];
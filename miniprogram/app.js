// app.js — 全局应用入口
const themeManager = require('./utils/theme.js');

App({
  globalData: {
    version: '1.0.0',
    systemInfo: null,
    theme: 'light', // light | dark
  },

  onLaunch() {
    // 1. 系统信息
    try {
      this.globalData.systemInfo = wx.getSystemInfoSync();
    } catch (e) {
      console.error('[App] getSystemInfoSync failed', e);
    }

    // 2. 初始化主题（读取上次设置）
    const savedTheme = wx.getStorageSync('theme') || 'light';
    this.globalData.theme = savedTheme;
    themeManager.applyTheme(savedTheme);

    // 3. 数据迁移占位（未来字段升级时用）
    this.migrateDataIfNeeded();
  },

  /**
   * 切换主题，并通知所有页面刷新
   */
  toggleTheme(theme) {
    this.globalData.theme = theme;
    wx.setStorageSync('theme', theme);
    themeManager.applyTheme(theme);
    // 通知所有页面
    const pages = getCurrentPages();
    pages.forEach(page => {
      if (typeof page.onThemeChange === 'function') {
        page.onThemeChange(theme);
      }
    });
  },

  /**
   * 数据结构升级时的迁移钩子
   */
  migrateDataIfNeeded() {
    const dataVersion = wx.getStorageSync('dataVersion') || 0;
    const currentVersion = 1;
    if (dataVersion < currentVersion) {
      // 此处放升级逻辑
      wx.setStorageSync('dataVersion', currentVersion);
    }
  },
});

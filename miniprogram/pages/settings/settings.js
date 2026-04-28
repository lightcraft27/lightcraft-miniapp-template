// pages/settings/settings.js
const { withTheme } = require('../../utils/page-mixin.js');

Page(withTheme({
  data: {
    isDark: false,
    version: '1.0.0',
  },

  onLoad() {
    const app = getApp();
    this.setData({
      isDark: app.globalData.theme === 'dark',
      version: app.globalData.version,
    });
  },

  onToggleTheme(e) {
    const isDark = e.detail.value;
    const newTheme = isDark ? 'dark' : 'light';
    getApp().toggleTheme(newTheme);
    this.setData({ isDark });
  },

  onClearAll() {
    wx.showModal({
      title: '⚠️ 清空所有数据',
      content: '将删除所有待办（含归档），此操作不可恢复！',
      confirmColor: '#EF4444',
      confirmText: '确定清空',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('todos');
          wx.showToast({ title: '已清空', icon: 'success' });
        }
      },
    });
  },

  onAbout() {
    wx.showModal({
      title: '关于轻舟待办',
      content: '一个简单好用的待办清单小程序\n\n基于微信小程序原生框架开发\n模板项目：lightcraft-miniapp-template',
      showCancel: false,
    });
  },
}));

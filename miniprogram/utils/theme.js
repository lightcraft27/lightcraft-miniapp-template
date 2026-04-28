// utils/theme.js — 主题管理
//
// 通过 page class 切换 light/dark，wxss 用 CSS 变量响应

let currentTheme = 'light';

/**
 * 应用主题到当前所有 page
 * 注意：小程序不支持直接给 page 添加 class，
 * 我们通过给 BehaviorMixin 在 onShow 时设置 data.theme 实现
 */
function applyTheme(theme) {
  currentTheme = theme;
  // tabBar 也跟着切换
  if (theme === 'dark') {
    wx.setTabBarStyle && wx.setTabBarStyle({
      backgroundColor: '#1E293B',
      borderStyle: 'black',
      color: '#94A3B8',
      selectedColor: '#5DA3F5',
    });
    wx.setNavigationBarColor && wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#1E293B',
    });
  } else {
    wx.setTabBarStyle && wx.setTabBarStyle({
      backgroundColor: '#FFFFFF',
      borderStyle: 'black',
      color: '#999999',
      selectedColor: '#4A90E2',
    });
    wx.setNavigationBarColor && wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#4A90E2',
    });
  }
}

function getCurrent() {
  return currentTheme;
}

module.exports = {
  applyTheme,
  getCurrent,
};

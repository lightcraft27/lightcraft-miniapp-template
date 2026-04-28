// utils/page-mixin.js — 公共页面 Behavior（每个页面引入即可获得主题响应）

const themeManager = require('./theme.js');

const themeBehavior = Behavior({
  data: {
    theme: 'light',
    pageClass: '',
  },
  lifetimes: {},
  methods: {
    /** 由 App.toggleTheme 调用 */
    onThemeChange(theme) {
      this.setData({
        theme,
        pageClass: theme === 'dark' ? 'theme-dark' : '',
      });
    },
  },
});

/**
 * 给 Page 注入主题相关的初始化
 */
function withTheme(pageOptions) {
  const userOnLoad = pageOptions.onLoad;
  const userOnShow = pageOptions.onShow;

  pageOptions.data = pageOptions.data || {};
  pageOptions.data.theme = 'light';
  pageOptions.data.pageClass = '';

  pageOptions.onLoad = function (options) {
    const theme = themeManager.getCurrent();
    this.setData({ theme, pageClass: theme === 'dark' ? 'theme-dark' : '' });
    if (typeof userOnLoad === 'function') userOnLoad.call(this, options);
  };

  pageOptions.onShow = function () {
    // 每次回到页面都同步一次最新主题
    const theme = themeManager.getCurrent();
    this.setData({ theme, pageClass: theme === 'dark' ? 'theme-dark' : '' });
    if (typeof userOnShow === 'function') userOnShow.call(this);
  };

  pageOptions.onThemeChange = function (theme) {
    this.setData({ theme, pageClass: theme === 'dark' ? 'theme-dark' : '' });
  };

  return pageOptions;
}

module.exports = { withTheme, themeBehavior };

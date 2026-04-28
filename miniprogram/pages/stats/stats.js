// pages/stats/stats.js — 统计页
const store = require('../../utils/store.js');
const { withTheme } = require('../../utils/page-mixin.js');

Page(withTheme({
  data: {
    stats: null,
    categoryList: [],
    completionRate: 0,
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const stats = store.getStats();
    const categoryList = Object.entries(stats.byCategory)
      .map(([key, val]) => ({
        key,
        ...val,
        percent: val.total === 0 ? 0 : Math.round(val.done / val.total * 100),
      }))
      .filter(c => c.total > 0)
      .sort((a, b) => b.total - a.total);
    const completionRate = stats.totalActive === 0 ? 0
      : Math.round(stats.totalDone / stats.totalActive * 100);
    this.setData({ stats, categoryList, completionRate });
  },
}));

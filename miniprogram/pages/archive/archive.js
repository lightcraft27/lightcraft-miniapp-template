// pages/archive/archive.js
const store = require('../../utils/store.js');
const format = require('../../utils/format.js');
const { withTheme } = require('../../utils/page-mixin.js');

Page(withTheme({
  data: {
    list: [],
    isEmpty: false,
  },

  onShow() { this.refresh(); },

  refresh() {
    const list = store.getArchived().map(t => ({
      ...t,
      _categoryEmoji: (store.CATEGORIES.find(c => c.value === t.category) || {}).emoji || '📌',
      _doneStr: t.doneAt ? format.friendlyDate(t.doneAt) : '',
    }));
    this.setData({ list, isEmpty: list.length === 0 });
  },

  onUnarchive(e) {
    store.unarchive(e.currentTarget.dataset.id);
    wx.showToast({ title: '已恢复', icon: 'success', duration: 800 });
    this.refresh();
  },

  onDelete(e) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认删除',
      content: '彻底删除后不可恢复',
      confirmColor: '#EF4444',
      success: (res) => {
        if (res.confirm) {
          store.remove(id);
          this.refresh();
        }
      },
    });
  },

  onClearAll() {
    if (this.data.isEmpty) return;
    wx.showModal({
      title: '清空所有归档',
      content: `共 ${this.data.list.length} 条，清空后不可恢复`,
      confirmColor: '#EF4444',
      success: (res) => {
        if (res.confirm) {
          store.clearArchived();
          this.refresh();
        }
      },
    });
  },
}));

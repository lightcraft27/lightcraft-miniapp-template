// pages/index/index.js — 待办列表
const store = require('../../utils/store.js');
const format = require('../../utils/format.js');
const { withTheme } = require('../../utils/page-mixin.js');

Page(withTheme({
  data: {
    todos: [],
    filterCategory: 'all', // all | work | life | shopping | study | other
    filterDone: 'all',     // all | done | undone
    categories: store.CATEGORIES,
    showFilter: false,
    swipeId: '',           // 当前左滑展开的 todo id
    isEmpty: false,
  },

  onShow() {
    this.refresh();
  },

  /** 重新读取数据并应用过滤 */
  refresh() {
    const all = store.getActive();
    const { filterCategory, filterDone } = this.data;
    const filtered = all.filter(t => {
      if (filterCategory !== 'all' && t.category !== filterCategory) return false;
      if (filterDone === 'done' && !t.done) return false;
      if (filterDone === 'undone' && t.done) return false;
      return true;
    }).map(t => ({
      ...t,
      _categoryEmoji: (store.CATEGORIES.find(c => c.value === t.category) || {}).emoji || '📌',
      _priorityColor: (store.PRIORITIES.find(p => p.value === t.priority) || {}).color || '#999',
      _dueLabel:      t.dueDate ? format.friendlyDate(t.dueDate) : '',
      _isOverdue:     !t.done && format.isOverdue(t.dueDate),
    }));
    this.setData({ todos: filtered, isEmpty: filtered.length === 0 });
  },

  /** 切换完成 */
  onToggleDone(e) {
    const { id } = e.currentTarget.dataset;
    store.toggleDone(id);
    wx.vibrateShort({ type: 'light' });
    this.refresh();
  },

  /** 左滑：展开操作菜单 */
  onTouchStart(e) {
    this._touchStartX = e.touches[0].clientX;
    this._touchId = e.currentTarget.dataset.id;
  },

  onTouchEnd(e) {
    if (!this._touchStartX) return;
    const endX = e.changedTouches[0].clientX;
    const diff = this._touchStartX - endX;
    if (diff > 60) {
      this.setData({ swipeId: this._touchId });
    } else if (diff < -60) {
      this.setData({ swipeId: '' });
    }
    this._touchStartX = null;
  },

  /** 关闭左滑（点击遮罩） */
  onCloseSwipe() {
    if (this.data.swipeId) this.setData({ swipeId: '' });
  },

  /** 点击编辑 */
  onEdit(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/add/add?id=${id}` });
  },

  /** 归档 */
  onArchive(e) {
    const { id } = e.currentTarget.dataset;
    store.archive(id);
    this.setData({ swipeId: '' });
    wx.showToast({ title: '已归档', icon: 'success', duration: 1200 });
    this.refresh();
  },

  /** 删除 */
  onDelete(e) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认删除',
      content: '删除后不可恢复，是否继续？',
      confirmColor: '#EF4444',
      success: (res) => {
        if (res.confirm) {
          store.remove(id);
          this.setData({ swipeId: '' });
          this.refresh();
        }
      },
    });
  },

  /** 点击新增 FAB */
  onAdd() {
    wx.navigateTo({ url: '/pages/add/add' });
  },

  /** 切换分类筛选 */
  onFilterCategory(e) {
    this.setData({ filterCategory: e.currentTarget.dataset.value }, () => this.refresh());
  },

  /** 切换完成筛选 */
  onFilterDone(e) {
    this.setData({ filterDone: e.currentTarget.dataset.value }, () => this.refresh());
  },

  /** 展开/收起筛选面板 */
  toggleFilter() {
    this.setData({ showFilter: !this.data.showFilter });
  },

  onShareAppMessage() {
    return { title: '轻舟待办 — 把每一天过得有条理', path: '/pages/index/index' };
  },
}));

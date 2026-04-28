// pages/add/add.js — 添加/编辑待办
const store = require('../../utils/store.js');
const format = require('../../utils/format.js');
const { withTheme } = require('../../utils/page-mixin.js');

Page(withTheme({
  data: {
    isEdit: false,
    id: '',
    title: '',
    category: 'work',
    priority: 'mid',
    dueDate: 0,
    dueDateStr: '',
    categories: store.CATEGORIES,
    priorities: store.PRIORITIES,
  },

  onLoad(options) {
    if (options.id) {
      const todo = store.getAll().find(t => t.id === options.id);
      if (todo) {
        this.setData({
          isEdit: true,
          id: todo.id,
          title: todo.title,
          category: todo.category,
          priority: todo.priority,
          dueDate: todo.dueDate,
          dueDateStr: todo.dueDate ? format.toDateStr(todo.dueDate) : '',
        });
        wx.setNavigationBarTitle({ title: '编辑待办' });
      }
    } else {
      wx.setNavigationBarTitle({ title: '新建待办' });
    }
  },

  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },

  onCategoryTap(e) {
    this.setData({ category: e.currentTarget.dataset.value });
  },

  onPriorityTap(e) {
    this.setData({ priority: e.currentTarget.dataset.value });
  },

  onDateChange(e) {
    const dateStr = e.detail.value;
    this.setData({
      dueDateStr: dateStr,
      dueDate: format.fromDateStr(dateStr),
    });
  },

  onClearDate() {
    this.setData({ dueDate: 0, dueDateStr: '' });
  },

  onSave() {
    const { isEdit, id, title, category, priority, dueDate } = this.data;

    if (!title.trim()) {
      wx.showToast({ title: '请输入待办内容', icon: 'none' });
      return;
    }

    if (isEdit) {
      store.update(id, { title: title.trim(), category, priority, dueDate });
    } else {
      store.add({ title: title.trim(), category, priority, dueDate });
    }
    wx.vibrateShort({ type: 'light' });
    wx.showToast({ title: isEdit ? '已更新' : '已添加', icon: 'success', duration: 800 });
    setTimeout(() => wx.navigateBack(), 600);
  },

  onDelete() {
    if (!this.data.isEdit) return;
    wx.showModal({
      title: '确认删除',
      content: '删除后不可恢复，是否继续？',
      confirmColor: '#EF4444',
      success: (res) => {
        if (res.confirm) {
          store.remove(this.data.id);
          wx.navigateBack();
        }
      },
    });
  },
}));

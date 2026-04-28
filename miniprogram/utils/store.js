// utils/store.js — Todo 数据存储层（基于 wx.storage）
//
// 数据结构：
// {
//   id:       string,    // 唯一 ID
//   title:    string,    // 待办内容
//   category: string,    // 分类: work | life | shopping | study | other
//   priority: string,    // 优先级: high | mid | low
//   dueDate:  number,    // 截止时间戳（毫秒，0 表示无）
//   done:     boolean,   // 是否完成
//   archived: boolean,   // 是否归档
//   createdAt:number,    // 创建时间戳
//   doneAt:   number,    // 完成时间戳（0 表示未完成）
// }

const STORAGE_KEY = 'todos';

const CATEGORIES = [
  { value: 'work',     label: '工作', emoji: '💼' },
  { value: 'life',     label: '生活', emoji: '🏠' },
  { value: 'shopping', label: '购物', emoji: '🛒' },
  { value: 'study',    label: '学习', emoji: '📚' },
  { value: 'other',    label: '其他', emoji: '📌' },
];

const PRIORITIES = [
  { value: 'high', label: '高', color: '#FF4D4F' },
  { value: 'mid',  label: '中', color: '#FAAD14' },
  { value: 'low',  label: '低', color: '#52C41A' },
];

/** 生成唯一 ID */
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** 读取所有 todos（含归档） */
function getAll() {
  return wx.getStorageSync(STORAGE_KEY) || [];
}

/** 持久化 */
function saveAll(todos) {
  wx.setStorageSync(STORAGE_KEY, todos);
}

/** 获取活跃（未归档）todos，按优先级+创建时间排序 */
function getActive() {
  const all = getAll();
  const priorityOrder = { high: 0, mid: 1, low: 2 };
  return all
    .filter(t => !t.archived)
    .sort((a, b) => {
      // 未完成在前
      if (a.done !== b.done) return a.done ? 1 : -1;
      // 优先级高在前
      const pDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (pDiff !== 0) return pDiff;
      // 截止时间近的在前（0 视为很远）
      const aDue = a.dueDate || Infinity;
      const bDue = b.dueDate || Infinity;
      if (aDue !== bDue) return aDue - bDue;
      // 创建时间新的在前
      return b.createdAt - a.createdAt;
    });
}

/** 获取归档的 todos */
function getArchived() {
  return getAll()
    .filter(t => t.archived)
    .sort((a, b) => (b.doneAt || b.createdAt) - (a.doneAt || a.createdAt));
}

/** 添加 todo */
function add(payload) {
  const all = getAll();
  const todo = {
    id: genId(),
    title: (payload.title || '').trim(),
    category: payload.category || 'other',
    priority: payload.priority || 'mid',
    dueDate: payload.dueDate || 0,
    done: false,
    archived: false,
    createdAt: Date.now(),
    doneAt: 0,
  };
  all.unshift(todo);
  saveAll(all);
  return todo;
}

/** 更新 todo */
function update(id, patch) {
  const all = getAll();
  const idx = all.findIndex(t => t.id === id);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...patch };
  saveAll(all);
  return all[idx];
}

/** 切换完成状态 */
function toggleDone(id) {
  const all = getAll();
  const idx = all.findIndex(t => t.id === id);
  if (idx === -1) return null;
  const t = all[idx];
  t.done = !t.done;
  t.doneAt = t.done ? Date.now() : 0;
  saveAll(all);
  return t;
}

/** 归档 todo */
function archive(id) {
  return update(id, { archived: true });
}

/** 取消归档 */
function unarchive(id) {
  return update(id, { archived: false });
}

/** 删除 todo */
function remove(id) {
  const all = getAll().filter(t => t.id !== id);
  saveAll(all);
}

/** 清空所有归档 */
function clearArchived() {
  const all = getAll().filter(t => !t.archived);
  saveAll(all);
}

/** 统计数据 */
function getStats() {
  const all = getAll();
  const active = all.filter(t => !t.archived);
  const archived = all.filter(t => t.archived);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayStartTs = todayStart.getTime();

  const weekStart = todayStartTs - 6 * 24 * 3600 * 1000;

  // 按分类统计
  const byCategory = {};
  CATEGORIES.forEach(c => byCategory[c.value] = { total: 0, done: 0, label: c.label, emoji: c.emoji });
  active.forEach(t => {
    const c = byCategory[t.category] || byCategory.other;
    c.total++;
    if (t.done) c.done++;
  });

  return {
    totalActive:    active.length,
    totalDone:      active.filter(t => t.done).length,
    totalUndone:    active.filter(t => !t.done).length,
    totalArchived:  archived.length,
    todayDone:      all.filter(t => t.doneAt >= todayStartTs).length,
    weekDone:       all.filter(t => t.doneAt >= weekStart).length,
    overdueCount:   active.filter(t => !t.done && t.dueDate > 0 && t.dueDate < Date.now()).length,
    highPriority:   active.filter(t => !t.done && t.priority === 'high').length,
    byCategory,
  };
}

module.exports = {
  CATEGORIES,
  PRIORITIES,
  getAll,
  getActive,
  getArchived,
  add,
  update,
  toggleDone,
  archive,
  unarchive,
  remove,
  clearArchived,
  getStats,
};

// utils/format.js — 格式化工具

/**
 * 格式化时间戳为友好的中文显示
 * @param {number} ts 毫秒时间戳
 * @returns {string}
 */
function friendlyDate(ts) {
  if (!ts) return '';
  const now = Date.now();
  const d = new Date(ts);
  const diff = ts - now;
  const dayMs = 24 * 3600 * 1000;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayStartTs = todayStart.getTime();

  const tomorrowStartTs = todayStartTs + dayMs;
  const dayAfterStartTs = todayStartTs + 2 * dayMs;
  const yesterdayStartTs = todayStartTs - dayMs;

  if (ts >= todayStartTs && ts < tomorrowStartTs) return '今天';
  if (ts >= tomorrowStartTs && ts < dayAfterStartTs) return '明天';
  if (ts >= yesterdayStartTs && ts < todayStartTs) return '昨天';

  const sameYear = d.getFullYear() === new Date().getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return sameYear ? `${m}月${day}日` : `${d.getFullYear()}/${m}/${day}`;
}

/**
 * 是否已逾期
 */
function isOverdue(ts) {
  if (!ts) return false;
  return ts < Date.now();
}

/**
 * 格式化为 yyyy-MM-dd
 */
function toDateStr(ts) {
  const d = new Date(ts);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/**
 * yyyy-MM-dd → 当日 23:59:59 的时间戳
 */
function fromDateStr(s) {
  if (!s) return 0;
  const d = new Date(s);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

module.exports = {
  friendlyDate,
  isOverdue,
  toDateStr,
  fromDateStr,
};

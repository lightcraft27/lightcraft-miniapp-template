#!/usr/bin/env node
/**
 * 成员管理 —— 基于 miniprogram-mp-ci
 *
 * 用法（纯位置参数）：
 *   npm run member <action> <wechatid> [remark]
 *
 * 示例：
 *   npm run member add-exp user1,user2,user3
 *   npm run member add-dev wytest34
 *   npm run member add-dev wytest34 前端开发
 *   npm run member del-exp zhangsan
 */

const mpCi = require('miniprogram-mp-ci');
const path = require('path');
const fs = require('fs');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const MP_ROOT = path.resolve(PROJECT_ROOT, 'miniprogram');

const ACTION_MAP = {
  'add-exp':     { api: 'add_experiencer',                 desc: '添加体验成员（体验版）' },
  'del-exp':     { api: 'delete_experiencer',              desc: '删除体验成员（体验版）' },
  'add-exp-dev': { api: 'add_experiencer_dev',             desc: '添加体验成员（开发版）' },
  'del-exp-dev': { api: 'delete_experiencer_dev',          desc: '删除体验成员（开发版）' },
  'add-dev':     { api: 'add_project_member_developer',    desc: '添加开发者' },
  'del-dev':     { api: 'delete_project_member_developer', desc: '删除开发者' },
  'add-op':      { api: 'add_project_member_operator',     desc: '添加运营者' },
  'del-op':      { api: 'delete_project_member_operator',  desc: '删除运营者' },
  'add-data':    { api: 'add_project_member_data',         desc: '添加数据分析者' },
  'del-data':    { api: 'delete_project_member_data',      desc: '删除数据分析者' },
};

const ERR_MAP = {
  '80601': '成员已存在',
  '80602': '成员不存在',
  '80603': '超出成员上限',
  '80604': '微信号不存在',
  '80605': '无法操作管理员',
};

function loadConfig() {
  const cfgPath = path.resolve(MP_ROOT, 'project.config.json');
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
  const appid = cfg.appid;
  const keyPath = path.resolve(PROJECT_ROOT, 'keys', `private.${appid}.key`);
  if (!fs.existsSync(keyPath)) {
    console.error(`\x1b[31m[member] 私钥文件不存在: keys/private.${appid}.key\x1b[0m`);
    process.exit(1);
  }
  return { appid, keyPath };
}

function showHelp() {
  console.log(`
\x1b[1mmember\x1b[0m — 成员管理

\x1b[36m用法：\x1b[0m
  npm run member <action> <wechatid> [remark]

\x1b[36maction：\x1b[0m
  add-exp      添加体验成员（体验版）     del-exp      删除
  add-exp-dev  添加体验成员（开发版）     del-exp-dev  删除
  add-dev      添加开发者                 del-dev      删除
  add-op       添加运营者                 del-op       删除
  add-data     添加数据分析者             del-data     删除

\x1b[36m示例：\x1b[0m
  npm run member add-exp user1,user2,user3
  npm run member add-dev wytest34 前端开发
`);
}

(async () => {
  const args = process.argv.slice(2);
  if (!args[0] || args[0] === 'help' || args[0] === '-h') { showHelp(); process.exit(0); }

  const actionKey = args[0];
  const rawIds = args[1];
  const remark = args[2] || '';

  if (!rawIds) {
    console.error('\x1b[31m[member] 用法: npm run member <action> <wechatid>\x1b[0m');
    console.error('  可用 action:', Object.keys(ACTION_MAP).join(' '));
    process.exit(1);
  }

  const entry = ACTION_MAP[actionKey];
  if (!entry) {
    console.error(`\x1b[31m[member] 未知 action: ${actionKey}\x1b[0m`);
    console.error('  可用:', Object.keys(ACTION_MAP).join(' '));
    process.exit(1);
  }

  const { api, desc } = entry;
  const { appid, keyPath } = loadConfig();
  const ids = rawIds.split(',').map(s => s.trim()).filter(Boolean);
  const memberList = ids.map(id => ({ wechatid: id, remark }));

  console.log(`\x1b[36m[member]\x1b[0m ${desc}`);
  console.log(`\x1b[36m[member]\x1b[0m appid  : ${appid}`);
  console.log(`\x1b[36m[member]\x1b[0m 成员   : ${ids.join(', ')}`);
  if (remark) console.log(`\x1b[36m[member]\x1b[0m 备注   : ${remark}`);

  const project = new mpCi.Project({
    appid,
    type: 'miniProgram',
    projectPath: MP_ROOT,
    privateKeyPath: keyPath,
    ignores: ['node_modules/**/*'],
  });

  try {
    const result = await mpCi.manageProjectMember({
      project,
      action: api,
      robot: 1,
      member_list: memberList,
    });
    if (result && result.errCode !== 0) {
      const hint = ERR_MAP[String(result.errCode)] || result.errMsg || '';
      console.error(`\n\x1b[31m[member] 失败: ${hint} (errCode=${result.errCode})\x1b[0m`);
      process.exit(1);
    }
    console.log(`\n\x1b[32m[member] ✅ 成功！管理员微信收到确认消息后生效\x1b[0m`);
  } catch (err) {
    console.error(`\n\x1b[31m[member] 失败:\x1b[0m`, err.message || err);
    process.exit(1);
  }
})();

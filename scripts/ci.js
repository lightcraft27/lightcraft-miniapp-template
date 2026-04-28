#!/usr/bin/env node
/**
 * 小程序 CI 工具 —— 上传 / 预览 / SourceMap
 *
 * 用法：
 *   npm run upload    [-- --version 1.0.1 --desc "描述"]
 *   npm run preview   [-- --page pages/index/index]
 *   npm run sourcemap [-- --dest ./sm.zip]
 *
 * 配置读取：
 *   1. miniprogram/project.config.json 中的 appid
 *   2. keys/private.<appid>.key 私钥文件
 *
 * ⚠️ 凭证策略（方案B 硬编码 + .gitignore 保险）：
 *   - project.config.json 中的 appid 直接硬编码（公开信息，非敏感）
 *   - keys/private.*.key 文件被 .gitignore 忽略，不会进 git 历史
 *   - 提交前无需手动删除任何东西
 */

const ci = require('miniprogram-ci');
const path = require('path');
const fs = require('fs');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const MP_ROOT = path.resolve(PROJECT_ROOT, 'miniprogram');

// ── 解析参数 ────────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const key = argv[i].slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) { args[key] = next; i++; }
      else args[key] = true;
    }
  }
  return args;
}

// ── 加载项目配置 ─────────────────────────────────────────────────────────────
function loadConfig() {
  const cfgPath = path.resolve(MP_ROOT, 'project.config.json');
  if (!fs.existsSync(cfgPath)) {
    console.error('[ci] ❌ miniprogram/project.config.json 不存在');
    process.exit(1);
  }
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
  const appid = cfg.appid;
  if (!appid || appid.includes('TODO')) {
    console.error('[ci] ❌ project.config.json 中 appid 未配置');
    process.exit(1);
  }

  const keyPath = path.resolve(PROJECT_ROOT, 'keys', `private.${appid}.key`);
  if (!fs.existsSync(keyPath)) {
    console.error(`[ci] ❌ 私钥文件不存在: keys/private.${appid}.key`);
    console.error('[ci]    请到微信公众平台 → 开发管理 → 开发设置 → 小程序代码上传 → 下载私钥');
    console.error('[ci]    然后放到项目的 keys/ 目录下');
    process.exit(1);
  }

  return {
    appid,
    keyPath,
    projectPath: MP_ROOT,
    appName: cfg.projectname || 'miniapp',
  };
}

// ── 辅助函数 ────────────────────────────────────────────────────────────────
function hhmm() {
  const now = new Date();
  const bj = new Date(now.getTime() + 8 * 3600 * 1000);
  return `${String(bj.getUTCHours()).padStart(2,'0')}${String(bj.getUTCMinutes()).padStart(2,'0')}`;
}

function getGitBranch() {
  try {
    return require('child_process')
      .execSync('git rev-parse --abbrev-ref HEAD', { cwd: PROJECT_ROOT })
      .toString().trim();
  } catch { return ''; }
}

function getLastCommitMsg() {
  try {
    return require('child_process')
      .execSync('git log -1 --format=%s', { cwd: PROJECT_ROOT })
      .toString().trim();
  } catch { return ''; }
}

function resolveVersion(explicit) {
  if (explicit) return explicit;
  const branch = getGitBranch();
  return branch ? `${branch}_${hhmm()}` : `local_${hhmm()}`;
}

const COMPILE_SETTING = {
  es6: true,
  es7: true,
  minify: true,
  minifyJS: true,
  minifyWXML: true,
  minifyWXSS: true,
  autoPrefixWXSS: true,
  codeProtect: false,
};

function onProgress(task) {
  if (task._msg) process.stdout.write(`\r\x1b[36m[ci]\x1b[0m ${task._msg}`);
  if (task._status === 'done') process.stdout.write('\n');
}

// ── 命令 ─────────────────────────────────────────────────────────────────────
async function cmdUpload(args) {
  const { appid, keyPath, projectPath, appName } = loadConfig();
  const version = resolveVersion(args.version);
  const desc = args.desc || getLastCommitMsg() || `Upload ${new Date().toLocaleString('zh-CN')}`;
  const robot = Number(args.robot) || 1;

  console.log(`\x1b[36m[ci]\x1b[0m ── Upload: ${appName} ──`);
  console.log(`\x1b[36m[ci]\x1b[0m appid   : ${appid}`);
  console.log(`\x1b[36m[ci]\x1b[0m version : ${version}`);
  console.log(`\x1b[36m[ci]\x1b[0m desc    : ${desc}\n`);

  const project = new ci.Project({
    appid, type: 'miniProgram', projectPath, privateKeyPath: keyPath,
    ignores: ['node_modules/**/*'],
  });
  const result = await ci.upload({
    project, version, desc, robot,
    setting: COMPILE_SETTING,
    onProgressUpdate: onProgress,
  });

  console.log('\n\x1b[32m[ci] ✅ 上传成功\x1b[0m');
  if (result.subPackageInfo) {
    for (const pkg of result.subPackageInfo) {
      const kb = (pkg.size / 1024).toFixed(1);
      const label = pkg.name === '__FULL__' ? 'Total' : pkg.name === '__APP__' ? '主包' : `分包:${pkg.name}`;
      console.log(`     ${label}: ${kb} KB`);
    }
  }
}

async function cmdPreview(args) {
  const { appid, keyPath, projectPath, appName } = loadConfig();
  const desc = args.desc || getLastCommitMsg() || `Preview ${new Date().toLocaleString('zh-CN')}`;
  const qrDest = args['qr-dest'] || path.resolve(PROJECT_ROOT, 'preview.jpg');
  const robot = Number(args.robot) || 1;

  console.log(`\x1b[36m[ci]\x1b[0m ── Preview: ${appName} ──`);
  console.log(`\x1b[36m[ci]\x1b[0m qrcode  : ${qrDest}\n`);

  const project = new ci.Project({
    appid, type: 'miniProgram', projectPath, privateKeyPath: keyPath,
    ignores: ['node_modules/**/*'],
  });
  await ci.preview({
    project, desc, robot,
    setting: COMPILE_SETTING,
    qrcodeFormat: 'image',
    qrcodeOutputDest: qrDest,
    pagePath: args.page,
    searchQuery: args.query,
    onProgressUpdate: onProgress,
  });

  console.log(`\n\x1b[32m[ci] ✅ 预览二维码已保存: ${qrDest}\x1b[0m`);
}

async function cmdSourcemap(args) {
  const { appid, keyPath, projectPath, appName } = loadConfig();
  const dest = args.dest || path.resolve(PROJECT_ROOT, 'sourcemap.zip');
  const robot = Number(args.robot) || 1;

  console.log(`\x1b[36m[ci]\x1b[0m ── SourceMap: ${appName} ──`);
  const project = new ci.Project({
    appid, type: 'miniProgram', projectPath, privateKeyPath: keyPath,
    ignores: ['node_modules/**/*'],
  });
  await ci.getDevSourceMap({ project, robot, sourceMapSavePath: dest });
  console.log(`\n\x1b[32m[ci] ✅ SourceMap: ${dest}\x1b[0m`);
}

// ── Main ─────────────────────────────────────────────────────────────────────
const HELP = `
小程序 CI 工具

Usage:
  npm run upload     [-- --version 1.0.1 --desc "描述"]
  npm run preview    [-- --page pages/index/index --query "id=1"]
  npm run sourcemap  [-- --dest ./sm.zip]

Options:
  --version <v>    版本号（upload）
  --desc <d>       版本说明
  --robot <n>      CI 机器人编号 1-30，默认 1
  --page <path>    预览起始页（preview）
  --query <q>      预览页参数
  --qr-dest <p>    二维码输出路径
  --dest <p>       SourceMap 输出路径
`;

(async () => {
  const argv = process.argv.slice(2);
  const command = argv[0];
  const args = parseArgs(argv.slice(1));

  if (!command || command === '-h' || command === '--help') {
    console.log(HELP);
    process.exit(0);
  }

  const handlers = { upload: cmdUpload, preview: cmdPreview, sourcemap: cmdSourcemap };
  const handler = handlers[command];
  if (!handler) {
    console.error(`\x1b[31m[ci] 未知命令: ${command}\x1b[0m`);
    console.log(HELP);
    process.exit(1);
  }

  try {
    await handler(args);
  } catch (err) {
    console.error(`\n\x1b[31m[ci] ${command} 失败:\x1b[0m`, err.message || err);
    process.exit(1);
  }
})();

此目录存放小程序代码上传私钥。

格式：`private.<appid>.key`

⚠️ 真实私钥文件被 `.gitignore` 忽略，不会被提交到 git。

## 如何获取私钥

1. 登录微信公众平台 (https://mp.weixin.qq.com)
2. 进入「开发管理」→「开发设置」
3. 找到「小程序代码上传」区块
4. 点击「生成」或「重置」并下载 `private.<appid>.key`
5. 把下载的文件放到本目录

## 占位文件

`private.example.key` 是占位文件，说明此目录用途，不是真实凭证。

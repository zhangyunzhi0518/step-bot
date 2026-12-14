# 步数自动同步

## 主通道：Cloudflare Worker（每天 18:00 准点）
把 `worker.js` 贴进 Cloudflare Worker，设置 Cron Trigger `0 10 * * *`（UTC，等于北京 18:00）。

## 备用通道：GitHub Actions
`.github/workflows/run.yml` 每 2 小时跑一次，任意一次成功即写入 24500~25500 步。

## 参数
- 账号 / 密码 / 步数范围：`worker.js` 顶部 或 Actions 的 `CONFIG` secret
- 模板：`data.json`

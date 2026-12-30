# 更新主页

## 在 GitHub 网页换图

1. 打开准备更新的分支，进入 [art 文件夹](art/)。预览期间选择 `profile-redesign`。
2. 把新的透明 PNG 命名为 `character.png`。选择 **Add file → Upload files**，上传同名文件。
3. 确认路径为 `art/character.png`，选择直接提交到当前分支，点击 **Commit changes**。
4. 在 [Actions](https://github.com/MilkteaDoll/MilkteaDoll/actions) 查看 **Rebuild profile**。出现绿色对勾后，刷新当前分支的 README，查看电脑和手机两版便签。

工作流只写回触发它的分支，不创建 PR、不合并。预览分支不会改变正式主页。将来工作流进入 `main` 后，在 `main` 上换图才会更新正式主页。生成内容没有变化时不会多一次提交。

## 修改文字

编辑 [profile.json](profile.json) 并提交，也会触发自动生成。直接修改 README 或 SVG 会在下次构建时被覆盖。

| 字段 | 显示位置 |
| --- | --- |
| greeting | 便签标题。默认问候使用手绘像素字，其他文字会按可用字形切换字体 |
| banner | 横幅按顺序循环播放的短句，每句约 5 秒 |
| lines | 四行自我介绍，每行建议不超过 17 个汉字。用 `~~文字~~` 标记删除线 |
| status | msbao 旁的状态徽章，建议使用四个汉字 |
| project | msbao 卡片的两行说明，首行建议不超过 15 个汉字，次行建议不超过 21 个汉字 |
| signature | 页脚短句 |
| character | 角色名称、等级、区服和公会。保留游戏内的繁体字 |

手机窄屏和桌面版共用文案。想在本地预览时，可用 Node.js 20 或更新版本在仓库根目录执行 `node scripts/build.mjs`，无需安装依赖。

## 角色卡

角色资料来自 NEXON Open API 的台服角色快照，页面不会联网查询角色。只换图时，等级、区服和公会会保留。改资料请编辑 `profile.json` 中的 `character`。支持 112 × 240 和 96 × 96 的透明角色图，其他尺寸建议裁掉脚下多余的透明边缘。请勿提交原始查询文件或密钥。

## 贡献日历

每天台北时间 08:17 左右，[Refresh contributions](https://github.com/MilkteaDoll/MilkteaDoll/actions/workflows/contributions.yml) 会从 GitHub 读取近一年的贡献日历，更新统计区间、贡献总数、格子颜色和贪吃蛇路线。实际运行时间可能因排队推迟。统计以 GitHub 返回的贡献为准。

手动刷新时，打开上面的工作流，点击 **Run workflow**，选择 `main`，再点击 **Run workflow**。看到绿色对勾后刷新主页即可。

统计区间每天滚动，即使总数不变也可能产生一次机器人提交。同一天重复刷新，生成内容完全相同时会跳过提交。获取失败时保留上次成功的版本。

本地也可在已登录的 GitHub CLI 环境运行 `node scripts/refresh.mjs`。提交前请检查 `scripts/calendar.json` 中的每日汇总是否适合公开。

访客计数沿用原来的外部服务，收在折叠栏内。页面其余图片都在本仓库。

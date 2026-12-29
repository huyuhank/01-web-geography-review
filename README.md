# G11 Geography Final Review

这是一个纯静态网页复习工具，用于 G11 Geography 期末复习。直接用浏览器打开 `index.html` 即可使用，不需要安装依赖或启动服务器。

## 项目结构

```text
index.html          页面结构和学习模式入口
style.css           页面样式
game.js             刷题、错题、搜索、模拟考和本地进度逻辑
data/questions.js   题库数据
tools/              题库提取说明和维护记录
tmp/                临时 PDF 渲染图、浏览器缓存等本地生成文件
```

## 当前功能

- 单词卡速刷
- 小测
- 模拟考
- 地图标签训练
- 错题本
- 关键词搜索
- 无法识别题展示

学习进度保存在浏览器 `localStorage` 中，换浏览器或清理浏览器数据后会重置。

## 题库状态

已整理：

- Unit 1 Geography Skills
- Unit 2 The World
- Unit 5 North Africa, Southwest Asia, and Central Asia
- Unit 6 Africa South of the Sahara (Test A)
- Unit 7 South Asia (Test A)
- Unit 9 Southeast Asia / East Asia Review Pages
- Unit 10 Australia, Oceania, and Antarctica

未完整整理：

- Unit 3
- Unit 4
- Unit 6 后续版本 / Test B 仍需继续核对
- Unit 7 后续版本 / Test B 仍需继续核对

详细提取记录见 `tools/extract_notes.md`。

## 维护注意

- `tmp/` 是本地临时产物，不应提交或分享。
- `tmp/chrome-profile/` 可能包含浏览器历史、缓存、cookies 或登录元数据，不应进入版本控制。
- 修改 `data/questions.js` 后，建议运行：

```powershell
node --check data/questions.js
node --check game.js
node tools/validate_questions.js
```

## 维护交接

线上入口为 [地理复习系统](https://huyuhank.github.io/01-web-geography-review/)。仓库的默认分支为 main。请在仓库根目录启动本地静态服务，依次验证章节选择、答题、错题复习、进度保存和刷新恢复。

接手时先对照题库和页面代码检查图片引用，再处理目录调整。GitHub 版本的原始页面图在 `assets/pages/`。如果本地出现批量删除，先核对文件是否移动到了其他目录，避免将缺图版本推上线。下一轮优先核对上方列出的未完成单元。

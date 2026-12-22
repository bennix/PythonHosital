# 摸鱼医院 · Python 会诊版

[开始游戏](https://bennix.github.io/PythonHosital/) · [直接进入会诊](https://bennix.github.io/PythonHosital/#play)

从空院开始，购买地皮、建设诊室、安排医护人员。每个院区对应三周课程，完成四院共 300 个原创练习。网页提供中文和英文界面，进度保存在本机浏览器中。

## 游戏内运行 Python

在首页点「开始接诊」，进入游戏后点「编程练习」，也可从「课程」进入两行改错或综合编程病例。

- 「运行代码」或 Ctrl / ⌘ + Enter 会在本机浏览器执行编辑器里的代码。仅运行不会结算病例。
- 使用 `input()` 时按提示逐条输入并回车，按 EOF 结束输入。也可展开「输入数据」，每行预填一个值。部分浏览器的隐私模式只支持预填。
- 用 `print()` 查看输出。若只定义了函数，可勾选「运行时一并调用上面的示例」。
- 「测试病例」检查约定的函数与测试用例。「提交治疗」才进行正式会诊结算。两行改错需恰好修改两行。

运行器使用 MicroPython WebAssembly 和独立 Web Worker。单次运行超时为 4 秒，交互等待期间暂停执行超时计时。病例本身的限时挑战仍按实际时间计时。输出窗口保留约 4,096 个字符。运行环境支持常用 Python 语法和部分标准库，不提供 pip、Pandas、Requests 或联网访问。涉及第三方库的课程使用阅读、模拟数据和练习题。练习与判题均在浏览器内完成，适合作为课堂练习。

## 本地开发

使用 Python 3 构建并通过 localhost 预览。

```sh
python3 build.py
python3 -m http.server 8080 --bind 127.0.0.1 -d docs
```

打开 [本地首页](http://127.0.0.1:8080/)。首次访问时，浏览器可能自动刷新一次以启用交互输入。GitHub Pages 从 main 分支的 docs 目录发布。首页、样式、30 秒预览和静态素材保存在 docs 里。修改 src 下的游戏代码后，重新运行构建命令生成 docs/play.html。

MicroPython 的许可证与第三方声明见 [MICROPYTHON-LICENSE.txt](src/classroom/MICROPYTHON-LICENSE.txt)。

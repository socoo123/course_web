---
title: Python 实验工程：读出了两行，怎么会有零个字符？
lectureId: bridge04
kind: 编者先修桥接，非 Stanford 官方讲次
before: lec01
source: Python 软件基金会 · CPython v3.14.0 文档；Stanford CS336 第 1 讲与 A1 的环境说明。
license: 两行样本、诊断过程、脚本和图解为编者原创；文档许可及课程版本见页底。
status: 标准库微型实验，统计 UTF-8 原始字节、文本行和含换行的 Unicode 码点。不需要安装课程依赖。
---

# Python 实验工程：读出了两行，怎么会有零个字符？

你给两张标签做导入检查。第一张印着 `A你`，第二张印着 `B`，**每张后面都有一个换行**。同事发来脚本的结果：

```text
bytes=7   lines=2   code_points=0
```

文件还在，两行也认出来了。最后一项说，连换行都算上，竟然一个字符也没有。先别重装 Python。把样本写成一眼能看完的 `"A你\nB\n"`，再看两次统计共用了什么：

```python
with path.open("r", encoding="utf-8", newline="") as stream:
    lines = sum(1 for line in stream)
    points = sum(len(line) for line in stream)
```

这是有意保留故障的两行统计，`path` 指向样本。试着用手指当书签，做完第一个 `sum` 后别挪回去。[直接追踪书签](#/c/stanford-cs336-2026/lec/bridge04?v=notes&section=py-cursor)，或者先排除两个同样常见的误会：读错文件、数错单位。

## 1. 终端换了目录，究竟换了什么？

假设练习目录叫 `lab`。里面有 `tools/count.py` 和 `data/sample.txt`，另有一个已经建好的 `.venv`。脚本想打开 `data/sample.txt`。你在 `lab` 里能跑，换到 `tools` 里执行同一份脚本，突然找不到文件了。**把 Python 换回原来的，能修好吗？**

<style>
.rag-reel {margin:1.45em 0; padding:1.2em 0; border-block:1px solid rgb(var(--line)); scroll-margin-top:4.5rem; container-type:inline-size}
.rag-toolbar {display:flex; align-items:center; flex-wrap:wrap; gap:.65rem; margin-bottom:1rem}
.rag-toolbar strong {flex:1 1 12rem; text-wrap:balance}
.rag-toolbar button[type=reset] {min-height:44px}
.rag-controls,.rag-frames {display:grid; min-width:0}
.rag-reel .figure-open:focus-visible {outline:2px solid rgb(var(--course)); outline-offset:4px}
.rag-frames .study-figure > button > span {font-size:13px; line-height:1.5}
.rag-frames .study-figure > button > span > span:first-child {overflow-wrap:anywhere}
.rag-reel .rag-frames p {line-height:1.8; text-wrap:pretty}
.rag-reel .rag-frames figure img {border-radius:10px}
.rag-frames > div > p {align-self:center}
.rag-controls > div,.rag-frames > div {grid-area:1/1; display:grid; align-items:center; min-width:0}
.rag-controls > div {grid-template-columns:repeat(3,1fr); gap:.4rem}
.rag-controls :is(label,button) {display:grid; place-items:center; position:relative; min-width:4.5rem; min-height:2.75rem; border:1px solid rgb(var(--line-strong)); border-radius:7px; font-size:14px; color:rgb(var(--ink)); font-weight:500}
.rag-controls label:hover {background:rgb(var(--surface-2))}
.rag-controls label.rag-action {background:rgb(var(--ink)); color:rgb(var(--bg)); border-color:transparent; font-weight:600}
.rag-controls label.rag-action:hover {opacity:.88}
.rag-controls button:disabled {opacity:.45}
.rag-controls input {position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer}
.rag-controls label:has(:focus-visible) {outline:2px solid rgb(var(--course)); outline-offset:2px}
.rag-frames > div {grid-template-columns:54% minmax(0,1fr); gap:1.5rem}
.reading .rag-frames .study-figure {margin:0}
.reading .rag-frames .figure-open img {background:none; border:0}
.rag-frames p strong {display:block; margin-bottom:.55em}
@container (max-width:31rem) {
.rag-controls {width:100%}
.rag-frames > div {grid-template-columns:minmax(0,1fr); gap:.5rem; align-content:start}
.reading .rag-frames p {margin:.5em 0}
}
/* 步进与暂停都定格在指定帧。继续时从这一帧开始，控件、图和解说共用时钟。 */
.rag-reel :is(.rag-step,.rag-keys),.rag-reel:has(:checked) :is(.rag-overview,.rag-initial) {visibility:hidden}
.rag-reel:not(:has(:checked)) button[type=reset] {visibility:hidden}
.rag-reel:has([value^=hold]:checked) .rag-pause,.rag-reel:not(:has([value^=hold]:checked)) .rag-resume,
.rag-reel:has([value=again]:checked) .rag-again,.rag-reel:not(:has([value=again]:checked)) .rag-repeat {display:none}
@keyframes rag-run {from,to {visibility:visible}}
@keyframes rag-again {from,to {visibility:visible}}
@keyframes rag-still {from,to {visibility:visible}}
.rag-reel:has([value=again]:checked) {--take:rag-again}
.rag-reel:has([value^=hold]:checked) {--take:rag-still; --state:paused}
.rag-reel:has([value$="-2"]:checked) {--from:5s}
.rag-reel:has([value$="-3"]:checked) {--from:10s}
.rag-reel:has([value$="-4"]:checked) {--from:15s}
.rag-reel:has([value$="-5"]:checked) {--from:20s}
.rag-reel:has([value$="-6"]:checked) {--from:25s}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys) {animation:var(--take,rag-run) 5s step-end calc(var(--at) - var(--from,0s)) var(--state,running)}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys):last-child {animation-fill-mode:forwards}
.rag-reel:has(dialog[open]) :is(.rag-step,.rag-keys) {animation-play-state:paused}
@media (prefers-reduced-motion:no-preference) {
.rag-reel:has([value=start]:checked,[value^=run]:checked,[value=again]:checked,[value=repeat]:checked) .rag-frames .rag-step .figure-open img {animation:cs336-read-frame 280ms cubic-bezier(.19,1,.22,1) calc(var(--at) - var(--from,0s)) both}
@keyframes cs336-read-frame {from {clip-path:inset(0 0 3% 0);opacity:.75} to {clip-path:inset(0);opacity:1}}
}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
</style>

<form class="rag-reel" id="py-path" tabindex="-1" aria-labelledby="py-path-title">
<div class="rag-toolbar">
<strong id="py-path-title">谁在跑脚本？又从哪儿找文件？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="py-path-full" title="全图 · 两条路径分开查"><img src="assets/py-path.svg" width="480" height="409" alt="上方是启动命令选择的解释器；下方从 lab 找得到 data，而从 tools 出发会误找 tools 下的 data。" /></figure>
<p><strong>两条路径分开查</strong>解释器决定这次由哪个 Python 运行。工作目录决定相对文件名从哪儿算起。改一个，不会自动修好另一个。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="py-path-1" title="1 / 4　从练习目录出发"><img src="assets/py-path-1.svg" width="480" height="409" alt="命令 python 在示例中指向系统解释器，工作目录为 lab，从这里找 data 下的样本能打开。" /></figure>
<p><strong>从练习目录出发</strong>假定此时命令搜索路径先找到系统 Python。脚本只用标准库，所以即使用它，下面这条文件路径也能碰巧走对。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="py-path-2" title="2 / 4　改用环境里的解释器"><img src="assets/py-path-2.svg" width="480" height="409" alt="上方箭头转向项目环境的 Python，下方工作目录仍是 lab，样本仍在原处。" /></figure>
<p><strong>改用环境里的解释器</strong>显式选已有环境里的可执行文件，变的是解释器。拿相对路径读样本时，起点仍是工作目录，不是环境目录。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="py-path-3" title="3 / 4　只把工作目录换到 tools"><img src="assets/py-path-3.svg" width="480" height="409" alt="解释器保持不变，下方起点移到 tools，继续拼 data 会指向不存在的位置。" /></figure>
<p><strong>只把工作目录换到 tools</strong>仍指明同一个解释器。现在相对路径会去找 tools 下面的 data。脚本能启动，打开文件却会报 FileNotFoundError。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="py-path-4" title="4 / 4　给随脚本放置的数据固定起点"><img src="assets/py-path-4.svg" width="480" height="409" alt="从 count.py 所在的 tools 退到上一级 lab，再进入 data，回到原样本。" /></figure>
<p><strong>给随脚本放置的数据固定起点</strong>这个样本约定随项目放置。由脚本的位置退回练习根目录再拼文件名，就不依赖终端从哪里启动了。</p>
</div>
</div>
</form>

遇到 `ModuleNotFoundError`，先比**安装与运行是否用了同一个解释器**；遇到 `FileNotFoundError`，先看**工作目录和实际拼出的文件名**。如果工作目录下恰好也有一份同名文件，第二种错误甚至不会报异常。

<details>
<summary>用已有 Python 看清这次运行的位置，不必建环境</summary>

把这段放在图中的 `tools/count.py` 里。最后两行分别显示“相对终端”和“相对这份脚本的项目根目录”解析出的路径。

```python
from pathlib import Path
import sys

print(sys.executable, sys.version.split()[0])
print("venv:", sys.prefix != sys.base_prefix)
print("cwd:", Path.cwd())
print("from cwd:", Path("data/sample.txt").resolve())
root = Path(__file__).resolve().parents[1]
print("from script:", root / "data" / "sample.txt")
```

`parents[0]` 是 `tools`，`parents[1]` 是 `lab`。`resolve()` 默认可以显示尚不存在的目标路径，不等于打开成功。这里用的是普通脚本；交互环境不一定有 `__file__`。若输入应由使用者选择，就明确接收路径参数并说明相对谁解析，不要偷偷改成相对脚本。

虚拟环境默认有隔离的第三方包目录，既不是虚拟机，也不是运行陌生代码的安全沙箱。`sys.prefix != sys.base_prefix` 可识别正在使用的 `venv`；仅看提示符是否出现环境名不够。激活主要把可执行文件目录放到命令查找路径前面，**直接指定解释器也能使用环境**。

在独立的新练习目录里，`python3 -m venv .venv` 是创建方式，不是这次诊断的必要步骤。已有环境在 POSIX 上可直接用 `.venv/bin/python`，Windows 上通常是 `.venv\Scripts\python.exe`。确需用 pip 时，让同一解释器执行 `-m pip`。项目代码放在环境目录之外，不提交或搬运 `.venv`，按 Python 版本、依赖声明与锁文件重建。隔离不能保证两次安装解析出同一批包。

课程 A1 仓库已有 `uv` 工程约定。进入作业时用它原有的流程，不再叠一套项目环境。

</details>

## 2. 两个标签，为什么有 5 格文字、7 格字节？

先把两个换行也摆到桌面。`A`、`你`、`\n`、`B`、`\n`，是五个 **Unicode 码点**。写进 UTF-8 文件，`你` 一个码点占三个字节，另外四个各占一个字节。总共七个字节。

**只想预览前两个字，取前两个字节行不行？**

<form class="rag-reel" id="py-bytes" tabindex="-1" aria-labelledby="py-bytes-title">
<div class="rag-toolbar">
<strong id="py-bytes-title">一刀切在「你」的中间</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-4" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-4" />继续</label><label><input type="radio" name="seek" value="hold-5" />下一步</label></div>
<div class="rag-keys" style="--at:20s"><label><input type="radio" name="seek" value="hold-4" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="py-bytes-full" title="全图 · 上排五个码点，下排七个字节"><img src="assets/py-bytes.svg" width="480" height="406" alt="A 对应 65，你对应 228、189、160，两个 LF 都是 10，B 是 66。三个字节要合成同一个你。" /></figure>
<p><strong>上排五个码点，下排七个字节</strong>图中 LF 表示一个换行，不是字母 L 和 F。每一格字节写十进制值。先找出「你」到底跨了几格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="py-bytes-1" title="1 / 5　按文字切，两格就够"><img src="assets/py-bytes-1.svg" width="480" height="406" alt="五个码点排成两行标签的顺序，取前两格正好是 A 和你。" /></figure>
<p><strong>按文字切，两格就够</strong>对字符串取前两项，得到两个完整码点。这里还没有决定它们存到文件里占几格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="py-bytes-2" title="2 / 5　编码后，「你」展开成三格"><img src="assets/py-bytes-2.svg" width="480" height="406" alt="你向下连到 228、189、160；A、两个换行和 B 各自只占一个字节。" /></figure>
<p><strong>编码后，「你」展开成三格</strong>先看第一行，1 + 3 + 1 = 5 字节。第二行再加 2 字节。现在要读完 A 和你，得拿到前四个字节。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="py-bytes-3" title="3 / 5　在第 2 个字节后切断"><img src="assets/py-bytes-3.svg" width="480" height="406" alt="切线落在 228 和 189 之间，左段只有 65、228，少了两个后续字节。" /></figure>
<p><strong>在第 2 个字节后切断</strong>左段最后的 228 只是一个三字节序列的开头。把这段当完整 UTF-8 解码，会抛出 UnicodeDecodeError。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="py-bytes-4" title="4 / 5　两段分别忽略错误"><img src="assets/py-bytes-4.svg" width="480" height="406" alt="左段丢掉 228，右段丢掉开头的 189 和 160，剩下 A、换行、B、换行。" /></figure>
<p><strong>两段分别忽略错误</strong>把两段各自用 ignore 解码再拼接，程序不报错了，却把整个「你」丢掉。两行都还在，码点只剩 4 个。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="py-bytes-5" title="5 / 5　先接回字节，再解码"><img src="assets/py-bytes-5.svg" width="480" height="406" alt="三格字节重新合到你，恢复五个码点，行尾仍各有一个 LF。" /></figure>
<p><strong>先接回字节，再解码</strong>小样本可以先把两段字节拼回去再解码。大文件可让文本流处理跨块边界，不必把整份文件读进内存。</p>
</div>
</div>
</form>

`str.encode("utf-8")` 从文本得到 `bytes`，`bytes.decode("utf-8")` 反向得到文本。遍历 `bytes` 拿到的是 0 到 255 的整数。**码点也不等于肉眼看到的字形**：`"e\u0301"` 把字母和重音分开表示，`len` 是 2。

第三种单位是 **token**。它的数量要看具体词表和切分规则；七字节不能直接推出几个 token。可以对照[第 1 讲把字符展开为字节](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=bytes)和[一个字被拆在两个 token 中间的例子](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=pieces)。

<details>
<summary>只取第一行，手算每个十进制字节后再跑</summary>

```python
text = "A你\n"
raw = text.encode("utf-8")
assert len(text) == 3
assert len(raw) == 5
assert raw.decode("utf-8") == text
print(list(raw))
```

应得 `[65, 228, 189, 160, 10]`。`text[:2]` 已经是 `"A你"`，而要从字节还原同一段得用 `raw[:4].decode("utf-8")`。这个 4 只适合这条样本，不是一条通用的字符切分规则。

</details>

## 3. 明明没动文件，统计值怎么从 7 变成了 5？

设另一位同事保存了同样两张标签，但每行用 `\r\n` 收尾。这里 `\r` 叫 CR，`\n` 叫 LF。一对 CR、LF 是**一个行结束符、两个码点**。先猜：行数会从 2 变成 4 吗？

<form class="rag-reel" id="py-newline" tabindex="-1" aria-labelledby="py-newline-title">
<div class="rag-toolbar">
<strong id="py-newline-title">换行的识别和改写，是两个决定</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="py-newline-full" title="全图 · 同一份九字节文件，两种读法"><img src="assets/py-newline.svg" width="480" height="423" alt="原始序列有两对 CR LF。保留结束符时读出七个码点；折合成 LF 时读出五个码点。两次都是两行。" /></figure>
<p><strong>同一份九字节文件，两种读法</strong>两种设置都能辨认整对 CR、LF 是一处换行。差别在于交给你的字符串里还剩几个码点。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="py-newline-1" title="1 / 4　先留原样本作对照"><img src="assets/py-newline-1.svg" width="480" height="423" alt="原始样本每行只有 LF，第一行 3 个码点，第二行 2 个，共 7 字节、5 码点。" /></figure>
<p><strong>先留原样本作对照</strong>原来每行的结束符都只占一个字节。把行尾算进来，第一行是 A、你、LF，第二行是 B、LF。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="py-newline-2" title="2 / 4　把两个行尾都改成 CR LF"><img src="assets/py-newline-2.svg" width="480" height="423" alt="每个 LF 前各插一格 CR，原始文件比原来多两个字节，合计九个。" /></figure>
<p><strong>把两个行尾都改成 CR LF</strong>这一步真的换了文件。两个 CR 各占一字节，原来的 7 变为 9。行尾还是两处。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="py-newline-3" title="3 / 4　读时保留结束符"><img src="assets/py-newline-3.svg" width="480" height="423" alt="九字节输入按空字符串换行配置读取，两行分别保留 4、3 个码点，共 7 个。" /></figure>
<p><strong>读时保留结束符</strong>newline 设为空字符串。第一行能读到 A、你、CR、LF，第二行能读到 B、CR、LF。求和是 7。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="py-newline-4" title="4 / 4　只改读取配置"><img src="assets/py-newline-4.svg" width="480" height="423" alt="九字节文件不变，改用 None 后每对 CR LF 都缩为一个 LF，两行分别变成 3 和 2 个码点。" /></figure>
<p><strong>只改读取配置</strong>文件里的两个 CR 没有被删除，只是交给程序的文本已经换过行尾。要复算 5，得知道采用了这个读取规则。</p>
</div>
</div>
</form>

读文本时，`newline=""` 会识别通用换行，**保留**原行尾；`newline=None` 也识别通用换行，但把它们**统一为** `\n`。对于原来的纯 LF 样本，这两种读法结果一样，不能拿它单独测试开关是否生效。要区别两种行为，就把测试输入改成有 CRLF 的那一份。

精确确认文件内容时，先按二进制读原始字节。对已经转过换行的文本重新编码，不保证能得到原文件。上面九字节的版本经统一换行再编码，就只剩七字节。

## 4. 第二次统计是零，究竟哪一遍算错了？

回到开头的原样本。**第一遍统计行数，第二遍统计码点；两遍拿到的是同一个已经打开的文件对象。** `for` 只会从当前位置往下读。第二遍若什么都没读到，`sum` 对空序列就返回 0。

<form class="rag-reel" id="py-cursor" tabindex="-1" aria-labelledby="py-cursor-title">
<div class="rag-toolbar">
<strong id="py-cursor-title">用一根书签，走完两次 sum</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-4" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-4" />继续</label><label><input type="radio" name="seek" value="hold-5" />下一步</label></div>
<div class="rag-keys" style="--at:20s"><label><input type="radio" name="seek" value="hold-4" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="py-cursor-full" title="全图 · 一份文件，两种走法"><img src="assets/py-cursor.svg" width="480" height="407" alt="错误做法先读两行，第二遍从文件末尾开始读到零项；正确做法读第一行同时记 1 和 3，再读第二行记到 2 和 5。" /></figure>
<p><strong>一份文件，两种走法</strong>上面是把两个统计拆开，下面是在同一次遍历中同时记两项。纸上的字没消失，变的是下一次从哪里读。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="py-cursor-1" title="1 / 5　第一遍取第一行"><img src="assets/py-cursor-1.svg" width="480" height="407" alt="第一行 A、你、LF 被读走，书签移到第二行前面，行数加到 1。" /></figure>
<p><strong>第一遍取第一行</strong>第一个 sum 每读到一行只加 1。它看见了三个码点，但没人让它记长度。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="py-cursor-2" title="2 / 5　第一遍走到末尾"><img src="assets/py-cursor-2.svg" width="480" height="407" alt="第二行 B、LF 被读走，书签移到末尾，行数为 2。" /></figure>
<p><strong>第一遍走到末尾</strong>行数正确。此时两行已经全被取过，书签在末尾。计数器的值和文件游标是两份状态。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="py-cursor-3" title="3 / 5　第二遍拿不到任何行"><img src="assets/py-cursor-3.svg" width="480" height="407" alt="第二个 sum 从末尾请求下一行，撞到结束标记，零项进入码点计数器，结果为 0。" /></figure>
<p><strong>第二遍拿不到任何行</strong>对同一文件再套一个 for 不会重放内容。第二个 sum 连一次 len 都没执行。不存在“每行的长度都是零”这回事。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="py-cursor-4" title="4 / 5　重新打开，一次记两项"><img src="assets/py-cursor-4.svg" width="480" height="407" alt="新游标回到开头后取第一行，同时得到 1 行、3 个码点。" /></figure>
<p><strong>重新打开，一次记两项</strong>重新打开原文件，两个计数都从零开始。这次拿到一行就顺手记下它的长度，再让游标前进。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="py-cursor-5" title="5 / 5　第二行同时加 1 和 2"><img src="assets/py-cursor-5.svg" width="480" height="407" alt="新游标读完第二行，累计到 2 行和 5 个码点，不再发起第二次遍历。" /></figure>
<p><strong>第二行同时加 1 和 2</strong>第一行算了 3，第二行再加 2，得到 5。每一行只取一次，两个统计用的就是同一批数据。</p>
</div>
</div>
</form>

能交给 `for` 的对象是**可迭代对象**（Iterable）。`iter(obj)` 取得**迭代器**（Iterator），`next(it)` 取下一项并推进。迭代器耗尽后，`next` 抛出 `StopIteration`，`for` 据此正常结束。

列表每次调用 `iter` 会给你一个新游标。迭代器自己也可迭代，但对它调用 `iter(it)` 得到的仍是它自己。生成器记着上次停在何处，普通打开的文件也有当前位置。**能遍历，不保证能重播。**

<details>
<summary>只改开头那几行，怎样让两个计数永远读同一行？</summary>

```python
lines = points = 0
with path.open("r", encoding="utf-8", newline="") as stream:
    for line in stream:
        lines += 1
        points += len(line)
```

每拿到一行就更新两个计数，不再拿着同一个游标找第二遍。第一轮结束是 `(1, 3)`，第二轮结束是 `(2, 5)`。

</details>

<details>
<summary>把文件换成三个整数，为什么两组输出不一样？</summary>

```python
values = [2, 3, 5]
it = iter(values)
print(sum(it), sum(it))
print(sum(values), sum(values))
```

第一行是 `10 0`，第二行是 `10 10`。若先 `next(it)` 取走 2，接下来的 `sum(it)` 就只剩 8。耗尽后再 `list(it)` 只会得到空列表，不能找回已经经过的元素。

要回看数据，有三种不同的代价：在消费前收集成列表要存下全部元素；源可以重读时，可重新打开再读一遍；不需要回看时，就像这里一样一次更新两个计数。逐行读仍需存当前行和缓冲区，一行特别长也会占内存。`f.read()` 不给大小或直接 `list(f)` 则会收集全部剩余内容。

</details>

## 5. 程序报错，先看栈的哪一行？

修好计数后，你又做了一个预览：只显示第一个标签的 `A你`。把下面的例子当作一份单独的九行脚本，先按代码顺序看，再反过来读异常。**如果第 2 行已经失败，第 6 行的断言执行过吗？**

<details>
<summary>故意取错单位的预览：运行它会抛出 UnicodeDecodeError</summary>

```python
def decode_head(raw, stop):
    return raw[:stop].decode("utf-8")

def inspect(raw):
    head = decode_head(raw, 2)
    assert head == "A你", repr(head)
    return len(head)

print(inspect("A你\nB\n".encode("utf-8")))
```

只给这个样本做对照时，把第 5 行的 `2` 改成 `4` 即可通过，输出 `2`。真实需求要两个码点，通用做法是先按正确编码得到文本，再用 `text[:2]`，不能把固定的四字节当成通用修复。

</details>

<form class="rag-reel" id="py-trace" tabindex="-1" aria-labelledby="py-trace-title">
<div class="rag-toolbar">
<strong id="py-trace-title">从异常末行回到做错选择的调用者</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="py-trace-full" title="全图 · 出错的位置和改错的位置可能不同"><img src="assets/py-trace.svg" width="480" height="416" alt="调用从第 9 行进入第 5 行，再到第 2 行。第 2 行解码失败，根源是第 5 行传入的字节上限 2。" /></figure>
<p><strong>出错的位置和改错的位置可能不同</strong>最后一行告诉你错误类型。最靠近它的调用帧告诉你在哪个操作失败；往上一帧，才能看到是谁把 2 当成了字节上限。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="py-trace-1" title="1 / 4　入口交出七个字节"><img src="assets/py-trace-1.svg" width="480" height="416" alt="第 9 行准备完整七字节样本，调用 inspect，尚未截取。" /></figure>
<p><strong>入口交出七个字节</strong>第一层只负责准备数据并调用检查函数。完整样本能够解码，先别认定原件损坏。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="py-trace-2" title="2 / 4　调用者只肯交出两格"><img src="assets/py-trace-2.svg" width="480" height="416" alt="第 5 行发起 decode_head 调用，stop 等于 2，切线落在第二个字节后。" /></figure>
<p><strong>调用者只肯交出两格</strong>这里决定了上限是 2。切片作用在 bytes 上，长度单位就成了字节。下层并不知道你想要两个完整的字。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="py-trace-3" title="3 / 4　最内层在偏移 1 失败"><img src="assets/py-trace-3.svg" width="480" height="416" alt="第 2 行收到 65、228，第二格标出偏移 1，抛出 UnicodeDecodeError，第 6 行未执行。" /></figure>
<p><strong>最内层在偏移 1 失败</strong>从末行的异常类型往上看。偏移从 0 算，1 指向这次解码对象里的 228。它后面缺两格，不是说文件的第 1 行坏了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="py-trace-4" title="4 / 4　回到传参处，改成四格"><img src="assets/py-trace-4.svg" width="480" height="416" alt="第 5 行改传 4，前四个字节组成 A 和你，解码成功后才进入第 6 行断言。" /></figure>
<p><strong>回到传参处，改成四格</strong>这个输入上，补齐 189 和 160 就能读到 A你。断言现在才有机会比较实际文本和预期文本，随后返回长度 2。</p>
</div>
</div>
</form>

`assert` 适合表达**你认为内部一定成立的事实**，例如固定小样本应有 2 行、5 个码点。想判断测试是否真能抓错，可以故意把预期长度改成 4，看它能否在 `AssertionError` 里报告实际值 2。不要把外部数据校验只写成断言：CPython 用 `-O` 运行时可以省掉它，也别把必要的读写动作塞进断言。

<details>
<summary>要告诉使用者哪份输入有问题，又不丢原异常，怎么写？</summary>

```python
def read_label(name, raw):
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise ValueError(f"{name}: 非法 UTF-8，字节偏移 {exc.start}") from exc
    if not text:
        raise ValueError(f"{name}: 标签不能为空")
    return text
```

`read_label("first", b"A\xe4")` 会说明偏移 1，并通过 `from exc` 留下底层解码错误；`read_label("first", b"")` 则是解码成功但违反了这段函数的非空约定。这里假定 `raw` 是这一份完整输入。若逐块处理，异常里的 `start` 和 `end` 指向传给解码器的对象，不能直接当成全文件坐标。只接住确实能解释的异常，别把所有错误都改成空字符串继续数。

</details>

## 6. 结果还没写，原文件为什么已经空了？

程序读完 7 个字节，想把统计写回磁盘。有人把输入路径原样交给 `open(..., "w")`，想着“只要没调用 `write` 就能反悔”。**猜猜文件什么时候变成零字节。**

<form class="rag-reel" id="py-files" tabindex="-1" aria-labelledby="py-files-title">
<div class="rag-toolbar">
<strong id="py-files-title">打开、写入、关闭不是同一个时刻</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="py-files-full" title="全图 · 别让结果和样本共用一个名字"><img src="assets/py-files.svg" width="480" height="405" alt="错误路线对样本本身以 w 模式打开，七个字节消失；正确路线只读样本，另建结果文件。" /></figure>
<p><strong>别让结果和样本共用一个名字</strong>这里只在图上对照。右边的结果必须另有位置。关闭文件能释放资源，却不是撤销刚才的改写。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="py-files-1" title="1 / 4　读完后，原件仍在"><img src="assets/py-files-1.svg" width="480" height="405" alt="只读句柄取出七个字节，离开 with 后句柄关闭，输入条带七格不变。" /></figure>
<p><strong>读完后，原件仍在</strong>用 rb 读原始字节，或用 r 加明确编码读文本。只读不会因为已经读到末尾就删掉原文件。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="py-files-2" title="2 / 4　用 w 打开同一路径"><img src="assets/py-files-2.svg" width="480" height="405" alt="写入箭头转回 sample.txt，打开成功时原来七个字节被截去，尚未调用 write。" /></figure>
<p><strong>用 w 打开同一路径</strong>危险发生在打开成功的那一刻。即使下一行抛异常、with 随后关好文件，丢掉的七个字节也不会回来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="py-files-3" title="3 / 4　从完好样本另做一轮"><img src="assets/py-files-3.svg" width="480" height="405" alt="恢复到另一份完好起点，输入保持七格，结果写向新建的 result.json。" /></figure>
<p><strong>从完好样本另做一轮</strong>这一轮重新用完好的样本。结果改用独立文件名，要求不覆盖已有结果时可选 x 模式，只在目标不存在时创建。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="py-files-4" title="4 / 4　同名结果已存在"><img src="assets/py-files-4.svg" width="480" height="405" alt="再次请求以 x 新建结果时，入口被挡住，两个已有文件内容都保持不变。" /></figure>
<p><strong>同名结果已存在</strong>第二次拿同一个文件名新建会得到 FileExistsError。先决定要保留哪次运行，再换一个新名字，别让旧结果悄悄消失。</p>
</div>
</div>
</form>

`with` 让已打开的文件在正常退出或异常退出时都得到关闭。文本模式显式给 `encoding`，二进制模式不传编码；`"a"` 是追加，连续追加两个 JSON 对象也不会自动变成一份合法的单对象 JSON 文档。

## 7. 没看到 INFO，为什么 JSON 里已经有结果？

脚本可以把**过程**和**结果**交给两个不同的出口。过程写“已读两行”，供人排错；结果写一个带字段的 JSON 对象，供下一段程序读取。日志受级别过滤，计数并不受过滤。

<form class="rag-reel" id="py-log" tabindex="-1" aria-labelledby="py-log-title">
<div class="rag-toolbar">
<strong id="py-log-title">一次计数，两个出口</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="py-log-full" title="全图 · 日志给人看，结果给程序读"><img src="assets/py-log.svg" width="480" height="401" alt="一条通道把结果 JSON 送到 stdout，另一条把 INFO 事件经过级别门送到 stderr。" /></figure>
<p><strong>日志给人看，结果给程序读</strong>终端常把两个出口都显示出来，容易误以为是一份文本。想象下一段程序只接收一份 JSON，哪条路应该交给它？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="py-log-1" title="1 / 4　按默认级别运行"><img src="assets/py-log-1.svg" width="480" height="401" alt="结果从计数器到达 stdout；默认 WARNING 阈值挡住了 INFO 事件。" /></figure>
<p><strong>按默认级别运行</strong>全新的普通脚本里，默认级别是 WARNING。没看到 INFO，不表示没读到两行。结果通道仍然能收到 2 和 5。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="py-log-2" title="2 / 4　入口允许 INFO"><img src="assets/py-log-2.svg" width="480" height="401" alt="日志门打开，计数事件到达 stderr，stdout 仍只有 JSON。" /></figure>
<p><strong>入口允许 INFO</strong>另一次从新进程启动，在入口设 INFO。现在人能看到过程，机器拿到的对象没变。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="py-log-3" title="3 / 4　把出口接在一起试试"><img src="assets/py-log-3.svg" width="480" height="401" alt="两路都指向同一个读取器，输入同时有 INFO 文本和 JSON，无法按单份 JSON 解析。" /></figure>
<p><strong>把出口接在一起试试</strong>如果把两个出口混进同一个结果文件，普通日志就不是 JSON 的一部分。程序完成了统计，后续读取仍然会失败。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="py-log-4" title="4 / 4　分开收，分别核对"><img src="assets/py-log-4.svg" width="480" height="401" alt="stdout 单独进入 JSON 解析器，stderr 进入运行日志，结果恢复为两行五个码点。" /></figure>
<p><strong>分开收，分别核对</strong>保留标准输出的一份 JSON 给后续脚本，标准错误里的过程另看。调整日志详细程度不应改变统计值。</p>
</div>
</div>
</form>

独立脚本在入口配置 `logging.basicConfig`，其他函数用命名 logger 记事件。根 logger 已经有处理器时，再调一次 `basicConfig` 通常不会覆盖旧配置。在交互环境里遇到“改了级别还没日志”，先看已有处理器和级别，不要在每个函数里重配全局日志。

## 8. 两次运行真的在数同一份东西吗？

现在把最初的故障改好。规则是：以 UTF-8 读取，保留换行，逐行同时统计行数与码点数。把规则和结果一起存起来。**如果调换两行的顺序，7、2、5 会有任何变化吗？**

<form class="rag-reel" id="py-rerun" tabindex="-1" aria-labelledby="py-rerun-title">
<div class="rag-toolbar">
<strong id="py-rerun-title">只看三个总数，能认出原件吗？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="py-rerun-full" title="全图 · 总数一样，不代表输入一样"><img src="assets/py-rerun.svg" width="480" height="432" alt="基准和复跑都是先 A你 后 B；对调两行后三个总数仍是七字节、两行、五码点，但输入摘要不同。" /></figure>
<p><strong>总数一样，不代表输入一样</strong>图中用甲、乙代指两份不同字节序列的摘要。对比实验时，先对照输入和规则，再问结果是否一致。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="py-rerun-1" title="1 / 4　留下第一张记录"><img src="assets/py-rerun-1.svg" width="480" height="432" alt="先 A你 后 B 的两行按原行尾读取，记录摘要甲、7 字节、2 行、5 码点。" /></figure>
<p><strong>留下第一张记录</strong>规则不是“读个文件”，而是 UTF-8、保留行尾、把换行计入长度。少掉一个条件，别人都可能合理地算出另一组数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="py-rerun-2" title="2 / 4　条件不动，再跑一次"><img src="assets/py-rerun-2.svg" width="480" height="432" alt="第二张记录增加同序两行，摘要和规则一致，三个计数逐项配对。" /></figure>
<p><strong>条件不动，再跑一次</strong>重新读同一份字节，用同一版脚本与配置，核对这三个有单位的字段。机器上的解释器路径不是要硬凑相同的得分。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="py-rerun-3" title="3 / 4　只调换两行的顺序"><img src="assets/py-rerun-3.svg" width="480" height="432" alt="第二张记录中短行移到上面，长行移到下面；结果还是 7、2、5，摘要改为乙。" /></figure>
<p><strong>只调换两行的顺序</strong>两个长度加起来，先加谁都一样。三个总数相等没发现调包，按原始字节算的摘要却变了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="py-rerun-4" title="4 / 4　把顺序还原，却换回错误算法"><img src="assets/py-rerun-4.svg" width="480" height="432" alt="第二张的两行恢复原序、摘要回到甲，第二遍游标停在末尾，码点从 5 变成 0。" /></figure>
<p><strong>把顺序还原，却换回错误算法</strong>同一份输入也能被错误程序算错。查完字节和配置，还得看脚本版本。开头那个零，最后是靠手算的 3 + 2 抓到的。</p>
</div>
</div>
</form>

<details>
<summary>完整的两行实验：标准库脚本，一次遍历，同时保留输入摘要和实际配置</summary>

这段可以单独运行。临时目录中只写自造样本，读回原始字节，在同一份字节上计算摘要并解释文本。临时文件退出时清理，结果打印到标准输出。要保存对照记录，请把两次标准输出分别存入新的结果文件。

```python
import hashlib
import io
import json
import logging
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

config = {"encoding": "utf-8", "newline": ""}
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
logger = logging.getLogger(__name__)

with TemporaryDirectory() as directory:
    path = Path(directory) / "sample.txt"
    path.write_bytes("A你\nB\n".encode("utf-8"))
    raw = path.read_bytes()
    lines = points = 0
    with io.TextIOWrapper(
        io.BytesIO(raw), encoding=config["encoding"], newline=config["newline"]
    ) as stream:
        for line in stream:
            lines += 1
            points += len(line)
    result = {
        "bytes": len(raw),
        "lines": lines,
        "code_points_including_newlines": points,
    }
    assert (lines, points) == (2, 5), result
    record = {
        "script": "count-v2",
        "python": sys.version.split()[0],
        "executable": sys.executable,
        "input": path.name,
        "input_sha256": hashlib.sha256(raw).hexdigest(),
        "config": config,
    }
    record.update(result)
    logger.info("counted lines=%d code_points=%d", lines, points)
    print(json.dumps(record, ensure_ascii=False, sort_keys=True))
```

应在标准错误看到 `INFO counted lines=2 code_points=5`。标准输出里 `bytes` 是 7、`lines` 是 2、`code_points_including_newlines` 是 5。`executable` 和 `python` 描述实际解释器。`count-v2` 是给本例正确版本起的名字，保存记录时还要保留对应脚本或能找回它的版本号。

为了让摘要和计数使用完全相同的输入，这里先把七个字节读进内存，用 `BytesIO` 做字节流，再用 `TextIOWrapper` 按配置读成文本。**只有统计是单遍的，样本仍整个驻留在内存里。** 真正的大文件可以直接在文本流中逐行计数，另在固定的原始文件上分块计算摘要，注意两次读取之间文件不能变。

</details>

一份能复算的小记录至少包括：**可找回的脚本、实际配置、输入标识与原字节摘要、带单位的结果、解释器与依赖版本**。用 JSON 保存数值、布尔值和字符串，不靠复制终端截图，也不写密码或访问令牌。分享时留意本机路径里的个人信息。这个实验没有随机过程，不需要种子；换成随机实验，种子也不能保证跨平台逐位相同。

## 轮到你查错

<details>
<summary>第一行改成「你你」，暂不计行尾。是几个码点、几个 UTF-8 字节、几个 token？</summary>

两个码点、六个字节。没有指定分词规则，最后一个数还不知道。

</details>

<details>
<summary>第二遍已经读到末尾，再套一层 list 能挽救吗？</summary>

不能。新列表只能收集**尚未读过**的项目。若原件能重读，重新打开；若只需行数和长度，就在一遍里一起算。

</details>

<details>
<summary>第二行是一条空行。读到换行和读到文件末尾是一回事吗？</summary>

不是。纯 LF 文本里，`readline()` 读一条空行得到 `"\n"`，长度是 1；读到文件末尾才返回 `""`。`"A你\n\n"` 是两行，含换行共 4 个码点。若先 `strip()` 再判断是否结束，会把真实空行当成文件末尾。

</details>

<details>
<summary>同一份摘要，为什么两次都是两行，码点却可能是 7 或 5？</summary>

原始字节相同不代表读取规则相同。拿两行都以 CRLF 结尾的版本试验：保留结束符时是 4 + 3，统一换行时是 3 + 2。再检查程序有没有改变统计单位。摘要不能替统计逻辑背书。

</details>

<details>
<summary>把同事最初的程序修好，怎样用一次很小的测试防止它又坏掉？</summary>

保留固定样本 `"A你\nB\n"`，一次检查字节、行数、含换行码点数恰好是 `(7, 2, 5)`。若第二遍又从文件末尾开始，会得到 `(7, 2, 0)`。再用 CRLF 版本检查两种换行设置，就能区分“游标耗尽”和“改写了换行”。

</details>

## 来源与阅读范围

本页为编者先修练习。两行输入、程序和反例均为自拟，不是作业实现。下列 Python 材料固定于 **CPython v3.14.0**，用于查 API 行为，不代表课程要求使用 Python 3.14。

- Python 软件基金会，[venv](https://github.com/python/cpython/blob/v3.14.0/Doc/library/venv.rst) 的定义、创建与 How venvs work；[sys.executable](https://github.com/python/cpython/blob/v3.14.0/Doc/library/sys.rst#L477-L483)、[Path.cwd 和 resolve](https://github.com/python/cpython/blob/v3.14.0/Doc/library/pathlib.rst#L905-L951)、[文件读写方法](https://github.com/python/cpython/blob/v3.14.0/Doc/library/pathlib.rst#L1176-L1249)、[模块的文件名](https://github.com/python/cpython/blob/v3.14.0/Doc/reference/datamodel.rst#L1030-L1045)。
- [文本和字节序列](https://github.com/python/cpython/blob/v3.14.0/Doc/library/stdtypes.rst)，`str`、`bytes`、`encode`、`decode`；[open](https://github.com/python/cpython/blob/v3.14.0/Doc/library/functions.rst#L1297-L1444) 的相对路径、打开模式、错误处理与 `newline`；[输入输出教程](https://github.com/python/cpython/blob/v3.14.0/Doc/tutorial/inputoutput.rst)中的文件、行尾、关闭和 JSON；[迭代器与生成器](https://github.com/python/cpython/blob/v3.14.0/Doc/tutorial/classes.rst#L781-L902)。
- [错误与异常](https://github.com/python/cpython/blob/v3.14.0/Doc/tutorial/errors.rst) 中的异常栈、特定异常处理、抛出与异常链；[UnicodeError](https://github.com/python/cpython/blob/v3.14.0/Doc/library/exceptions.rst#L610-L656) 的对象与区间；[assert 语句](https://github.com/python/cpython/blob/v3.14.0/Doc/reference/simple_stmts.rst#L373-L413)及优化模式。
- [Logging HOWTO](https://github.com/python/cpython/blob/v3.14.0/Doc/howto/logging.rst) 的基础级别和格式；[basicConfig](https://github.com/python/cpython/blob/v3.14.0/Doc/library/logging.rst#L1289-L1368) 与 [StreamHandler](https://github.com/python/cpython/blob/v3.14.0/Doc/library/logging.handlers.rst#L40-L54)；[TemporaryDirectory](https://github.com/python/cpython/blob/v3.14.0/Doc/library/tempfile.rst#L175-L210)、[BytesIO 与 TextIOWrapper](https://github.com/python/cpython/blob/v3.14.0/Doc/library/io.rst)、[hashlib 的使用与十六进制摘要](https://github.com/python/cpython/blob/v3.14.0/Doc/library/hashlib.rst)。Python 文档适用 [PSF License v2，文档代码另有 0BSD 双许可](https://github.com/python/cpython/blob/v3.14.0/LICENSE)。本页为自主讲解，不是文档翻译。
- Stanford CS336 [第 1 讲固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_01.py#L579-L673)的文本、往返、码点与字节部分；这是学期后的修订版，不当作录像原文。[A1 README 的 Setup](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/README.md#setup)仅用于确认 `uv`。其标题遗留 2025，学期依据[同一固定版本讲义的封面](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/cs336_assignment1_basics.pdf) Spring 2026、26.0.3。[仓库 MIT 许可](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/LICENSE)不扩及数据、第三方依赖或录像。

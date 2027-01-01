---
source: MIT 6.824 Spring 2021 L19，Frans Kaashoek；视频 yB6m8EjAqPU 的英文原语言自动字幕
video: Lecture 19: Peer-to-Peeer: Bitcoin · 82:44 · MIT 6.824: Distributed Systems · 上传日期 2021-05-11
license: 本视频独立元数据标注 Creative Commons Attribution license (reuse allowed)，具体版本未明；自主中文逐段整理译述。 板书及原片内引图分别归讲者与原作者。
status: 全部 2163 条字幕顺序文本阅读，整理为 33 个连续时间段，含课堂例子和课后问答；按原片核对交易、分叉及手写数字，未回听音轨。字幕区间并集有 136 处间隙共 292.866 秒，最长 11 秒，不等于静音检测；末条结束 82:45.520，比整数片长超 1520 ms，原件保留。没有分组讨论段；74 分钟附近有程序崩溃中断。
---

# L19 中文译稿：Bitcoin

<style>
main > .max-w-prose:has(.rag-ppt) {max-width:54rem}
.reading .rag-ppt {border:0; border-radius:0; background:none; color:rgb(var(--ink-2))}
.rag-ppt .slide-copy {padding:0; font-size:.9em; line-height:1.75}
.rag-pair header {line-height:1.45; color:rgb(var(--ink)); overflow-wrap:anywhere}
.rag-pair header > div {display:flex; align-items:center; flex-wrap:wrap; gap:0 .9rem; min-height:2.5rem; font-size:14px; color:rgb(var(--ink-2))}
.reading .rag-pair .study-figure {margin:0}
.reading .rag-pair .figure-open img {width:100%; height:auto; max-height:none; border:1px solid rgb(var(--line)); border-radius:6px}
.rag-pair .figure-open:focus-visible {outline:2px solid rgb(var(--course)); outline-offset:3px}
.rag-pair .figure-canvas {min-height:min(92dvh, 42rem)}
.rag-pair .figure-canvas [aria-live="polite"] {max-height:min(18dvh, 10rem); overflow-y:auto; overscroll-behavior:contain}
.rag-pair .figure-open > span, .rag-pair header:has(.figure-open) > span {display:none}
.rag-pair header:has(.figure-open) > div::after {content:"点图放大"; margin-left:auto; color:rgb(var(--course))}
.reading .rag-pair > div,
.reading .rag-ppt .slide-copy > :not(.rag-pair) {margin-block:0; padding:.45em 1em; border-inline-start:3px solid rgb(var(--course) / .6); background:rgb(var(--course) / .05)}
.reading .rag-pair > div {padding-top:.75em}
.reading .rag-pair h4 {color:rgb(var(--ink)); font-size:1.04em; text-wrap:pretty}
.reading .rag-pair :is(p,ul):last-child {margin-bottom:0}
.reading .rag-ppt .text-sm {line-height:1.7}
.reading .rag-ppt, .reading .lecture-point {scroll-margin-top:4.5rem}
.reading .lecture-point {display:block; height:0}
</style>

讲师先用一杯拿铁检验一笔授权，又把同一笔钱画到两家店的收据上。读图时抓住两件事：交易引用的是哪次付款，区块箭头又回指哪个前驱。前者帮你找输入，后者帮你找到验证这笔交易应当采用的历史。

## 两杯拿铁为什么不能共用同一笔钱？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00 开放系统中的拜占庭参与者

今天讨论 Bitcoin，重点是分布式系统问题：参与者可以任意加入、离开，甚至故意作恶，系统怎样仍对交易的顺序达成一致？这里不是事先知道全部服务器身份的封闭部署，而且交易直接涉及钱，参与者有实际动机破坏协议。

它与上一讲 SUNDR 有相似之处：都有签名保护的操作日志，也都有分叉。但 SUNDR 主要限制恶意服务器怎样向不同用户展示不一致的历史；Bitcoin 还要让参与者在分叉出现后选择同一条历史。

<section class="lecture-slide rag-ppt" id="s0165" aria-labelledby="s0165-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0165-original" title="课堂板书 02:45 · 同样有签名日志，这次还要选历史"><img src="assets/screen/mit-6824-19-t0165.webp" width="1635" height="917" alt="课堂板书 02:45：开场列出拜占庭参与者、签名日志与分叉处理。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=165" title="从 02:45 打开原片（新标签页，原站可能有声音）" aria-label="从 02:45 打开原片（新标签页，原站可能有声音）"><time>02:45</time></a></div></header>
<div>
<h4 id="s0165-title">同样有签名日志，这次还要选历史</h4>
<p>在 bitcoin (2008) 下，讲师把拜占庭参与者、Signed log 和 handle forks 连在一起。对照上一讲，新增的问题正是分开以后大家接着用哪一份。</p>
</div>
</div>
</div>
</section>

这篇文章也不同于此前的学术论文。作者使用化名，开头表达了对金融中介的批评。大家对货币与金融可以有不同看法；本讲关心的是，一个真正开放、允许恶意参与者的系统为什么能实际运行，以及共识机制究竟依赖什么。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00 伪造、双花和私钥失窃是三个问题

第一种危险是伪造：凭空声称别人付了钱，或者冒充别人发出交易。数字签名可以帮助解决它，方法与 SUNDR 类似。不过整个讨论都以密码学原语可靠为前提；不能一边假定签名不可伪造，一边又让攻击者任意破解签名。

第二种危险是双花：一个人确实有钱，也确实有权签名，却试图把同一笔钱花两次。签名不能阻止所有者自己签出两笔冲突交易。论文的中心就是公开记录交易，再对这份记录达成一致，让收款者发现同一笔资金是否已被使用。

第三种危险是盗窃私钥。用户把钱包和密钥放在电脑、手机或在线服务里，设备被攻破后，攻击者便可能生成密码学上完全有效的支付授权。这是实践中的严重问题，但今天不会展开密钥保管；公共账本也不能自动区分“本人签名”和“窃得本人密钥的人签名”。

<section class="lecture-slide rag-ppt" id="s0360" aria-labelledby="s0360-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0360-original" title="课堂板书 06:00 · 三行不是一种故障"><img src="assets/screen/mit-6824-19-t0360.webp" width="1635" height="919" alt="课堂板书 06:00：Challenges 页并列伪造、重复花费和失窃。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）" aria-label="从 06:00 打开原片（新标签页，原站可能有声音）"><time>06:00</time></a></div></header>
<div>
<h4 id="s0360-title">三行不是一种故障</h4>
<p>前两行旁边分别写 signing 和 public log；第三行 Theft 没有配上相同的解决办法。公开账本能检查授权记录，不能替代用户保管密钥。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–08:00 先用简化交易表示所有权转移

讲师暂时把交易看作一条记录，包含三个东西：新所有者的公钥、这笔资金上一次交易的哈希，以及前一所有者的签名。签名把前一笔交易与新的收款者绑定起来。

真实交易还有金额，可以使用比一个 bitcoin 更小的单位，也可以有多个输入和输出；实际授权还涉及脚本语言。这里先忽略这些细节，只保留“谁有权把哪笔已有资金转给谁”的骨架。

<section class="lecture-slide rag-ppt" id="s0475" aria-labelledby="s0475-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0475-original" title="课堂板书 07:55 · 先认 dst 和 src 两支箭头"><img src="assets/screen/mit-6824-19-t0475.webp" width="1635" height="919" alt="课堂板书 07:55：简化交易框中有公钥、前驱哈希、签名，左右标源与目标。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=475" title="从 07:55 打开原片（新标签页，原站可能有声音）" aria-label="从 07:55 打开原片（新标签页，原站可能有声音）"><time>07:55</time></a></div></header>
<div>
<h4 id="s0475-title">先认 dst 和 src 两支箭头</h4>
<p>框上方注明 simplified。dst 指向收款方公钥，src 指向签署这一转移的人，中间 Hash(prev) 关联上一次交易。金额和多输入输出被另记在底边。</p>
</div>
</div>
</div>
</section>

这不是说真实格式中只有三个字段，也不是每个交易只能转移一枚不可分割的硬币。后面的例子是为了看清双花与日志排序的关系。

<span class="lecture-point" id="t0480" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=480" title="从 08:00 打开原片（新标签页，原站可能有声音）">08:00</a>–10:00 从 X 到 Y：所谓硬币是交易关系

假设 Y 持有一笔以前由 X 转来的钱。日志里先有 T6，表示 X 得到资金；后来 T7 的收款公钥是 Y，前驱引用是 `hash(T6)`，并由 X 签名。

<section class="lecture-slide rag-ppt" id="s0615" aria-labelledby="s0615-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0615-original" title="课堂板书 10:15 · 从 T6 到 T7，先看谁签"><img src="assets/screen/mit-6824-19-t0615.webp" width="1635" height="919" alt="课堂板书 10:15：T6 写 pub(X)，T7 写 pub(Y)、hash(T6)、sig(X)。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=615" title="从 10:15 打开原片（新标签页，原站可能有声音）" aria-label="从 10:15 打开原片（新标签页，原站可能有声音）"><time>10:15</time></a></div></header>
<div>
<h4 id="s0615-title">从 T6 到 T7，先看谁签</h4>
<p>T6 的第一项是 pub(X)。下一行已有 pub(Y)，末尾却是 sig(X)：收到钱的是 Y，有权授权这次转移的是上一行的 X。</p>
</div>
</div>
</div>
</section>

哈希是找到前一条交易、检验它是否就是被引用内容的简短标识。拿到候选 T6 后可以重新计算哈希，和 T7 内保存的引用比较。没有另一个需要随交易移动的实体“硬币”；所有权由这串记录表达。

> **术语校注：** 08:29 左右字幕识别出 “sha-1”。此处按“交易哈希”整理，不能据此把 Bitcoin 的哈希算法写成 SHA-1；指定白皮书与 Nielsen 阅读使用 SHA-256。画面在此处写的是 hash(T6)，没有给出算法名。未回听音轨，无法判断是口误还是 ASR 错识。

<span class="lecture-point" id="t0600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=600" title="从 10:00 打开原片（新标签页，原站可能有声音）">10:00</a>–13:00 Y 买拿铁，Z 怎样检查签名

Y 要向 Z 买一杯拿铁，于是构造 T8：新收款者为 Z，引用 `hash(T7)`，由 Y 签名。Z 在交出咖啡之前，先找到 T7，检查它的哈希确实等于 T8 引用的值。

<section class="lecture-slide rag-ppt" id="s0645" aria-labelledby="s0645-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0645-original" title="课堂板书 10:45 · 接上 Y 的付款"><img src="assets/screen/mit-6824-19-t0645.webp" width="1635" height="919" alt="课堂板书 10:45：T8 的三项是 pub(Z)、hash(T7)、sig(Y)。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=645" title="从 10:45 打开原片（新标签页，原站可能有声音）" aria-label="从 10:45 打开原片（新标签页，原站可能有声音）"><time>10:45</time></a></div></header>
<div>
<h4 id="s0645-title">接上 Y 的付款</h4>
<p>新一行 T8 引用的对象由 T6 换成 T7，签名者也由 X 换成 Y。比较每行第一项与下一行最后一项，所有权传递就清楚了。</p>
</div>
</div>
</div>
</section>

然后 Z 从 T7 得到 Y 的公钥，用它验证 T8 的签名。这样可以确认：上一次接收这笔钱的人，授权把它交给 Z。检查通过，Z 才考虑接受支付并提供商品。

<section class="lecture-slide rag-ppt" id="s0735" aria-labelledby="s0735-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0735-original" title="课堂板书 12:15 · Z 先核对哪两行"><img src="assets/screen/mit-6824-19-t0735.webp" width="1635" height="919" alt="课堂板书 12:15：T7、T8 下有线，Z verifies 指向交付或拒绝。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=735" title="从 12:15 打开原片（新标签页，原站可能有声音）" aria-label="从 12:15 打开原片（新标签页，原站可能有声音）"><time>12:15</time></a></div></header>
<div>
<h4 id="s0735-title">Z 先核对哪两行</h4>
<p>下划线把 T7 的公钥与 T8 末尾的签名提示出来。下面从 Z verifies 分出交付拿铁和拒绝两种结果；这是只看授权的第一版设计，稍后还会加上历史检查。</p>
</div>
</div>
</div>
</section>

讲师再次强调私钥前提。假如 Y 泄露了私钥，任何拿到密钥的人都能签出 T8；从收款者视角看，签名仍可能有效。这里说签名覆盖交易，是简化模型里的绑定关系，不是完整的真实脚本或签名哈希模式规范。

<section class="lecture-slide rag-ppt" id="s0795" aria-labelledby="s0795-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0795-original" title="课堂板书 13:15 · 刚才的推理另有一个前提"><img src="assets/screen/mit-6824-19-t0795.webp" width="1635" height="919" alt="课堂板书 13:15：绿色注记在 Y 的公钥旁强调私钥前提。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=795" title="从 13:15 打开原片（新标签页，原站可能有声音）" aria-label="从 13:15 打开原片（新标签页，原站可能有声音）"><time>13:15</time></a></div></header>
<div>
<h4 id="s0795-title">刚才的推理另有一个前提</h4>
<p>从 pub(Y) 向上引出的绿色斜线连到 private key。能把有效签名解释为 Y 本人的授权，依赖 Y 对那份私钥仍有控制。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0780" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=780" title="从 13:00 打开原片（新标签页，原站可能有声音）">13:00</a>–16:00 两杯拿铁：签名都正确，支付仍然冲突

现在让 Y 恶意行事。它不只构造 T8，还构造 T8′：两笔交易都引用 T7，但 T8 付给 Z，T8′ 付给另一家店 Q；两笔都由 Y 正确签名。

Z 单独检查 T8，没有发现问题，交出拿铁。Q 没听说 T8，检查 T8′ 也完全通过，也交出拿铁。Y 于是用同一笔原有资金换到两杯咖啡。

<section class="lecture-slide rag-ppt" id="s0930" aria-labelledby="s0930-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0930-original" title="课堂板书 15:30 · 比较两个收款人的收据"><img src="assets/screen/mit-6824-19-t0930.webp" width="1635" height="919" alt="课堂板书 15:30：两行分别付给 Z 和 Q，均引用 T7，由 Y 签署。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=930" title="从 15:30 打开原片（新标签页，原站可能有声音）" aria-label="从 15:30 打开原片（新标签页，原站可能有声音）"><time>15:30</time></a></div></header>
<div>
<h4 id="s0930-title">比较两个收款人的收据</h4>
<p>从左到右对读 T8、T8′：Z 和 Q 不同，后面却都写 H(T7) 和 Sig(Y)。两行的矛盾在同一个前驱，单看收款人不同还不足以判定冲突。</p>
</div>
</div>
</div>
</section>

错误不是签名被破解，而是两个收款者没有共同的已花费历史。基本解法是维护从起点开始的完整交易日志，而且必须有大家共同接受的顺序。

## 谁来决定冲突交易的先后？

<span class="lecture-point" id="t0960" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=960" title="从 16:00 打开原片（新标签页，原站可能有声音）">16:00</a>–18:00 公共日志把双花化成排序问题

设日志里先有 T6、T7，然后是 T8，再有人尝试提交 T8′。Z 验证 T8 时，看到 T7 尚未花费，可以接受。Q 验证 T8′ 时，则发现 T7 已被前面的 T8 消耗，必须拒绝第二次花费。

<section class="lecture-slide rag-ppt" id="s1095" aria-labelledby="s1095-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1095-original" title="课堂板书 18:15 · 读到第二次引用时，状态已经变了"><img src="assets/screen/mit-6824-19-t1095.webp" width="1635" height="919" alt="课堂板书 18:15：公共日志下写明检查 T7 是否已花费并拒绝 T8′。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=1095" title="从 18:15 打开原片（新标签页，原站可能有声音）" aria-label="从 18:15 打开原片（新标签页，原站可能有声音）"><time>18:15</time></a></div></header>
<div>
<h4 id="s1095-title">读到第二次引用时，状态已经变了</h4>
<p>日志格从 T6、T7 排到 T8、T8′。底下问的是 T7 是否已被花掉，箭头给出 reject T8′。最后一格是待判定的尝试，不是说可以把两次支付都记作成功。</p>
</div>
</div>
</div>
</section>

所以问题转化为：所有参与者怎样看到相同位置上的相同交易？只有签名内容相同不够，顺序和共同历史也必须一致。这就是这里的共识任务，常称 Nakamoto consensus。

> **模型校注：** 图解把第二次花费放在日志后面以说明“扫描时拒绝”。实际有效区块不能把两笔冲突支付都作为成功交易纳入；验证者要拒绝包含无效双花的区块，而不是靠最长链使非法支付合法化。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–20:00 第一个备选：大家信任同一台账本服务器

最直接的设计是设一个可信服务器 S。客户端把交易发给它，它按顺序形成日志，所有人相信它没有隐瞒、改写或接受冲突支付。

<section class="lecture-slide rag-ppt" id="s1215" aria-labelledby="s1215-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1215-original" title="课堂板书 20:15 · 第一种设计只有一本账"><img src="assets/screen/mit-6824-19-t1215.webp" width="1635" height="919" alt="课堂板书 20:15：多个客户端把交易交给 trusted S，由它维护一行日志。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=1215" title="从 20:15 打开原片（新标签页，原站可能有声音）" aria-label="从 20:15 打开原片（新标签页，原站可能有声音）"><time>20:15</time></a></div></header>
<div>
<h4 id="s1215-title">第一种设计只有一本账</h4>
<p>注意 S 下面的 trusted 和右侧一条蓝色日志。若所有人都接受这一前提，次序交由它决定即可；复制能改善可用性，不会替它赢得信任。</p>
</div>
</div>
</div>
</section>

若担心机器崩溃，还可以用 Raft 一类协议复制这个服务。这样得到的是一个容错的可信服务，在合适的部署环境里很合理。

但 Bitcoin 的目标恰好是不要求全体客户同意信任同一个机构。讲师举例说，世界上其他人未必愿意相信美国政府来管理账本。如果对可信主体没有共识，那么把服务复制得再可靠，也没有解决这个前提。

<span class="lecture-point" id="t1200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=1200" title="从 20:00 打开原片（新标签页，原站可能有声音）">20:00</a>–23:00 第二个备选：SUNDR 不能替收款者选择分叉

可以把服务器改成不可信的：由客户端构造、签名和检查日志，服务器主要负责转发。上一讲已经说明，即使服务器不可信，也能限制它的作弊方式。

但它仍可以把用户分在两个世界。一条历史有共同前缀 T6、T7，然后是付给 Z 的 T8；另一条历史有相同前缀，然后是付给 Q 的 T8′。只要服务器持续隔离这两个视图，每家店都可能觉得自己的记录合法。

<section class="lecture-slide rag-ppt" id="s1365" aria-labelledby="s1365-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1365-original" title="课堂板书 22:45 · 把 trusted 划掉以后"><img src="assets/screen/mit-6824-19-t1365.webp" width="1635" height="919" alt="课堂板书 22:45：绿色 untrusted 取代 trusted，右边两条日志分别呈给 Z 和 Q。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=1365" title="从 22:45 打开原片（新标签页，原站可能有声音）" aria-label="从 22:45 打开原片（新标签页，原站可能有声音）"><time>22:45</time></a></div></header>
<div>
<h4 id="s1365-title">把 trusted 划掉以后</h4>
<p>同一台 S 右边多出第二行。上面标 Z 与 T8，下面标 Q 与 T8′，二者在 T7 前后分开。SUNDR 能约束如何延续分歧，但没有替商店选定收款历史。</p>
</div>
</div>
</div>
</section>

SUNDR 对这种分叉施加约束，并不负责让两边自动决定该选择哪一边。对支付来说，仅仅知道恶意服务器不能随意再合并历史还不够；需要收款者最终认可同一份账本。

<span class="lecture-point" id="t1380" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=1380" title="从 23:00 打开原片（新标签页，原站可能有声音）">23:00</a>–26:00 第三个备选：开放成员集合里“多数节点”是谁

再把中心服务器换成许多互联的 peer。客户端把交易交给其中几个，peer 转发交易，每个节点保存日志副本。剩下的还是怎样对次序达成一致。

Raft 的直觉是让多数节点同意某条日志。如果明确只有五台服务器，收到三台的意见就知道达到多数。但这里成员随时变化，没有一张可信的完整名单，也不知道总共有多少节点。

<section class="lecture-slide rag-ppt" id="s1575" aria-labelledby="s1575-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1575-original" title="课堂板书 26:15 · 删掉中央方框，谁构成多数？"><img src="assets/screen/mit-6824-19-t1575.webp" width="1635" height="919" alt="课堂板书 26:15：去中心化邻接图底部标 Open、majority 和 Raft。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=1575" title="从 26:15 打开原片（新标签页，原站可能有声音）" aria-label="从 26:15 打开原片（新标签页，原站可能有声音）"><time>26:15</time></a></div></header>
<div>
<h4 id="s1575-title">删掉中央方框，谁构成多数？</h4>
<p>左边 C1 发出 txn，右边有多条转发路径。下方把 Open 框起来，通往 majority 的箭头被划去。画得出邻居，不等于列得出全体成员。</p>
</div>
</div>
</div>
</section>

因此“收集超过一半的节点投票”缺少明确的分母；更何况攻击者还能创建大量身份。不能把封闭配置中的多数规则原封不动搬到开放网络。除此之外，Raft 原本的非拜占庭故障模型也不同；这不是只给 Raft 加一个动态节点计数器就能解决的问题。

<span class="lecture-point" id="t1560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=1560" title="从 26:00 打开原片（新标签页，原站可能有声音）">26:00</a>–29:00 工作量证明让竞争消耗真实资源

关键想法是 proof-of-work：想扩展日志，先解一个计算难题；先找到有效解的人获得提出下一条日志内容的机会。

<section class="lecture-slide rag-ppt" id="s1725" aria-labelledby="s1725-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1725-original" title="课堂板书 28:45 · 黑板上被划线的是 next"><img src="assets/screen/mit-6824-19-t1725.webp" width="1635" height="919" alt="课堂板书 28:45：PoW 下写胜出者决定下一条日志，next 加下划线。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=1725" title="从 28:45 打开原片（新标签页，原站可能有声音）" aria-label="从 28:45 打开原片（新标签页，原站可能有声音）"><time>28:45</time></a></div></header>
<div>
<h4 id="s1725-title">黑板上被划线的是 next</h4>
<p>这里的 winner 指取得提出下一段日志的机会。画面没有给它永久领导权，也没有写出其他节点要放弃验证。</p>
</div>
</div>
</div>
</section>

讲师用“一台机器大约花一个月的计算”帮助建立直觉。注册一个新名字、模拟一个新身份，并不会自动多出同等计算能力；必须真的投入资源。IP 地址等标识则不足以代表不可伪造的投票权。

这也立即带来代价：大量人一起尝试，消耗大量能源。讲师称这是方案的重要缺点，而不是免费获得开放共识。

> **概率校注：** 有效解不能证明这台机器实际已经工作了整整一个月，它可能很幸运。此处“一个月”只能理解成某个假设算力下的期望工作量示意，不是固定等待期或 2021 硬件基准；讲义也明确说挖矿不是固定工作量。

<span class="lecture-point" id="t1740" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=1740" title="从 29:00 打开原片（新标签页，原站可能有声音）">29:00</a>–32:00 权益证明简介，以及为什么不能偷用别人的解

讲师简述另一种方向：proof-of-stake 大致按持有权益赋予参与共识的权重，例如持有约 3% 的权益，对选择约 3% 的日志位置产生相应影响。它不依赖同样的哈希竞赛。课堂提到 Ethereum 当时正走向这个方向；这是 2021 的历史陈述，本讲仍讨论 Bitcoin 的 PoW。

<section class="lecture-slide rag-ppt" id="s1845" aria-labelledby="s1845-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1845-original" title="课堂板书 30:45 · 能耗是这个取舍的一部分"><img src="assets/screen/mit-6824-19-t1845.webp" width="1635" height="919" alt="课堂板书 30:45：工作量证明页补出能源代价和括号内的权益证明。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=1845" title="从 30:45 打开原片（新标签页，原站可能有声音）" aria-label="从 30:45 打开原片（新标签页，原站可能有声音）"><time>30:45</time></a></div></header>
<div>
<h4 id="s1845-title">能耗是这个取舍的一部分</h4>
<p>同一页下方添上 energy waste，旁边括号写 proof-of-stake。讲师在这里提出另一种分配权重的方向，并未在这页展开一套权益协议。</p>
</div>
</div>
</div>
</section>

**问：A 解出了要加入 e1 的谜题，B 能不能复制答案、改成自己的名字，然后加入 e2？** 答：不能这样直接替换，因为谜题与拟加入的内容绑定。e1 和 e2 不同，对应的哈希问题也不同；后面会具体说明。

有了工作量证明仍不意味着永远没有分叉。设计接受分叉会出现，重要的是还要有收敛到某一分叉的规则。

<span class="lecture-point" id="t1920" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=1920" title="从 32:00 打开原片（新标签页，原站可能有声音）">32:00</a>–34:00 网络长期分区能否帮助双花

**问：如果能把互联网分成两部分，分别向两边花同一笔钱，等网络恢复时商品不是早已交付了吗？** 讲师承认，永久分区会让攻击成立；即使后来恢复，长时间的分叉也会造成风险。

一般的应对是延后接受高价值支付。Bitcoin 平均每十分钟产生一个新区块，谨慎收款者会等五六个区块、约一小时，再认为支付足够稳定。但这种等待不是对任意持续时长网络分区的绝对保证。

接下来把工作量证明与日志连接起来。系统不是每笔交易单独挖一次矿，而是把多笔交易打包成区块，对整个区块做一次工作量证明。

## 一个候选区块怎样进入共同历史？

<span class="lecture-point" id="t2040" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=2040" title="从 34:00 打开原片（新标签页，原站可能有声音）">34:00</a>–37:00 区块包含什么，其他节点怎样接受它

账本现在是一个区块序列，也就是 blockchain。世界各地的 peer 保留副本，把新的区块沿网络传播。

简化区块包含前一区块的哈希、这一批交易、nonce，以及时间戳。若当前块是 B5，它引用 B4；改变较早区块会改变后续引用关系。课堂以约一 MB 说明块的量级，不把这个简化大小当作所有历史版本的完整格式规则。

<section class="lecture-slide rag-ppt" id="s2175" aria-labelledby="s2175-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2175-original" title="课堂板书 36:15 · 区块里哪些信息负责连接历史"><img src="assets/screen/mit-6824-19-t2175.webp" width="1635" height="919" alt="课堂板书 36:15：区块链示意的左下列前驱引用、交易、nonce 与时间戳。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=2175" title="从 36:15 打开原片（新标签页，原站可能有声音）" aria-label="从 36:15 打开原片（新标签页，原站可能有声音）"><time>36:15</time></a></div></header>
<div>
<h4 id="s2175-title">区块里哪些信息负责连接历史</h4>
<p>左下依次可见 H(B−1)、Txns、Nonce、Timestamp；上方小框之间的箭头朝前驱。右边几个较大的框代表不同持有者，别把它们也数成区块。</p>
</div>
</div>
</div>
</section>

矿工收集交易、形成候选块并尝试解题。成功后把块发给其他 peer。接收者检查解题结果、交易有效性及哈希关联；检查通过才把它作为可接受的后继。PoW 检查与交易检查是两项都要做的事情。

<span class="lecture-point" id="t2220" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=2220" title="从 37:00 打开原片（新标签页，原站可能有声音）">37:00</a>–40:00 nonce、目标值与十分钟的平均间隔

谜题可以直观地表述为：区块哈希需要至少 N 个前导零。矿工不断改变 nonce，重新计算哈希，直到结果满足条件。更精细的表达是哈希值低于相应目标阈值，调整目标就能改变难度。

每次尝试成功概率很小，但很多矿工同时进行，所以全网第一个成功者出现得比一台机器独自工作快得多。课堂所说的“一个 CPU 月”与“全网约十分钟”描述不同对象；两者都有随机性，协议真正调节的是全网平均产块速率。

<section class="lecture-slide rag-ppt" id="s2355" aria-labelledby="s2355-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2355-original" title="课堂板书 39:15 · 两处平均值的主语不一样"><img src="assets/screen/mit-6824-19-t2355.webp" width="1635" height="919" alt="课堂板书 39:15：新块页给出单机平均量级和 first 约十分钟。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=2355" title="从 39:15 打开原片（新标签页，原站可能有声音）" aria-label="从 39:15 打开原片（新标签页，原站可能有声音）"><time>39:15</time></a></div></header>
<div>
<h4 id="s2355-title">两处平均值的主语不一样</h4>
<p>On average 旁写约一 CPU 月，下面 first 对应约十分钟。一个指假定单机的等待量级，一个指全网首先出现结果；二者都不是倒计时。</p>
</div>
</div>
</div>
</section>

找到解的人广播新区块。平均间隔比网络传播时间长，有助于其他矿工在独立找到另一个后继之前先知道这个块，从而减少不必要的分叉；它不是获胜矿工独占的十分钟时段。

<span class="lecture-point" id="t2400" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=2400" title="从 40:00 打开原片（新标签页，原站可能有声音）">40:00</a>–43:00 难度由谁决定，时间戳能不能说谎

**问：每个节点自己决定需要多少前导零吗？有中心服务器发布 N 吗？** 答：这是协议的一部分，由大家用相同规则计算。时间戳包含在链里，所有人对相同历史执行确定性计算，就应得到相同难度调整。出块太快，难度就提高。

<section class="lecture-slide rag-ppt" id="s2475" aria-labelledby="s2475-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2475-original" title="课堂板书 41:15 · 问到时间戳时，讲师翻回结构图"><img src="assets/screen/mit-6824-19-t2475.webp" width="1635" height="918" alt="课堂板书 41:15：区块结构图中绿色箭头指向 Timestamp。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=2475" title="从 41:15 打开原片（新标签页，原站可能有声音）" aria-label="从 41:15 打开原片（新标签页，原站可能有声音）"><time>41:15</time></a></div></header>
<div>
<h4 id="s2475-title">问到时间戳时，讲师翻回结构图</h4>
<p>新增的绿箭头指向底部 Timestamp。可以确认时间是区块携带的字段；板书没有列出具体容差或拒收窗口，不据此补写参数。</p>
</div>
</div>
</div>
</section>

**问：有人给出更容易的解怎么办？** 诚实节点会检查并拒绝。**问：不断洪泛错误解呢？** 讲师说，验算很便宜，有利于迅速丢弃错误结果；这不等于给出了完整抗拒绝服务证明。

**问：时间戳是谁写的？矿工能不能故意报更晚，让系统降低难度？** 讲师说由矿工填写，但不能任意撒谎；随即明确承认自己不知道精确的时间戳检查规则。他提到的大致时间窗口不是已经核实的协议参数，本文不把它补成规范。

最后有人问 peer 从哪里得到待打包交易，讲师转到下一张示意图。42:48.960–42:57.280 没有字幕区间覆盖，不据此补造说明。

<span class="lecture-point" id="t2580" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=2580" title="从 43:00 打开原片（新标签页，原站可能有声音）">43:00</a>–45:00 矿工的本地交易池与候选区块

假设共同链头是 B5。矿工 i 已经拿一批交易形成候选 B6，反复试 nonce。此时继续收到的新交易放进本地缓冲池，等待以后打包。

<section class="lecture-slide rag-ppt" id="s2655" aria-labelledby="s2655-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2655-original" title="课堂板书 44:15 · 先把 B6 与右边的空框分开"><img src="assets/screen/mit-6824-19-t2655.webp" width="1635" height="919" alt="课堂板书 44:15：B6 候选指向 B5，右侧虚线框独立。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=2655" title="从 44:15 打开原片（新标签页，原站可能有声音）" aria-label="从 44:15 打开原片（新标签页，原站可能有声音）"><time>44:15</time></a></div></header>
<div>
<h4 id="s2655-title">先把 B6 与右边的空框分开</h4>
<p>左边 B5 已有前驱，候选 B6 里写着 txn，箭头回指 B5。右边另一个虚线框还没有连到链上。</p>
</div>
</div>
</div>
</section>

如果 i 成功挖出 B6，就从交易池选择下一批交易，形成引用 B6 的候选 B7，再开始哈希竞赛。如果其他人抢先产生 B7，它会转到这个新的链头，移走其中已被接受的交易，把剩下的交易留给后继候选块。

交易传播、交易池和最终块不是同一个东西：交易池只是本节点知道的待处理集合；谁先挖出可接受的区块，才决定此次纳入的具体内容。

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00 能否中途加交易，输掉竞赛会怎样

**问：尝试 nonce 的过程中，不能继续往候选块添加交易吗？反正还要不断试哈希。** 讲师先沿用示意图，说新交易放旁边等待；接着指出块大小有限，已经装满后就继续寻找解，直到自己成功或收到别人的新区块。

这里没有证明“挖矿期间绝不能更改候选交易”。更改内容会改变哈希输入，但不会损失一段已经接近完成的确定性解题进度；课堂采用的是固定候选块的简化流程。

**问：矿工会不会一直输，从来赚不到钱？** 会，讲师说自己用笔记本参与很可能没有收益。**问：交易池是本地的吗？** 是，每个节点根据自己收到的交易维护；选择交易的细节规则本讲不展开。客户端不必亲自联系所有节点，把交易交给一些 peer，由它们洪泛即可。

<section class="lecture-slide rag-ppt" id="s2865" aria-labelledby="s2865-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2865-original" title="课堂板书 47:45 · 后来收到的交易先落到哪里"><img src="assets/screen/mit-6824-19-t2865.webp" width="1635" height="919" alt="课堂板书 47:45：右侧框新增交易及流入箭头，左侧仍画 B5 和 B6。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=2865" title="从 47:45 打开原片（新标签页，原站可能有声音）" aria-label="从 47:45 打开原片（新标签页，原站可能有声音）"><time>47:45</time></a></div></header>
<div>
<h4 id="s2865-title">后来收到的交易先落到哪里</h4>
<p>顶上的 txns 箭头指进右边的框，而不是写回 B5。这个框是矿工 i 的本地待选集合，不是其他人已经共同承认的下一块。</p>
</div>
</div>
</div>
</section>

学生又问两个矿工几乎同时成功，其中一个把时间戳写得更早，会不会改变结果。讲师澄清，难度不是每块都任意更改，而是按一批已经形成的历史区块周期性调整；他没有给出精确周期数。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–50:00 软件实现和协议规则也要有共同基础

难度调整根据已经接受的过去区块进行；对同样的时间戳与确定性规则，参与者应算出同样结果。

**问：这是不是要求大家严格遵循相同规则？代码有 bug 怎么办？** 讲师承认，错误或后门会造成问题；整个系统仍依赖正确实现，就像操作系统有后门会影响其上服务一样。

**问：大家运行完全相同的代码吗？** 讲师说有不同版本，主要实现作为开源项目维护，有维护者和代码审阅。这里不能把“很多节点运行了某个版本”理解为该版本一定正确；后面会讨论规则变更导致的分叉。

> **信任校注：** 课堂口头提到“多数节点运行正确代码”。本讲 PoW 安全假设里的多数是相关挖矿算力，而不是可任意创建的节点身份数；全节点还要按自己接受的规则独立拒绝无效块。

## 两个后继都有效时怎样等确认？

<span class="lecture-point" id="t3000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）">50:00</a>–53:00 两个后继都有效时，继续等待更多工作

即使大家都遵循规则，也可能同时出现 B7′ 和 B7″。两名矿工可能几乎同时找到解，也可能因为网络慢，还没收到对方的块就独立找到后继。不同块内的交易集合可以不同。

<section class="lecture-slide rag-ppt" id="s3045" aria-labelledby="s3045-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3045-original" title="课堂板书 50:45 · B6 右边为什么同时有两个 B7"><img src="assets/screen/mit-6824-19-t3045.webp" width="1635" height="919" alt="课堂板书 50:45：B7′、B7″ 两个候选都回指同一 B6。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3045" title="从 50:45 打开原片（新标签页，原站可能有声音）" aria-label="从 50:45 打开原片（新标签页，原站可能有声音）"><time>50:45</time></a></div></header>
<div>
<h4 id="s3045-title">B6 右边为什么同时有两个 B7</h4>
<p>先看两根斜箭头，都回到 B6。上下两块是同一个位置的两个候选，不是前后相邻、可以按顺序同时执行的两块。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3105" aria-labelledby="s3105-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3105-original" title="课堂板书 51:45 · 把付款标在分歧的位置"><img src="assets/screen/mit-6824-19-t3105.webp" width="1635" height="919" alt="课堂板书 51:45：两候选分别标上给 Z 和给 Q 的付款，下方列两种分叉原因。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3105" title="从 51:45 打开原片（新标签页，原站可能有声音）" aria-label="从 51:45 打开原片（新标签页，原站可能有声音）"><time>51:45</time></a></div></header>
<div>
<h4 id="s3105-title">把付款标在分歧的位置</h4>
<p>上面绿色 Y→Z，下面是 Y→Q。蓝字把近乎同时出块、网络传播慢分成两项；即便消息都按规则发送，节点也可能先看到不同后继。</p>
</div>
</div>
</div>
</section>

例如一边有 Y→Z，另一边有 Y→Q。节点暂时保留分叉，等待某边被进一步扩展。若下面一支先出现 B8，就按照最长链规则转去那一支，继续在它后面挖矿。

<section class="lecture-slide rag-ppt" id="s3135" aria-labelledby="s3135-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3135-original" title="课堂板书 52:15 · 沿 B8 的箭头向左读"><img src="assets/screen/mit-6824-19-t3135.webp" width="1635" height="919" alt="课堂板书 52:15：B8 延长给 Q 的下支，最下面写节点切换。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3135" title="从 52:15 打开原片（新标签页，原站可能有声音）" aria-label="从 52:15 打开原片（新标签页，原站可能有声音）"><time>52:15</time></a></div></header>
<div>
<h4 id="s3135-title">沿 B8 的箭头向左读</h4>
<p>右边新添 B8，回指下方那块，而非上支。等难度示意中下支领先一块，所以底下写 Peer switches to longest fork。换支时共同的 B5、B6 不需要改写。</p>
</div>
</div>
</div>
</section>

上面分支里独有的交易会失去“已经在所选链上”的地位。这不意味着所有这些交易永远丢弃：仍合法、未与新链冲突的交易可以重新等待打包；相互冲突的那一笔则不能再次花同一输出。这里“最长”沿用课堂相同难度下的图解，实际比较应关注累计工作量。

<span class="lecture-point" id="t3180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3180" title="从 53:00 打开原片（新标签页，原站可能有声音）">53:00</a>–55:00 时间戳不能代替分叉选择规则

**问：网络延迟造成的两个块，不能根据矿工的时间戳判断哪个先完成吗？** 讲师说时间可能提供直觉，但真正采用的是后续区块带来的确认，依据哪条链继续增长选择分叉。不是让矿工自报的墙钟时间裁决交易历史。

再看双花的两个场景。若同一个诚实矿工收到 Y→Z 和 Y→Q，它会发现二者消耗同一资金，不能把两笔一起放进有效块。

更有意思的是，Y 把两笔交易发给不同 peer 集合。一边可能先挖出含 Y→Z 的块，另一边挖出含 Y→Q 的块，于是冲突表现为两个暂时分别有效的候选历史。

<section class="lecture-slide rag-ppt" id="s3315" aria-labelledby="s3315-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3315-original" title="课堂板书 55:15 · 付款入块之后，还要看它在什么位置"><img src="assets/screen/mit-6824-19-t3315.webp" width="1635" height="919" alt="课堂板书 55:15：两笔互相冲突的付款分别在两条等长支路上。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3315" title="从 55:15 打开原片（新标签页，原站可能有声音）" aria-label="从 55:15 打开原片（新标签页，原站可能有声音）"><time>55:15</time></a></div></header>
<div>
<h4 id="s3315-title">付款入块之后，还要看它在什么位置</h4>
<p>底部两格是共同前缀，分开后，上支是 Y→Z，下支是 Y→Q。此刻不能只凭上支出现过给 Z 的记录，就说另一支已经不可能胜出。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3300" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3300" title="从 55:00 打开原片（新标签页，原站可能有声音）">55:00</a>–58:00 等确认是在承担较小风险，不是在获得绝对不可逆

Z 若马上交付商品，可能正站在后来被抛弃的分支上。因此高价值支付要等更多区块盖在付款所在块后面。买拿铁与买车可以选择不同等待策略，因为损失规模不同。

这里的重要假设是攻击者算力小于诚实矿工的合计算力。诚实链平均增长更快，攻击者从落后位置重建一条替代链并追上的概率，随落后深度增加而降低。讲师口头在“不可能”和“不太可能”之间修正；正确理解是概率性安全，不是有限确认后的数学零风险。

<section class="lecture-slide rag-ppt" id="s3405" aria-labelledby="s3405-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3405-original" title="课堂板书 56:45 · 横线量的是付款之后的深度"><img src="assets/screen/mit-6824-19-t3405.webp" width="1635" height="919" alt="课堂板书 56:45：上方付款后叠加多个区块，下支仍停在给 Q 的块。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3405" title="从 56:45 打开原片（新标签页，原站可能有声音）" aria-label="从 56:45 打开原片（新标签页，原站可能有声音）"><time>56:45</time></a></div></header>
<div>
<h4 id="s3405-title">横线量的是付款之后的深度</h4>
<p>上支 Y→Z 后多了几个方框，下面一条横线把新增后继标了出来。讲师在比较等待前后的把握，没有在某个格子上标一条不可撤销的提交线。</p>
</div>
</div>
</div>
</section>

**问：这些谜题由谁分发？** 不需要专门的发题服务器。给定候选块与协议确定的目标，矿工自己就知道该寻找什么；难度的更新也来自共同规则，不是另一个可信中心的命令。

<span class="lecture-point" id="t3480" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3480" title="从 58:00 打开原片（新标签页，原站可能有声音）">58:00</a>–60:00 不需要先对候选交易集合达成一次共识

**问：交易经 gossip 传播之后，是不是大家先同意同一批交易组成一个块，然后一起解题？** 讲师纠正：不是。每名矿工独立收交易、选择内容并尝试挖矿。

如果矿工 i 的候选块胜出并被接受，这批交易才成为下一段历史。此前的共同前缀加上这个新区块形成账本次序；矿工在规则允许范围内决定块内内容。

这避免了“为了运行共识，先得就候选值完成一次共识”的循环。接下来要回答另一件事：大家为什么愿意不断投入计算来做这件事？

## 矿工激励、出块间隔与传输成本

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00 coinbase、补贴减半与手续费

每个块的第一笔特殊交易向矿工支付奖励。课堂用“从预留的池里领钱”描述有限发行额度，并说矿工把自己的公钥填在奖励交易里。

> **发行校注：** 白皮书 §6 说的是特殊交易按规则产生新币，不是从创世时已经铸好、可花费的普通资金池里转账。补贴额度受规则限制，不能把这个课堂比喻写成一个真实储备账户。

讲师给出的当时补贴是 6.25 BTC，并回忆之前为 12.5；每约 210,000 块减半，最终降到最小货币单位以下就不再继续发放。交易手续费则把输入与输出之间的差额贡献给矿工，即使还有补贴时也存在。

<section class="lecture-slide rag-ppt" id="s3720" aria-labelledby="s3720-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3720-original" title="课堂板书 62:00 · 6.25 BTC 写在哪一行旁边"><img src="assets/screen/mit-6824-19-t3720.webp" width="1635" height="919" alt="课堂板书 62:00：Miner incentive 旁写 6.25 BTC 和块内第一笔奖励交易。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3720" title="从 62:00 打开原片（新标签页，原站可能有声音）" aria-label="从 62:00 打开原片（新标签页，原站可能有声音）"><time>62:00</time></a></div></header>
<div>
<h4 id="s3720-title">6.25 BTC 写在哪一行旁边</h4>
<p>右上是 2021 课堂所举的补贴数字，正下方写第一笔交易给矿工奖励。普通支付的差额另算手续费，不能把这个数字套给每笔用户转账。</p>
</div>
</div>
</div>
</section>

因此奖励不是只有补贴一项。随着系统成功，矿工之间也出现激烈竞争，普通笔记本与专业设备的哈希能力差距很大。此处数值描述的是 2021 课堂，不是现行奖励查询。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–65:00 矿池平滑收益，十分钟属于全网

矿池把很多机器的挖矿能力合起来，再分享收入。单个小矿工可能很久没有中奖；合作后可以较稳定地分得收益。讲师提到当时几个大池合计占很高算力比例，这也是集中化风险，而不是本页对当前矿池份额的统计。

<section class="lecture-slide rag-ppt" id="s3810" aria-labelledby="s3810-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3810-original" title="课堂板书 63:30 · 从一笔奖励转到很多人分摊"><img src="assets/screen/mit-6824-19-t3810.webp" width="1635" height="919" alt="课堂板书 63:30：在矿工奖励下添写竞争与矿池。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3810" title="从 63:30 打开原片（新标签页，原站可能有声音）" aria-label="从 63:30 打开原片（新标签页，原站可能有声音）"><time>63:30</time></a></div></header>
<div>
<h4 id="s3810-title">从一笔奖励转到很多人分摊</h4>
<p>这页下方新添 Arms race 与 miner pools。全网多久产生下一块，和一个参与者多久分到一次收入，仍是不同的随机量。</p>
</div>
</div>
</div>
</section>

**问：既然需要一个 CPU 月，为什么十分钟就有块？** 因为许多机器一起尝试，每次都有概率幸运地找到有效 nonce。协议目标不是“每个人干满一个月”，而是根据全网能力调节平均产块间隔。

学生继续问，如果只有一个矿工或突然增加很多矿工，时间不就变了吗？讲师回答有变化，也有随机方差，难度选择使平均值趋向十分钟。这个回答应结合前面周期性调整理解：算力骤变不会在瞬间自动被完全抵消。

<span class="lecture-point" id="t3900" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=3900" title="从 65:00 打开原片（新标签页，原站可能有声音）">65:00</a>–68:00 会有无解谜题吗，币价下跌后谁继续挖

**问：某个谜题会不会没有解？** 讲师说他认为不会，可能花较长时间，但可以继续选择 nonce。这里的答复是直觉层面的；有限 nonce 空间并不保证任意固定候选头必有解，真实实现还可改变候选内容。本讲没有核对这些实现细节。

**问：奖励按币计价，但币价可能大跌，那继续挖矿的激励会不会不足？** 讲师承认，如果没人愿意投入资源，网络就无法按原样运转。他提出手续费可能上升；学生马上指出，高费也会抑制用户使用。讲师没有预言这个经济均衡，认为需要额外分析。

课堂提到约 2140 年后补贴耗尽的远期设想，随后补充专业哈希硬件、矿池，以及更快向 peer 传播新区块的网络优势。这些都是竞争的实际方向，不代表本讲证明了激励机制永远稳定。

<section class="lecture-slide rag-ppt" id="s4058" aria-labelledby="s4058-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4058-original" title="课堂板书 67:38 · 矿池以外，还有两项竞争条件"><img src="assets/screen/mit-6824-19-t4058.webp" width="1635" height="919" alt="课堂板书 67:38：竞争清单中列出矿池、专用硬件、高速链路。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=4058" title="从 67:38 打开原片（新标签页，原站可能有声音）" aria-label="从 67:38 打开原片（新标签页，原站可能有声音）"><time>67:38</time></a></div></header>
<div>
<h4 id="s4058-title">矿池以外，还有两项竞争条件</h4>
<p>下方继续添上专用硬件和高速连接。前者关乎单位时间计算量，后者关乎消息到达先后。右上依旧是课堂当年的补贴例子。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4080" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=4080" title="从 68:00 打开原片（新标签页，原站可能有声音）">68:00</a>–70:00 出块间隔、传播与吞吐的量纲

讲师把十分钟理解为比洪泛一个块所需时间大得多的间隔，大致想留出十倍量级的余量，从而减少双方几乎同时扩展的分叉。

块大小与平均间隔共同限制账本吞吐：每块容纳多少笔交易，除以平均多少秒一块，才得到每秒交易数。

<section class="lecture-slide rag-ppt" id="s4185" aria-labelledby="s4185-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4185-original" title="课堂板书 69:45 · 把这两行一起做量纲检查"><img src="assets/screen/mit-6824-19-t4185.webp" width="1635" height="919" alt="课堂板书 69:45：Practical issues 页对照十分钟、十倍传播余量、区块大小与每秒交易数。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=4185" title="从 69:45 打开原片（新标签页，原站可能有声音）" aria-label="从 69:45 打开原片（新标签页，原站可能有声音）"><time>69:45</time></a></div></header>
<div>
<h4 id="s4185-title">把这两行一起做量纲检查</h4>
<p>上面用十分钟和网络扩散时间作量级比较，第二行写 block size determines txn/s。这里没有写“每秒几千笔”的数值；从一块的字节数走到 txn/s，还差每笔字节数和平均间隔。</p>
</div>
</div>
</div>
</section>

> **数字疑点：** 69:40 左右字幕明确出现“每秒几千笔”及与 Visa 比较的说法；这与同段“约一 MB、十分钟一块”的量纲不相容。讲义另把约 4000 tps 放在 CPU 签名检查能力讨论中，可能混合了两个瓶颈。板书只写了决定吞吐的因素，并没有给出该数值。不能据此报告 Bitcoin 链上吞吐为数千 tps。以每笔 250 字节作纯示意，$10^6/(250\times600)\approx6.7$ tps；这只是量纲反证，不是现代网络实测，也不把口误归因确定为讲师或 ASR。

<span class="lecture-point" id="t4200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=4200" title="从 70:00 打开原片（新标签页，原站可能有声音）">70:00</a>–72:00 改参数与改验证规则不是一回事

有些变化已经包含在协议里，例如按历史时间戳调整难度。节点执行同一个确定性函数，不需要每次调整都重新投票决定新规则。

另一些变化涉及旧软件和新软件是否认可同样的区块。课堂用 soft fork、hard fork 区分变化，提到软件逐步升级时可能出现分歧，以及过去围绕块大小的争论导致不同群体选择不同分支。

<section class="lecture-slide rag-ppt" id="s4275" aria-labelledby="s4275-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4275-original" title="课堂板书 71:15 · 哪些变化已经写进旧规则"><img src="assets/screen/mit-6824-19-t4275.webp" width="1635" height="919" alt="课堂板书 71:15：实际问题页在吞吐量下增加规则变更和软分叉。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=4275" title="从 71:15 打开原片（新标签页，原站可能有声音）" aria-label="从 71:15 打开原片（新标签页，原站可能有声音）"><time>71:15</time></a></div></header>
<div>
<h4 id="s4275-title">哪些变化已经写进旧规则</h4>
<p>Changes require consensus 下面先列前导零的例子，再另列 soft fork。前一项可以是旧程序按共同历史算出的新值，和换掉判断合法性的函数不同。</p>
</div>
</div>
</div>
</section>

> **概念校注：** 课堂对软分叉的表述比较宽泛，字幕还出现“incompatible”。应区分：规则收紧可以使新规则有效的块仍被旧规则接受；若新规则允许旧规则拒绝的块，就存在硬分叉的兼容性问题。这和同一规则下两名矿工同时找到块造成的短暂分叉不是同一类事件；本讲不提供具体升级协议。

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–74:00 硬分叉后的余额与价值：学生补充不等于价格定律

**问：如果有两条不同区块链，用户自己选择在哪条链交易吗？原先拥有的币会不会在两边都有？** 讲师先指出共同前缀两边都有，但对继续花费的细节没有给出完整答案。

一名学生以 Bitcoin Cash 为例补充：分叉时两边都继承此前的记录，但这不意味着持有者的总经济价值自动翻倍。他把它类比为股票拆分，说市场会重新给两种资产定价。

<section class="lecture-slide rag-ppt" id="s4425" aria-labelledby="s4425-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4425-original" title="课堂板书 73:45 · 不要把右下的分岔当成普通竞争"><img src="assets/screen/mit-6824-19-t4425.webp" width="1635" height="919" alt="课堂板书 73:45：软分叉、硬分叉并列，右下的分岔对应规则不再一致。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=4425" title="从 73:45 打开原片（新标签页，原站可能有声音）" aria-label="从 73:45 打开原片（新标签页，原站可能有声音）"><time>73:45</time></a></div></header>
<div>
<h4 id="s4425-title">不要把右下的分岔当成普通竞争</h4>
<p>底部把 soft fork 和 hard fork 分列，右下又从 hard fork 引出两支。这里讨论参与者对规则是否相容，不是前面 B7 两个候选都按同一规则有效的情况。</p>
</div>
</div>
</div>
</section>

这个类比在课堂上帮助区分“两套账本上的数额”和“现实市场价值”，不能当成价格严格守恒的定理，也不能由此断言所有分叉都有相同重放保护或交易兼容性。课堂没有核对这些具体机制。

<span class="lecture-point" id="t4440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=4440" title="从 74:00 打开原片（新标签页，原站可能有声音）">74:00</a>–76:00 程序崩溃后继续总结

讲师开始总结：这是一个允许潜在拜占庭参与者的开放分布式系统，公共账本给交易建立共同次序，使人们能够判断资金归属并避免重复花费。

约 74:44 字幕中他说程序崩溃、请稍等。原始字幕在 74:49.120–74:54.840、74:57.840–75:08.840 等位置有间隙，后一处为全片最大、11 秒的字幕并集间隙。约 74:45 原片可见共享区转黑；约 75:14 已重新写出总结页的第一行。这些画面不能补出空隙中的发言。

恢复后讲师继续强调核心：PoW 决定谁有机会扩展链，后续工作让大家倾向同一份账本。没有宣布或进行分组讨论的字幕证据。

<section class="lecture-slide rag-ppt" id="s4575" aria-labelledby="s4575-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4575-original" title="课堂板书 76:15 · 共享恢复以后，三行总结重新写齐"><img src="assets/screen/mit-6824-19-t4575.webp" width="1704" height="958" alt="课堂板书 76:15：Summary 列分布式共识、公共账本与 PoW。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=4575" title="从 76:15 打开原片（新标签页，原站可能有声音）" aria-label="从 76:15 打开原片（新标签页，原站可能有声音）"><time>76:15</time></a></div></header>
<div>
<h4 id="s4575-title">共享恢复以后，三行总结重新写齐</h4>
<p>从上到下是有拜占庭参与者的分布式共识、公共账本、PoW。这是恢复后可辨的总结页；它没有把开放参与等同于取消所有信任前提。</p>
</div>
</div>
</div>
</section>

## 课后追问：成员资格和验证边界

<span class="lecture-point" id="t4560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）">76:00</a>–79:00 课后问答：权益证明、委员会与保存日志

正式讲授结束，讲师允许有事的同学离开，并提醒星期四是 hacking day，没有课；星期五是当时项目或 Lab 4 的截止节点。这是 2021 班级安排，不是固定 2026 实验的新要求。

**问：能否多谈谈权益证明？** 讲师说只提供大致方向：共识影响力与权益相关，权益越多也越有理由维护系统价值。**追问：这会变成确定性选择吗？** 不一定，取决于协议。以 Algorand 为例，会有 leader 和委员会选择，其中包含随机性，目的是不让攻击者轻易操纵选择过程。

> **ASR 校注：** 这里的 “el grant” 按上下文整理为 Algorand；约 78 分钟字幕出现 “so that the attacker can like win the game”，否定关系疑似丢失，不能据此写成随机化旨在帮助攻击者。未回听音轨，保留这一识别边界。

**问：矿工验证交易是不是需要账本，几 GB 会不会很大？** 讲师说可以保留完整副本，普通合理配置的机器在当时可以处理；后面的问答还会进一步区分压缩状态与完整历史。

<span class="lecture-point" id="t4740" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=4740" title="从 79:00 打开原片（新标签页，原站可能有声音）">79:00</a>–80:00 课后问答：实验设计讨论

学生问能否用课堂时间讨论当时 Lab 3、Lab 4 的设计，因为题目比之前更开放。讲师承认，尤其 Lab 4 有更多设计空间，但课程剩余时间有限，而且不是所有人都做了 Lab 4，所以暂未安排统一讲解。

他建议同学到 office hours 找助教，或以后再联系他讨论。这里没有给出实验实现或完整答案；这些是 2021 实验编号，不能套进固定 2026 的同号目录。

<span class="lecture-point" id="t4800" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=yB6m8EjAqPU&amp;t=4800" title="从 80:00 打开原片（新标签页，原站可能有声音）">80:00</a>–82:44 课后问答：压缩状态、历史存档与验证边界

学生引用白皮书 §7：当某笔资金的最新交易已埋在足够多块之下，可以丢弃更早的已花费交易来节省空间。既然区块链不是保存所有交易吗，为什么又能删除？

讲师用快照类比解释：维护一份代表当前未花费资金的紧凑状态，就不必每次检查都从创世块扫描整个日志。验证时通常查一个数据结构，记录尚未花费的输出；要从头重建状态，仍可以下载并重放完整历史。

学生追问，若大家都压缩，谁保留全部历史？讲师说愿意保存的节点可以保留完整副本，历史在网络中有副本。最后又说某种简化信息只能证明一笔交易曾出现，不足以独立验证交易。此处字幕中的 “this” 指代不明确。约 80:50 到 82:30 的采样仍是前面矿工 i、B5、B6 和交易池那一页，未见新的压缩示意，不能强行把它解释为“有 UTXO 状态也永远必须保存全部旧块”。

> **边界校注：** 应分开理解三种资料：当前可花费状态用于状态转换验证；完整历史用于从头重建与独立追溯；区块头加 Merkle 路径证明包含关系，不能单独替代全部交易有效性检查。白皮书 §7、§8 各自说明压缩与 SPV，详见课程资料 §4。原始最后字幕结束于 82:45.520，标题按元数据 82:44 收束。

## 引用与来源

- 课堂画面：Frans Kaashoek，MIT 6.824 Spring 2021，频道 MIT 6.824: Distributed Systems，[第 19 讲原片](https://www.youtube.com/watch?v=yB6m8EjAqPU)。本页选取 31 帧，裁去软件边框，遮去与授课无关的会议角标。图边时间可直达采样秒，不表示换页；小节时间沿用字幕分段。图旁中文为编者读图，非讲者逐字原话。视频标注 Creative Commons Attribution，未注明具体版本；未核音。

- Frans Kaashoek，MIT 6.824 Spring 2021 L19；独立获取 `yB6m8EjAqPU` 的英文原语言 ASR 与白名单元数据。标题原样含 `Peer-to-Peeer` 拼写。2163 条字幕已通过无损按分钟分组顺序全文阅读，原始时间、全部间隙与段落索引见 `sources/p7-lec19/`。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-bitcoin.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/bitcoin-faq.txt)全文用于术语与语义复核；课程自有文本 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)，不延伸到外链论文与视频。
- 本文按课堂顺序整理，结合原片中可辨认的手写和示意图，未回听音轨。SUNDR、Byzantine、nonce、miner 等常见错识按上下文校订；SHA-1、吞吐数字、时间戳规则、软硬分叉、末尾压缩问答的未决部分已单列。
- 两份指定阅读的自主精读、Nielsen 原站 404 与 UBC 替代快照、历史协议边界见[课程资料](#/c/mit-6.824-2021/lec/lec19?v=materials)；不变量和自测见[课程笔记](#/c/mit-6.824-2021/lec/lec19?v=notes)。

---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 18: Fork Consistency, SUNDR；视频 FxwjSs_xSBM 的英文原语言自动字幕
video: Lecture 18: Fork Consistency, SUNDR · 91:04 · MIT 6.824: Distributed Systems · 上传 2021-05-06
license: 本视频独立查询标注 Creative Commons Attribution license (reuse allowed)，未给具体版本；本文为自主中文逐段整理译述。 板书及原片内引图分别归讲者与原作者。
status: 全部 2149 条字幕按原顺序文本阅读，35 段覆盖可辨认授课与课后问答；已按原片核对板书、课堂引图与共享中断，未回听音轨。两次 Zoom 故障及分组空白单列。字幕并集有 153 个间隙、共 686.690 秒，最长 182.720 秒；这不是静音检测。原始末条结束 91:05.920，超过整数片长 1920 ms，原件保留。
---

# L18 中文译稿：SUNDR 与无法悄悄合拢的分叉

<style>
.reading :not(pre) > code {overflow-wrap:anywhere}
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

先盯住 C 返回给应用的两个文件，再回头看日志开头的 prefix。讲师会把同一个案例画两遍：第一次只记写，第二次把 C 的读也算一次操作。比较两幅图时，最要紧的是找出 C 首次读完以后必须保留的那一格。

## 服务器不再可信，客户端还能确认什么？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00 从合作的服务器转向可能故意违约的参与者

讲师确认声音正常，回应聊天区：讲义将在课后发布。今天开始最后一个主题——去中心化系统。这里的“去中心化”主要指，没有单一权威机构可以作为整个系统的信任中心。

此前讨论的大多数系统，其服务器属于同一机构，机器之间按协议合作。大家常问：没有共同信任中心时怎么办？接下来三篇论文将从这个方向讨论。

困难不仅是节点会崩溃。拜占庭参与者可能有时遵守协议，有时故意违反：捏造消息、改变发送顺序、欺骗别人，为自己谋利。以前分析 Raft 等协议时，基本假定参与者按规则执行；现在证明协议性质，还必须考虑攻击者能怎样破坏它。

<section class="lecture-slide rag-ppt" id="s0169" aria-labelledby="s0169-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0169-original" title="课堂板书 02:49 · 先读题目里的引号"><img src="assets/screen/mit-6824-18-t0169.webp" width="1646" height="923" alt="课堂板书 02:49：SUNDR 2004 下方有带引号的去中心化一词和拜占庭参与者。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=169" title="从 02:49 打开原片（新标签页，原站可能有声音）" aria-label="从 02:49 打开原片（新标签页，原站可能有声音）"><time>02:49</time></a></div></header>
<div>
<h4 id="s0169-title">先读题目里的引号</h4>
<p>decentralized 两边有引号，下一行写 Byzantine participants。这里要放松的是对参与者的信任，不能由标题推出文件一定分散在许多台机器上。</p>
</div>
</div>
</div>
</section>

> **模型校注：** SUNDR 本身仍有一个集中式存储服务器。它属于这组课程，是因为不要求信任该服务器，而不是因为它把存储自动变成了无中心的点对点网络。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00 为什么学习一个未被广泛直接部署的设计

这些问题位于分布式系统与安全的交叉处。签名、哈希等密码学工具会帮助我们取得进展。SUNDR 也是 MIT 6.858 使用的论文；在那里更偏重安全，这里更偏重分布式语义。

对于“哪里实际用了 SUNDR”的提问，讲师说自己不知道广泛直接实现整个 SUNDR 的产品，提到了 6.858 的实验／默认项目，以及直接受到它影响的 Keybase。Keybase 当时已被 Zoom 收购。

学习价值主要在思想，尤其是**对操作日志及其历史签名**。即使论文最终不照搬最笨的日志方案，这个概念设计仍能帮助理解 Git、Bitcoin 等系统中的相关结构。之后课程还会继续讲加密账本。

<section class="lecture-slide rag-ppt" id="s0348" aria-labelledby="s0348-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0348-original" title="课堂板书 05:48 · 6.858 的编号有两种记载"><img src="assets/screen/mit-6824-18-t0348.webp" width="1646" height="923" alt="课堂板书 05:48：右侧 6.858 下明确手写 Lab 4，底部列 Git、Bitcoin、Keybase。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=348" title="从 05:48 打开原片（新标签页，原站可能有声音）" aria-label="从 05:48 打开原片（新标签页，原站可能有声音）"><time>05:48</time></a></div></header>
<div>
<h4 id="s0348-title">6.858 的编号有两种记载</h4>
<p>右边从 6.858 引出的箭头指向 Lab 4。左下从 signed log 引到 Git、Bitcoin、Keybase。这一页能确认课堂写了哪个数字，却不决定另一门课的实际作业编排。</p>
</div>
</div>
</div>
</section>

讲师问有没有开场问题，随后转入系统设定。

> **整理边界：** 6.858 旁的原片板书明确写 Lab 4，与此处 ASR 的 “lab four” 一致；2021 书面讲义却写 “lab 5”。保留这个差别，不据此给出可执行的实验编号。产品采用情况保留为 2021 年讲师的陈述，未验证其今日实现。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–10:00 与 Frangipani 相似的架构，更强的攻击模型

系统是一个网络文件系统：多个客户端创建、读取文件，服务器保存共享数据。可以联系之前的 Frangipani，但关键区别是这里的服务器可能完全被攻击者控制。

<section class="lecture-slide rag-ppt" id="s0435" aria-labelledby="s0435-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0435-original" title="课堂板书 07:15 · 明明画了一个 FS，为什么还在讲去中心化？"><img src="assets/screen/mit-6824-18-t0435.webp" width="1646" height="924" alt="课堂板书 07:15：两个 C 以 create 和 read 连接到同一台标为 Byzantine 的 FS。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=435" title="从 07:15 打开原片（新标签页，原站可能有声音）" aria-label="从 07:15 打开原片（新标签页，原站可能有声音）"><time>07:15</time></a></div></header>
<div>
<h4 id="s0435-title">明明画了一个 FS，为什么还在讲去中心化？</h4>
<p>上面的 C 创建文件，下面的 C 读取。两个客户端都连到同一个 FS；注意框下的 Byzantine 箭头。这台服务器提供存储，却不负责最后判定数据是否可信。</p>
</div>
</div>
</div>
</section>

所谓拜占庭服务器，可以随意回答 RPC、编造自己的消息。攻击者可能利用软件漏洞提权、猜中管理员弱密码、进入机房控制硬件，或贿赂运维人员；也可能与某些恶意客户端串通。这个模型把多种实际入侵方式统一成“攻击者完全掌握服务端”。

SUNDR 尽量让服务器简单，接近 Petal 那样的块存储，再加少量协调功能。真正的文件系统由客户端实现：应用发起 create、read，客户端把它们转换成读写块，再从块构造文件系统视图。不是让恶意服务器替客户端解释整个文件系统。

<span class="lecture-point" id="t0600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=600" title="从 10:00 打开原片（新标签页，原站可能有声音）">10:00</a>–14:00 要保护的是完整性，代码仓库是动机

Frangipani 的讨论中，底层存储和各个文件服务器通常被信任；这里服务端和其他用户都可能不可信。诚实客户端仍须守住自己的密钥和本地状态，不能把“其他用户可能恶意”读成“连受保护客户端自身也可完全失守”。

<section class="lecture-slide rag-ppt" id="s0645" aria-labelledby="s0645-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0645-original" title="课堂板书 10:45 · 把文件操作移到客户端理解"><img src="assets/screen/mit-6824-18-t0645.webp" width="1646" height="924" alt="课堂板书 10:45：两个客户端旁补出文件操作，服务器处写 Petal 式块设备。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=645" title="从 10:45 打开原片（新标签页，原站可能有声音）" aria-label="从 10:45 打开原片（新标签页，原站可能有声音）"><time>10:45</time></a></div></header>
<div>
<h4 id="s0645-title">把文件操作移到客户端理解</h4>
<p>绿字把 create f、read f 写在客户端一边，跨到服务器的箭头上改标 blocks。框内补了 Petal、block device。绿笔是在分配职责，不是把 Petal 的故障模型照搬进来。</p>
</div>
</div>
</div>
</section>

本论文聚焦 **integrity，完整性**：客户端能发现未授权修改和不一致。它不主要讨论 confidentiality，即不让别人看到明文。资料是否公开，与能否验证内容正确，是两回事。

设多人共同维护一个软件项目。攻击者侵入代码仓库，加入难以察觉的后门，随后软件被部署到大量机器，危害会传播。讲师提到论文中的 2003 年 Debian 开发集群入侵：开发一度暂停，管理员必须检查哪些文件可信、哪些可能受到修改。还提到 Ubuntu／Canonical 的后续事件，口述对年份不确定，板书年份也有叠笔，2021 书面讲义记为 2019。

<section class="lecture-slide rag-ppt" id="s0829" aria-labelledby="s0829-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0829-original" title="课堂板书 13:49 · 从源码仓库看完整性"><img src="assets/screen/mit-6824-18-t0829.webp" width="1646" height="924" alt="课堂板书 13:49：两位开发者共用源码仓库，板书下列 Debian/Linux 和 Ubuntu。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=829" title="从 13:49 打开原片（新标签页，原站可能有声音）" aria-label="从 13:49 打开原片（新标签页，原站可能有声音）"><time>13:49</time></a></div></header>
<div>
<h4 id="s0829-title">从源码仓库看完整性</h4>
<p>两个开发者的箭头都进了 src repo。右下 Debian/Linux 后写 2003，Ubuntu 后的年份有叠笔；书面讲义把 Canonical 事件列在 2019 年。这里要说明的是事后核查的负担。</p>
</div>
</div>
</div>
</section>

接下来用更小的教学例子追踪协议。

> **事实边界：** 论文第 1 页确认 Debian 开发集群被攻破及停工人工核查，没有证明所有发行版都已被植入后门。Canonical 链接标题还明确写 Ubuntu 源码未受影响；此处不能把威胁举例升级为已确认的软件供应链感染事实。

<span class="lecture-point" id="t0840" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=840" title="从 14:00 打开原片（新标签页，原站可能有声音）">14:00</a>–17:00 Zoobar：身份认证和真实支付必须一起理解

讲师借用 6.858 的 Zoobar 应用。它像一个虚拟银行，注册用户之间可以转移虚拟积分。源码中，`auth.py` 负责认证，`bank.py` 负责转账。

设 A、B、C 三个开发者想把它变成真实服务，分工如下：

- A 修改 `auth.py`，改用 MIT 证书验证用户身份，能够知道真正登录的是谁。
- B 修改 `bank.py`，把转账连接到 TechCash，涉及真实资金。
- C 取出代码、安装到机器上，对 MIT 社区开放。

<section class="lecture-slide rag-ppt" id="s0978" aria-labelledby="s0978-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0978-original" title="课堂板书 16:18 · 先找 A、B 各自改的是哪一个文件"><img src="assets/screen/mit-6824-18-t0978.webp" width="1646" height="924" alt="课堂板书 16:18：A 对应 auth.py，B 对应 bank.py，右侧为两文件目录。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=978" title="从 16:18 打开原片（新标签页，原站可能有声音）" aria-label="从 16:18 打开原片（新标签页，原站可能有声音）"><time>16:18</time></a></div></header>
<div>
<h4 id="s0978-title">先找 A、B 各自改的是哪一个文件</h4>
<p>右侧 /zoobar 下只有两行；对照左边，auth.py 与 MIT 证书对应，bank.py 与 TechCash 对应。读图时先记住前者是后者的业务前提。</p>
</div>
</div>
</div>
</section>

讲师强调这只是教学假设，不是在推荐把练习应用直接接入真实支付。例子的关键是依赖关系：B 的改动之所以看似合理，是因为有 A 的强认证改动作为前提。

<span class="lecture-point" id="t1020" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=1020" title="从 17:00 打开原片（新标签页，原站可能有声音）">17:00</a>–21:00 两种攻击：伪造文件与拼接合法旧新版本

如果服务器被攻破，最明显的坏结果是直接给 C 任意代码。例如悄悄删除证书检查，C 没有办法确认取到的是 A、B 真正制作的版本。

<section class="lecture-slide rag-ppt" id="s1039" aria-labelledby="s1039-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1039-original" title="课堂板书 17:19 · C 没有改代码，却要判断能否部署"><img src="assets/screen/mit-6824-18-t1039.webp" width="1646" height="924" alt="课堂板书 17:19：增加负责部署的 C 与指向不可信文件服务器的标注。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=1039" title="从 17:19 打开原片（新标签页，原站可能有声音）" aria-label="从 17:19 打开原片（新标签页，原站可能有声音）"><time>17:19</time></a></div></header>
<div>
<h4 id="s1039-title">C 没有改代码，却要判断能否部署</h4>
<p>左下多了 C: deploy SW，中央 FS 上方又添 Byzantine。C 接触的是服务器交付的组合，不会自动继承 A、B 当时讨论的上下文。</p>
</div>
</div>
</div>
</section>

还有更隐蔽的攻击：服务器给 C **新版 `bank.py`，配旧版 `auth.py`**。每个文件都可能真由开发者写过，服务器不必改任何字节，但组合后真实支付已开启，认证却仍然很弱。

<section class="lecture-slide rag-ppt" id="s1188" aria-labelledby="s1188-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1188-original" title="课堂板书 19:48 · 右下的 w.o. 是哪一步缺失了"><img src="assets/screen/mit-6824-18-t1188.webp" width="1646" height="924" alt="课堂板书 19:48：右侧写两种坏结果，第二种是有 bank.py 而没有 auth.py 的更新。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=1188" title="从 19:48 打开原片（新标签页，原站可能有声音）" aria-label="从 19:48 打开原片（新标签页，原站可能有声音）"><time>19:48</time></a></div></header>
<div>
<h4 id="s1188-title">右下的 w.o. 是哪一步缺失了</h4>
<p>第二条结果把 bank.py 与 changes to auth.py 写在一起，中间的 w.o. 是 without。问题不是新支付文件本身写错，而是它依赖的认证改动没有一起交付。</p>
</div>
</div>
</div>
</section>

**问：第二种情况具体错在哪里？**

答：认证不再使用 MIT 证书，系统无法可靠确认登录者是谁，普通 Zoobar 账号也可能接触真实支付。

另一个提问涉及开发者是否已经协作或知道更新。讲师限定例子：A、B 是团队，分好工并联系，做完后告诉 C 可以部署。这里讨论的是服务器怎样欺骗部署者，不是开发者从未协调的另一种应用错误。

随后开始看一个过于简单、但能提供起点的设计。

## 一个文件真实，不等于整段历史完整

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00 单文件签名能阻止随意篡改

最简单的办法：每个作者对自己写出的文件内容签名。A 修改 `auth.py` 后附上签名；C 下载后验证，确认这份数据由 A 授权产生。

先假定每个用户都有公私钥对，私钥保密，其他用户知道公钥属于谁。公钥分发稍后简述，不在这里深入安全课程的全部背景。

<section class="lecture-slide rag-ppt" id="s1367" aria-labelledby="s1367-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1367-original" title="课堂板书 22:47 · 先只核对数据的来源"><img src="assets/screen/mit-6824-18-t1367.webp" width="1646" height="924" alt="课堂板书 22:47：A 的文件数据框下有签名标记，C 负责检查。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=1367" title="从 22:47 打开原片（新标签页，原站可能有声音）" aria-label="从 22:47 打开原片（新标签页，原站可能有声音）"><time>22:47</time></a></div></header>
<div>
<h4 id="s1367-title">先只核对数据的来源</h4>
<p>Too simple design 的框内写 auth.py、data，下面另写 Signature，左下是 C checks signature。图中的钥匙缩记不足以给出完整签名规则；此时先问，C 还缺哪一项上下文？</p>
</div>
</div>
</div>
</section>

攻击者若改了文件数据却沿用旧签名，验证就失败。因此前一种“服务器随意注入自己的代码”被阻止了。

不过，仅签文件数据还没有绑定它的名字：服务器可以把另一个合法签名文件冒充 `auth.py`。一个直接补救是把文件名也放入签名覆盖范围。

> **密码学校注：** 本段字幕出现“用公钥签名”的说法，画面只写了密钥缩记，并未把两种密钥的用途分列。正确规则是作者用私钥签名，读者用对应公钥验证。后文据这一规则整理，不把 ASR／口头简化写成算法定义。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00 签名正确，不等于版本正确或目录完整

绑定文件名仍然不能阻止服务器返回旧版本，也不能阻止它把若干文件的新旧版本混合。每个文件的签名独立正确，并不说明这些文件共同构成一个合适的历史状态。

<section class="lecture-slide rag-ppt" id="s1490" aria-labelledby="s1490-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1490-original" title="课堂板书 24:50 · 从数据再走到文件名"><img src="assets/screen/mit-6824-18-t1490.webp" width="1646" height="924" alt="课堂板书 24:50：右边出现另一文件的问题，左边 data 之后补上名称。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=1490" title="从 24:50 打开原片（新标签页，原站可能有声音）" aria-label="从 24:50 打开原片（新标签页，原站可能有声音）"><time>24:50</time></a></div></header>
<div>
<h4 id="s1490-title">从数据再走到文件名</h4>
<p>第一项旁有对号，第二项却写 another file。注意 data 后面补出的加号和名字缩写：核对字节的来源，和确认这些字节应该放在这个路径，仍是两次判断。</p>
</div>
</div>
</div>
</section>

Zoobar 的第二种攻击因此仍然成立：旧 `auth.py` 的签名完全有效，新 `bank.py` 的签名也完全有效，部署组合却出错。

服务器还可以声称某个文件不存在。如果客户端只有一堆彼此无关的文件签名，缺少完整目录视图，就没有充分证据判断这个说法是否真实。

<section class="lecture-slide rag-ppt" id="s1608" aria-labelledby="s1608-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1608-original" title="课堂板书 26:48 · 问完“是不是它”，还得问“有没有别的”"><img src="assets/screen/mit-6824-18-t1608.webp" width="1646" height="924" alt="课堂板书 26:48：右下两条分别讨论旧内容和声称文件不存在。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=1608" title="从 26:48 打开原片（新标签页，原站可能有声音）" aria-label="从 26:48 打开原片（新标签页，原站可能有声音）"><time>26:48</time></a></div></header>
<div>
<h4 id="s1608-title">问完“是不是它”，还得问“有没有别的”</h4>
<p>右边第三项写 old content，第四项则是 file doesn’t exist。一份独立的签名，既没有列出后续版本，也没有列出这个目录应当包含的全部名字。</p>
</div>
</div>
</div>
</section>

所以需要把文件、目录内容和版本关系连起来，并处理谁有权修改什么。只验证“某人曾签过这串字节”不够。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:22 用带历史承诺的日志把操作连起来

核心概念是**签名操作日志**。服务器存日志，客户端解释日志并重建文件系统。它与此前用日志推导恢复正确性的思路相似，只是现在还要防恶意改写历史。

讲师按例子排列：A 修改 `auth.py`，B 修改 `bank.py`，之后 C 读取两个文件。日志不仅有 modify，也有 fetch；为什么读也记日志，会作为课堂题讨论。

<section class="lecture-slide rag-ppt" id="s1818" aria-labelledby="s1818-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1818-original" title="课堂板书 30:18 · 从文件列表改画成四个操作格"><img src="assets/screen/mit-6824-18-t1818.webp" width="1646" height="924" alt="课堂板书 30:18：日志从两次 modify 延伸到 C 的两次 fetch，每个格有签名标记。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=1818" title="从 30:18 打开原片（新标签页，原站可能有声音）" aria-label="从 30:18 打开原片（新标签页，原站可能有声音）"><time>30:18</time></a></div></header>
<div>
<h4 id="s1818-title">从文件列表改画成四个操作格</h4>
<p>左侧省略号代表更早历史。接下来是 A 改认证、B 改支付，再接 C 的两次 fetch。末两格也标了 C 的签名；分组题要解释的就是它们。</p>
</div>
</div>
</div>
</section>

最重要的规则是：一项记录的签名不只覆盖该记录，也覆盖它之前的整个日志前缀。B 签署自己的改动时，同时承诺了它看到的 A 的改动。

<span class="lecture-point" id="t1822" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=1822" title="从 30:22 打开原片（新标签页，原站可能有声音）">30:22</a>–33:20 Zoom 断连与恢复

讲师停下来确认大家是否听得到：自己通常用电脑和 iPad 同时进入 Zoom，iPad 刚掉出了会议。同学最初说能听到。

<section class="lecture-slide rag-ppt" id="s1848" aria-labelledby="s1848-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1848-original" title="课堂板书 30:48 · 第一次中断前留下的左箭头"><img src="assets/screen/mit-6824-18-t1848.webp" width="1646" height="924" alt="课堂板书 30:48：从第一格签名向左画出一支前缀箭头，第二支还没出现。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=1848" title="从 30:48 打开原片（新标签页，原站可能有声音）" aria-label="从 30:48 打开原片（新标签页，原站可能有声音）"><time>30:48</time></a></div></header>
<div>
<h4 id="s1848-title">第一次中断前留下的左箭头</h4>
<p>这时只有从 A 那格往左的长箭头。箭头不是传送文件，而是说 A 签当前操作时还承认左边的历史。共享恢复后可对照 B 下方多出来的第二支。</p>
</div>
</div>
</div>
</section>

随后字幕出现“好像讲师掉线了”，约 32:04.880 讲师回来，再次检查声音，说自己被登出又登录，开玩笑说可能有拜占庭服务器在作怪。接下来恢复摄像头和会议设置，同学提醒屏幕还没有共享。

这一段有真实字幕空隙，例如 31:33.840–32:04.880。原片在这一带从共享画布切到会议画面。能看到共享中断，却不能由此补出空白里的课堂发言。

<span class="lecture-point" id="t2000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=2000" title="从 33:20 打开原片（新标签页，原站可能有声音）">33:20</a>–35:30 前缀哈希必须被下一项签名保护

恢复后，讲师重述刚才的关键点：签名覆盖当前记录及此前所有记录。可以用前缀的密码学哈希表示之前的内容，再把该哈希包含在当前签名里。

同学再次提醒看不到屏幕；讲师发现 Zoom 似乎认为已经共享，实际没有显示，重新操作后同学确认能看见。讲师说此前图还没有改，只准备画下一条箭头。

<section class="lecture-slide rag-ppt" id="s2089" aria-labelledby="s2089-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2089-original" title="课堂板书 34:49 · 恢复共享后，第二支箭头从 B 开始"><img src="assets/screen/mit-6824-18-t2089.webp" width="1646" height="924" alt="课堂板书 34:49：A 和 B 两格分别向左伸出长短不同的前缀箭头。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=2089" title="从 34:49 打开原片（新标签页，原站可能有声音）" aria-label="从 34:49 打开原片（新标签页，原站可能有声音）"><time>34:49</time></a></div></header>
<div>
<h4 id="s2089-title">恢复共享后，第二支箭头从 B 开始</h4>
<p>下方新箭头从 B 那一格回指，比 A 的箭头多跨了一格。B 看到的过去里已经有 A。读这两支箭头时，还要把签名所在格本身算进去。</p>
</div>
</div>
</div>
</section>

B 的签名也覆盖 A 的修改。因此，C 看见 B 的操作时，服务器不能从它前面删去 A 的操作：删去后前缀哈希变化，B 的签名就对不上。服务器终于不能任意挑选中间记录了。

> **ASR 校注：** 33 分钟处出现 “does not cover … but also covers …” 的矛盾句式。结合前后讲解和讲义，含义是“不仅覆盖当前项，还覆盖前缀”，不是排除当前项。

<span class="lecture-point" id="t2130" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=2130" title="从 35:30 打开原片（新标签页，原站可能有声音）">35:30</a>–38:00 检查签名时，还要知道谁有权签

客户端下载日志后先检查签名。但用谁的公钥？不能只相信记录里自称的作者，否则攻击者拿自己的钥匙签一下也会通过密码学运算。

<section class="lecture-slide rag-ppt" id="s2145" aria-labelledby="s2145-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2145-original" title="课堂板书 35:45 · 先圈住 B，再试着忽略 A"><img src="assets/screen/mit-6824-18-t2145.webp" width="1646" height="924" alt="课堂板书 35:45：两支箭头旁写不能删掉 A 又保留 B 的修改。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=2145" title="从 35:45 打开原片（新标签页，原站可能有声音）" aria-label="从 35:45 打开原片（新标签页，原站可能有声音）"><time>35:45</time></a></div></header>
<div>
<h4 id="s2145-title">先圈住 B，再试着忽略 A</h4>
<p>右边写 S cannot drop A and keep B’s mod.。保留原先 B 的那次修改，就不能从它已经承认的前缀里抽走 A。这里还没有证明客户端看见了所有后来的修改。</p>
</div>
</div>
</div>
</section>

讲师先忽略组权限，假定只有文件拥有者可修改文件。`auth.py` 属于 A，验证相应修改时就要使用 A 的公钥；其他人冒充 A 不能通过。

<section class="lecture-slide rag-ppt" id="s2237" aria-labelledby="s2237-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2237-original" title="课堂板书 37:17 · 第一个检查要回到文件拥有者"><img src="assets/screen/mit-6824-18-t2237.webp" width="1646" height="924" alt="课堂板书 37:17：客户端检查列表的第一项是签名，文件上方有公钥来源标记。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=2237" title="从 37:17 打开原片（新标签页，原站可能有声音）" aria-label="从 37:17 打开原片（新标签页，原站可能有声音）"><time>37:17</time></a></div></header>
<div>
<h4 id="s2237-title">第一个检查要回到文件拥有者</h4>
<p>左下第一步写 checks signatures，A 的格子上又有回指文件拥有者公钥的批注。验证前必须知道哪个身份有权修改这个文件，不能把服务器自报的身份当依据。</p>
</div>
</div>
</div>
</section>

SUNDR 的巧妙之处在于，文件系统本身也参与保存用户公钥及所有权信息，因此有点像同时承担一个公钥分发结构。讲师没有展开全部细节，要把时间留给一致性问题。

书面协议如何从可信根公钥引出用户与组权限，见课程资料 §2；这部分不是把服务器声称的任何公钥直接当真。

## 为什么一次读也要在历史里留痕？

<span class="lecture-point" id="t2280" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=2280" title="从 38:00 打开原片（新标签页，原站可能有声音）">38:00</a>–40:00 必须记住自己的最后一项

第二项检查是：下载的日志中必须包含自己上一次操作。这要求客户端保留一个本地锚点，防止服务器把它送回自己已经走过的历史之前。

<section class="lecture-slide rag-ppt" id="s2330" aria-labelledby="s2330-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2330-original" title="课堂板书 38:50 · 第二个检查要回到我自己"><img src="assets/screen/mit-6824-18-t2330.webp" width="1646" height="924" alt="课堂板书 38:50：签名检查下新增本客户端上次操作仍在的要求。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=2330" title="从 38:50 打开原片（新标签页，原站可能有声音）" aria-label="从 38:50 打开原片（新标签页，原站可能有声音）"><time>38:50</time></a></div></header>
<div>
<h4 id="s2330-title">第二个检查要回到我自己</h4>
<p>新加一行 check its own last entry。即使每个可见签名都是真的，也可能没有自己上次那一格。客户端得有服务器之外保存的进度才能发现。</p>
</div>
</div>
</div>
</section>

**问：如果自己操作之后还有其他人写入，检查签名是不是已经能发现回退？**

讲师说还需要考虑分叉，稍后会讲。关键是：客户端一旦见过并签署某个历史，就不能接受把自己的那一步抹掉的过去。服务器仍可能让不同客户端走向不同未来，但不能随意撤销诚实客户端已经承诺的过去。

检查通过后，客户端解释日志中的修改，从头重建文件系统树，再在这个状态上执行自己的操作。

<span class="lecture-point" id="t2400" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=2400" title="从 40:00 打开原片（新标签页，原站可能有声音）">40:00</a>–42:00 执行、签名、上传：极慢但有解释力的方案

以 C 读 `auth.py` 为例，它读取重建状态中的文件，添加 fetch 记录，对扩展后的日志签名，上传给服务器。概念方案一次只让一个客户端做这套流程，其他客户端等待。

<section class="lecture-slide rag-ppt" id="s2447" aria-labelledby="s2447-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2447-original" title="课堂板书 40:47 · 写出一个 fetch 的完整往返"><img src="assets/screen/mit-6824-18-t2447.webp" width="1646" height="924" alt="课堂板书 40:47：蓝色五步操作清单与上方指向 C 的读记录的绿色箭头。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=2447" title="从 40:47 打开原片（新标签页，原站可能有声音）" aria-label="从 40:47 打开原片（新标签页，原站可能有声音）"><time>40:47</time></a></div></header>
<div>
<h4 id="s2447-title">写出一个 fetch 的完整往返</h4>
<p>按左下 1 到 5 读：查签名、查自己的末项、构造文件系统、追加并签名、上传。上方绿箭头落在 C 的读取格，正好说明文件不改也要走完这几步。</p>
</div>
</div>
</div>
</section>

讲师承认它在性能上很荒唐：每个操作都下载从创世以来的全部历史、验证、重建文件系统，再上传日志。它是帮助理解安全性质的 strawman，而不是建议照这个流程实现大型文件系统。

不过，“保留从头开始的日志”并非永远毫无实际意义。后面 Bitcoin 也会使用历史日志；这里先用最直观的设计看清哪些承诺必须保住，再讨论如何压缩。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–43:14 分组题：读为什么也进入日志

今天阅读题问：fetch 为什么也要写进日志？直觉上修改会改变文件系统，读不改变文件内容，似乎只记 modify 就足够。

讲师请大家用刚刚的设计思考反例，安排约五分钟分组讨论，也可以讨论论文的其他问题。

<span class="lecture-point" id="t2594" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=2594" title="从 43:14 打开原片（新标签页，原站可能有声音）">43:14</a>–49:18 分组讨论：有公共题图，没有可恢复的小组发言

这段无法还原分组发言；公共屏幕仍能看见讲师准备的题图。字幕只有零星几条，包括约 45:58 的 “yes”、46:12 的 “so”。43:13.839–45:58.839、46:15.839–49:18.559 是两段明显的字幕空白，后者长 182.720 秒。

<section class="lecture-slide rag-ppt" id="s2806" aria-labelledby="s2806-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2806-original" title="分组题板书 46:46 · 讨论期间，公共画布只留下了题目"><img src="assets/screen/mit-6824-18-t2806.webp" width="1646" height="924" alt="分组题板书 46:46：分组期间公共画布显示为什么记录读的问题，格中仅有两次修改。" /></figure>
<div><span>分组题板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=2806" title="从 46:46 打开原片（新标签页，原站可能有声音）" aria-label="从 46:46 打开原片（新标签页，原站可能有声音）"><time>46:46</time></a></div></header>
<div>
<h4 id="s2806-title">讨论期间，公共画布只留下了题目</h4>
<p>Why fetches in log? 下面只填了 mod A 和 mod B，后两格留空。可以在纸上试着补它们。这里能辨认的是讲师画布上的题设，不是某一小组的发言或答案。</p>
</div>
</div>
</div>
</section>

无法恢复各组讨论、发言者或推导。这里保留实际区间，不用事后正确答案冒充小组发言；空白指字幕没有覆盖，不表示已检测到音频静音。

<span class="lecture-point" id="t2958" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=2958" title="从 49:18 打开原片（新标签页，原站可能有声音）">49:18</a>–51:00 返回课堂：只读客户端尤其缺少锚点

讲师确认大家都回来了，再问为什么要记录 fetch。

同学回答：若只读的一方没有把任何操作加入日志，服务器就可能给它各种视图，前面“检查自己的最后一项”之类的规则无法发挥作用。讲师认可方向，接着用 Zoobar 把攻击写具体。

假定 A、B 的改动已经做完，真实日志包含这两项，但 C 的 fetch 不记日志。C 第一次来取文件时，服务器故意只给不含 A、B 改动的合法旧前缀。

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00 不记读，服务器可以把旧版本伪装成正常竞态

C 检查第一次拿到的旧前缀：签名都对，自己之前的记录也没有缺失，于是从旧状态取出 `auth.py`，交给部署程序。程序可能已经把它安装到目标机器。

<section class="lecture-slide rag-ppt" id="s3108" aria-labelledby="s3108-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3108-original" title="课堂板书 51:48 · 第一次读，prefix 在哪里截止？"><img src="assets/screen/mit-6824-18-t3108.webp" width="1646" height="924" alt="课堂板书 51:48：A、B 前面标有 prefix，C 读取 auth.py 时只拿到这个前缀。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3108" title="从 51:48 打开原片（新标签页，原站可能有声音）" aria-label="从 51:48 打开原片（新标签页，原站可能有声音）"><time>51:48</time></a></div></header>
<div>
<h4 id="s3108-title">第一次读，prefix 在哪里截止？</h4>
<p>左上 prefix 的右端在 mod A 之前。下方 S sends the prefix 又注明不含 A、B。这是一段真实的旧历史，只查这一段内部有没有矛盾，未必能发现它不够新。</p>
</div>
</div>
</div>
</section>

之后 C 请求 `bank.py`。服务器这次给完整日志，含 A、B 两个修改。所有签名仍合法，C 没有上一次 fetch 的记录要检查，所以也接受了；返回新版 `bank.py` 给部署程序。

<section class="lecture-slide rag-ppt" id="s3139" aria-labelledby="s3139-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3139-original" title="课堂板书 52:19 · 第二次读，服务器给的范围变了"><img src="assets/screen/mit-6824-18-t3139.webp" width="1646" height="924" alt="课堂板书 52:19：C 读取认证文件和支付文件两行并列，返回范围分别是前缀与日志。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3139" title="从 52:19 打开原片（新标签页，原站可能有声音）" aria-label="从 52:19 打开原片（新标签页，原站可能有声音）"><time>52:19</time></a></div></header>
<div>
<h4 id="s3139-title">第二次读，服务器给的范围变了</h4>
<p>上面写 sends the prefix，下面变成 sends log。两次操作之间没有 C 的已签记录，所以上面的旧前缀看起来可以自然延伸到下面那份日志。</p>
</div>
</div>
</div>
</section>

现在部署的是旧认证加新支付。服务器没有伪造任何签名，只是让 C 误以为 A、B 恰好在自己两次读取之间做了修改，虽然我们知道它们实际早已完成。

<section class="lecture-slide rag-ppt" id="s3226" aria-labelledby="s3226-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3226-original" title="课堂板书 53:46 · 绿字标的是交到应用里的两个版本"><img src="assets/screen/mit-6824-18-t3226.webp" width="1646" height="924" alt="课堂板书 53:46：绿色 old 和 new 分别指向认证文件与支付文件。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3226" title="从 53:46 打开原片（新标签页，原站可能有声音）" aria-label="从 53:46 打开原片（新标签页，原站可能有声音）"><time>53:46</time></a></div></header>
<div>
<h4 id="s3226-title">绿字标的是交到应用里的两个版本</h4>
<p>old 指回 auth.py，new 指回 bank.py。上面日志里的 A、B 并没有消失；问题在于第一次已经交出的认证文件不会被第二次读自动替换。</p>
</div>
</div>
</div>
</section>

所以不仅要验证每次返回的历史内部自洽，还要约束**客户端两次观察之间能怎样延伸**。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00 问答：fetch 是取文件，还是下载整份日志

**问：不是每次都取回整棵树、重建文件系统吗？为什么例子又说只取某个文件？**

答：服务器确实返回日志，而且可以选择返回哪个合法前缀。客户端用日志验证和重建状态；完成这些内部步骤后，应用请求的操作仍是读取某个文件。

**追问：客户端是只检查与那个文件相关的条目吗？**

答：在这个概念设计中不是。先检查日志签名、检查自己的最后一项，再按日志重建状态，最后执行需要的文件操作。

fetch 指只读一类文件系统操作，例如读取文件、列目录、查询文件属性；modify 指写文件、创建文件等改变状态的操作。讲师承认自己也用 fetch 这个英语动词指“把日志取回来”，两种用法容易混淆。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–59:00 问答：看起来可以正常发生，为什么算攻击

同学继续确认：modify 也要先取日志、构造状态，再执行修改吗？讲师确认，在这个方案里是如此，每次修改都产生日志记录。

另一位同学问：从 C 的角度，A、B 本来就可能在两次读取之间修改，那为什么刚才的结果一定有问题？

讲师强调例子里的真实顺序：A、B 先做完，C 后读取。服务器却伪装成并发发生。第一次读取已经把旧 `auth.py` 返回给应用并安装了；第二次返回新 `bank.py` 后，先前交出去的文件不会自动被替换。

要比较的不是“某种输出在任何执行里都不可能出现”，而是“攻击者把这个真实执行伪装成另一个执行，协议有没有留下可检查的证据”。

<span class="lecture-point" id="t3540" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3540" title="从 59:00 打开原片（新标签页，原站可能有声音）">59:00</a>–61:42 问答：应用重读和协议保证不同

**问：如果应用知道两个文件必须同步，第二次看到 A 也有新修改，不就可以重新读 A 吗？**

<section class="lecture-slide rag-ppt" id="s3655" aria-labelledby="s3655-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3655-original" title="课堂板书 60:55 · 重读是应用能做的事，协议知道要重读谁吗？"><img src="assets/screen/mit-6824-18-t3655.webp" width="1646" height="924" alt="课堂板书 60:55：第一次取件结果旁补箭头，两份不同版本以绿色下划线强调。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3655" title="从 60:55 打开原片（新标签页，原站可能有声音）" aria-label="从 60:55 打开原片（新标签页，原站可能有声音）"><time>60:55</time></a></div></header>
<div>
<h4 id="s3655-title">重读是应用能做的事，协议知道要重读谁吗？</h4>
<p>old 和 new 现在都有绿色下划线，第一次交出去的 auth.py 前还有蓝色箭头。画面没有任何一步要求第二次取 bank.py 时顺手撤回第一份文件。</p>
</div>
</div>
</div>
</section>

讲师说这是个好问题，但一般客户端未必知道文件之间的业务依赖。当前要建立的是协议能否辨认服务器的历史拼接。若 C 与 A、B 另有沟通，知道它们早已完成，可以获得额外信息；单靠现在这个不记读的协议则不行。

同学在聊天中提议给一切加时间戳。讲师先把这个建议留下，准备先解释记 fetch 后会发生什么。

> **语义校注：** SUNDR 不会把任意两次文件读取自动变成一个原子快照。如果 A、B 的修改真的与两次读取交错，应用仍可能需要快照或额外同步。此反例限定为“已经完成的修改被服务器隐藏，随后又想无痕接回”；不能把课堂说法扩大为跨文件事务保证。

<span class="lecture-point" id="t3702" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3702" title="从 61:42 打开原片（新标签页，原站可能有声音）">61:42</a>–63:22 第二次屏幕故障

讲师刚开始画有 fetch 的版本，屏幕又出了问题。同学说看到黑屏，讲师尝试恢复，再次开玩笑说今天课堂有拜占庭组件，暂停共享屏幕后重新连接。

62:49.839–63:21.839 是其中一段 32 秒的字幕空白。约 61:47 和 62:18 的采样中，共享区确实为黑色；之后可见会议摄像画面。约 63:22 字幕回到刚才的例子，稍后板书才重新可读。

## 分开以后，还能不留痕迹地合并吗？

<span class="lecture-point" id="t3802" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3802" title="从 63:22 打开原片（新标签页，原站可能有声音）">63:22</a>–66:00 记下读之后，旧前缀形成不可抹去的承诺

现在让 C 的每次读取都进入日志。第一次服务器仍可隐瞒 A、B，只给旧前缀；C 在这个前缀后追加自己读取 `auth.py` 的记录并签名，再把它传回服务器。

<section class="lecture-slide rag-ppt" id="s3855" aria-labelledby="s3855-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3855-original" title="课堂板书 64:15 · With fetches：上排与下排要分开读"><img src="assets/screen/mit-6824-18-t3855.webp" width="1646" height="924" alt="课堂板书 64:15：蓝色四格依次是两次修改和两次读，绿色说明第一次只给前缀。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3855" title="从 64:15 打开原片（新标签页，原站可能有声音）" aria-label="从 64:15 打开原片（新标签页，原站可能有声音）"><time>64:15</time></a></div></header>
<div>
<h4 id="s3855-title">With fetches：上排与下排要分开读</h4>
<p>蓝色四格画的是 A、B 修改在前，随后 C 连读两次的正常次序。绿色第一行却写服务器只给 prefix。不要把下面的第一次观察误当成已经取得上面四格。</p>
</div>
</div>
</div>
</section>

等 C 下一次读取 `bank.py`，服务器不能简单拿 A、B 的真实完整日志来替换：那份日志没有 C 刚签的 fetch，C 会拒绝，因为自己的最后一项消失了。

<section class="lecture-slide rag-ppt" id="s3917" aria-labelledby="s3917-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3917-original" title="课堂板书 65:17 · 绿笔把 prefix 补在 mod A 左边"><img src="assets/screen/mit-6824-18-t3917.webp" width="1646" height="924" alt="课堂板书 65:17：左侧明确写 prefix，下面列出添加 fetch、上传日志和再读 bank.py。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3917" title="从 65:17 打开原片（新标签页，原站可能有声音）" aria-label="从 65:17 打开原片（新标签页，原站可能有声音）"><time>65:17</time></a></div></header>
<div>
<h4 id="s3917-title">绿笔把 prefix 补在 mod A 左边</h4>
<p>重点看左端字样的位置，再看下面 adds fetch to log 与 upload log。C 的第一次读已经留下记录，它承诺的是左边这段过去，不是凭空跳到写完 A、B 的状态。</p>
</div>
</div>
</div>
</section>

也不能把 C 的 fetch 随手塞进真实日志。C 的签名承诺的是不含 A、B 的前缀；A、B 原来的签名则承诺了它们当时看到的前缀，里面没有这项 C 的读取。随意插入会破坏后续签名的历史承诺。

<section class="lecture-slide rag-ppt" id="s3948" aria-labelledby="s3948-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3948-original" title="课堂板书 65:48 · 多跨过一格，就成了另一份承诺"><img src="assets/screen/mit-6824-18-t3948.webp" width="1646" height="924" alt="课堂板书 65:48：上方绿色范围线从两次修改延长到 C 的第一个读取格。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3948" title="从 65:48 打开原片（新标签页，原站可能有声音）" aria-label="从 65:48 打开原片（新标签页，原站可能有声音）"><time>65:48</time></a></div></header>
<div>
<h4 id="s3948-title">多跨过一格，就成了另一份承诺</h4>
<p>顶上的绿横线又延长到 C 的第一格。若按蓝格次序，这次读之前已有 A、B；但刚才 C 真正签的是更短的前缀。两个版本不能只靠让日志变长来互换。</p>
</div>
</div>
</div>
</section>

因此服务器可以继续骗 C“还没有更新”，但不能先这样骗，再偷偷恢复到原来的新历史。

> **ASR／指图边界：** 64 分钟附近多次出现“这些修改”“这个前缀”，并有 “using A and B” 与正在讲的隐藏前缀不一致。此处按上页明确写出的 “w.o mod A+B”、本页绿笔 prefix 在 A 左边的位置和 2021 讲义 124–140 行整理。蓝色四格是正常次序的对照，不能把它当成 C 第一次实际收到的内容。未据此推定口误或识别错误。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–68:00 问答：为什么不能把 fetch 插到合适的位置

同学先请求定义 fork consistency 和 fetch-modify consistency，又追问：服务器为何不能把 C 的 fetch 放到日志里某个“正确位置”？

讲师回到签名覆盖规则：每项都覆盖此前全部历史。放到 A、B 前面，会改变 A、B 的前缀；放到它们后面，又改变 C 签署时的前缀；插在 A、B 中间同样破坏后续承诺。

<section class="lecture-slide rag-ppt" id="s4040" aria-labelledby="s4040-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4040-original" title="课堂板书 67:20 · 能否把 C 的读挪到 A 前面？"><img src="assets/screen/mit-6824-18-t4040.webp" width="1646" height="924" alt="课堂板书 67:20：绿箭头回到旧前缀和 A 之间的边界。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4040" title="从 67:20 打开原片（新标签页，原站可能有声音）" aria-label="从 67:20 打开原片（新标签页，原站可能有声音）"><time>67:20</time></a></div></header>
<div>
<h4 id="s4040-title">能否把 C 的读挪到 A 前面？</h4>
<p>左端新增引线，指回 prefix 与 A 的交界。这样摆会改变 A 当初签过的前缀；若挪到 A、B 后，又改变 C 读时的前缀。要保存的是相对位置，不是凑齐四个格子。</p>
</div>
</div>
</div>
</section>

同学尝试仅展示 A 的修改，讨论其哈希与 C 的记录能否组合。讲师指出，即使沿某个局部想法尝试拼接，也不能保留 B 原来的签名，因为 B 的签名直接承诺了当时 A 之后的历史。只知道哈希值不等于能重新签署任意前缀。

对于图中本来就按 A、B、C 正常排好的版本，讲师说那当然没有问题：那意味着 C 的读取确实看到了 A、B。真正困难是已经让 C 签过另一个前缀之后再假装如此。正式的 fork 定义放到下一张图解释。

<span class="lecture-point" id="t4080" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4080" title="从 68:00 打开原片（新标签页，原站可能有声音）">68:00</a>–70:00 攻击者仍能给不同人不同的世界

日志约束阻止服务器任意修改和拼接，但没有消灭所有攻击。服务器仍可隐瞒更新，让不同客户端看到不同历史。

讲师抽象掉文件名，设客户端 A 的日志有 `a,b,c,d,e`，另一个客户端 B 只看见共同前缀 `a`。随后 B 做的新操作，可以继续追加在它自己的那份历史中。板书下支将这些新操作写成 B1、B2，与上支的第二、第三格区分。

<section class="lecture-slide rag-ppt" id="s4188" aria-labelledby="s4188-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4188-original" title="课堂板书 69:48 · 换掉文件名，只保留操作顺序"><img src="assets/screen/mit-6824-18-t4188.webp" width="1646" height="924" alt="课堂板书 69:48：Fork consistency 页画上行五格历史，左侧标 A 和 S。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4188" title="从 69:48 打开原片（新标签页，原站可能有声音）" aria-label="从 69:48 打开原片（新标签页，原站可能有声音）"><time>69:48</time></a></div></header>
<div>
<h4 id="s4188-title">换掉文件名，只保留操作顺序</h4>
<p>上行五格依次写 A、B、C、D、E。这里这些字母在格内表示操作，左边另列的 A 与 S 才是客户端和服务器；下文用小写转写格内的操作。</p>
</div>
</div>
</div>
</section>

在只有服务器作为共同通信渠道的情况下，B 并不知道 A 后来做了什么；A 也可以完全看不到 B 的后续操作。每个人的局部世界都可能保持内部一致。

<span class="lecture-point" id="t4200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4200" title="从 70:00 打开原片（新标签页，原站可能有声音）">70:00</a>–73:00 fork consistency：能分开，不能无痕合并

可以把它类比成一个由恶意服务器制造的 split brain：A 在一边工作，B 在另一边工作，服务器小心保持两边互不可见。

<section class="lecture-slide rag-ppt" id="s4219" aria-labelledby="s4219-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4219-original" title="课堂板书 70:19 · 只看到第一格，能断言已经分叉了吗？"><img src="assets/screen/mit-6824-18-t4219.webp" width="1646" height="924" alt="课堂板书 70:19：下方客户端 B 只取得第一格，上行有五格。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4219" title="从 70:19 打开原片（新标签页，原站可能有声音）" aria-label="从 70:19 打开原片（新标签页，原站可能有声音）"><time>70:19</time></a></div></header>
<div>
<h4 id="s4219-title">只看到第一格，能断言已经分叉了吗？</h4>
<p>下行此刻只画了共同的 A。它仍是上面五格的前缀，单凭长度差异还不能证明两份历史不相容。继续看下一帧第二格填了什么。</p>
</div>
</div>
</div>
</section>

但这两份日志不能日后悄悄合并。两边的签名分别覆盖各自的前缀，服务器没有诚实用户的私钥，无法把两条已分歧的历史改成一条同时符合双方承诺的历史。

<section class="lecture-slide rag-ppt" id="s4306" aria-labelledby="s4306-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4306-original" title="课堂板书 71:46 · 下行写出 B1、B2，性质变了"><img src="assets/screen/mit-6824-18-t4306.webp" width="1646" height="924" alt="课堂板书 71:46：下支在 A 后另接 B1、B2，旁写 split brain。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4306" title="从 71:46 打开原片（新标签页，原站可能有声音）" aria-label="从 71:46 打开原片（新标签页，原站可能有声音）"><time>71:46</time></a></div></header>
<div>
<h4 id="s4306-title">下行写出 B1、B2，性质变了</h4>
<p>上行从 A 接 B、C，下行从 A 接 B1、B2。现在两边都不是另一边的前缀。左侧 S 被圈出，右边写 split brain：两份视图可以来自同一台服务器。</p>
</div>
</div>
</div>
</section>

它们可以有共同起点，然后分开；分开以后，服务器要延续骗局，就必须继续隔离。这就是本讲的 fork consistency 直觉。它弱于“恶意服务器仍总能提供全局最新的线性一致视图”，但强于允许攻击者随时分叉又掩盖痕迹。

<section class="lecture-slide rag-ppt" id="s4367" aria-labelledby="s4367-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4367-original" title="课堂板书 72:47 · 顺着左箭头比较各自的过去"><img src="assets/screen/mit-6824-18-t4367.webp" width="1646" height="924" alt="课堂板书 72:47：两行不同的后缀分别有回指自身前缀的箭头。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4367" title="从 72:47 打开原片（新标签页，原站可能有声音）" aria-label="从 72:47 打开原片（新标签页，原站可能有声音）"><time>72:47</time></a></div></header>
<div>
<h4 id="s4367-title">顺着左箭头比较各自的过去</h4>
<p>上、下行各添一支向左的箭头。要让两个诚实客户端接受同一后续承诺，它们得先承认相容的过去；这正是两条已分歧的历史缺少的条件。</p>
</div>
</div>
</div>
</section>

讲师说，若没有服务器之外的通信或额外信任，就无法阻止它从某个点开始隐藏另一边的活动。对当前 Zoobar 反例而言，它要么继续隐瞒那些更新，要么在尝试接回时暴露不兼容的历史。

<span class="lecture-point" id="t4380" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4380" title="从 73:00 打开原片（新标签页，原站可能有声音）">73:00</a>–75:00 带外比较：不同不一定错，不可相容才是问题

第一种检测方法是客户端通过其他渠道沟通。A、B 可以交换自己最后的日志记录或历史承诺。

讲师最初说“得到不同答案就知道分叉”，马上补充：不同也可能只是观察时间不同，一个人的历史较新。如果一方历史是另一方的前缀，可以正常解释；**双方都不是对方前缀**，才说明已经签署了不兼容历史。

因此，带外通信的意义不是让两个客户端只比较“数字完全一样吗”，而是交换足以检查历史是否兼容的信息。论文还建议周期性交换各自的最新操作。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–77:00 时间戳盒子与下一讲的联系

第二种方法是在系统中加入一台可信的 timestamp box。它有权写一个文件，每隔几秒用普通 SUNDR 操作更新当前时间。客户端知道它应定期更新，可以检查自己是否看到了这个可信参与者的近期活动。

<section class="lecture-slide rag-ppt" id="s4516" aria-labelledby="s4516-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4516-original" title="课堂板书 75:16 · 检测分叉要从哪里多拿一份证据"><img src="assets/screen/mit-6824-18-t4516.webp" width="1646" height="924" alt="课堂板书 75:16：Detecting forks 下列带外通信与时间戳盒子。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4516" title="从 75:16 打开原片（新标签页，原站可能有声音）" aria-label="从 75:16 打开原片（新标签页，原站可能有声音）"><time>75:16</time></a></div></header>
<div>
<h4 id="s4516-title">检测分叉要从哪里多拿一份证据</h4>
<p>第一项是 out-of-band communication，第二项是 time stamp box。前者另找渠道比较，后者引入可信参与者的近期操作，都比只问原服务器多了条件。</p>
</div>
</div>
</div>
</section>

这给各客户端一个共同的历史参照：看到盒子近期更新的一方，必须与盒子相应历史兼容。若长期看不到，则可能是分叉，也可能是盒子断线、故障或更新遭到阻断，不能仅凭缺失就唯一定位原因。

讲师把这与下一讲 Bitcoin 联系起来：分叉检测以及如何选定继续发展的分支，是另一种关键问题。Bitcoin 将用不同机制处理共识选择；这里没有给 SUNDR 加上这样的解决方案。

<section class="lecture-slide rag-ppt" id="s4608" aria-labelledby="s4608-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4608-original" title="课堂板书 76:48 · 从 detecting 到 settle"><img src="assets/screen/mit-6824-18-t4608.webp" width="1646" height="924" alt="课堂板书 76:48：检测方法下面新增 Bitcoin 与 settle fork 的提示。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4608" title="从 76:48 打开原片（新标签页，原站可能有声音）" aria-label="从 76:48 打开原片（新标签页，原站可能有声音）"><time>76:48</time></a></div></header>
<div>
<h4 id="s4608-title">从 detecting 到 settle</h4>
<p>后添一行 Bitcoin: settle fork。上面两项问怎样知道视图不相容，下面这一行开始问接下来沿哪一条继续。这不是 SUNDR 自带的分支选择算法。</p>
</div>
</div>
</div>
</section>

时间已经不多，讲师准备快速介绍如何把概念日志变得更实用。

## 用树和版本向量表示一段历史

<span class="lecture-point" id="t4620" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4620" title="从 77:00 打开原片（新标签页，原站可能有声音）">77:00</a>–79:00 用每个拥有者的哈希树代替永远增长的完整日志

核心思想已经由日志说明，但实现不必每次都回放全部历史。SUNDR 保存当前状态的紧凑表示，可以类比此前 Raft 中“状态快照”的作用，不过这里不是简单地定时截断一份全局日志。

文件系统按拥有者组织，每个用户有自己的状态树。用户的 i-handle 是一个哈希树根：i-table 记录 inode，inode 再通过哈希指向数据块。

<section class="lecture-slide rag-ppt" id="s4695" aria-labelledby="s4695-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4695-original" title="课堂引图与板书 78:15 · 先找用户树，再找文件块"><img src="assets/screen/mit-6824-18-t4695.webp" width="1646" height="924" alt="课堂引图与板书 78:15：论文用户与组句柄、i-table、inode、目录和数据块图。" /></figure>
<div><span>课堂引图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4695" title="从 78:15 打开原片（新标签页，原站可能有声音）" aria-label="从 78:15 打开原片（新标签页，原站可能有声音）"><time>78:15</time></a></div></header>
<div>
<h4 id="s4695-title">先找用户树，再找文件块</h4>
<p>标题 Snapshots per user 下是论文 Figure 2。上排左端从用户 u2 的 i-handle 连到 i-table，右端是数据块；下排还另有组表和目录，不要把它们当成同一张用户表。</p>
</div>
</div>
</div>
</section>

当 A 改 `auth.py` 的一个块，客户端重新计算该块哈希，再向上更新相关 inode、i-table 路径，得到新的 i-handle。这个小值承诺了用户树中相关状态。

<section class="lecture-slide rag-ppt" id="s4726" aria-labelledby="s4726-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4726-original" title="课堂引图与板书 78:46 · 改了右边那一块，左边哪些值要重算？"><img src="assets/screen/mit-6824-18-t4726.webp" width="1646" height="924" alt="课堂引图与板书 78:46：绿色框圈住用户根与 i-table，数据块 d0 被画叉。" /></figure>
<div><span>课堂引图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4726" title="从 78:46 打开原片（新标签页，原站可能有声音）" aria-label="从 78:46 打开原片（新标签页，原站可能有声音）"><time>78:46</time></a></div></header>
<div>
<h4 id="s4726-title">改了右边那一块，左边哪些值要重算？</h4>
<p>绿笔先框出 u2 的句柄和用户表，再在数据块 d0 上打叉。这里的叉表示正在讨论这块数据的改变，不是说删了整棵树。</p>
</div>
</div>
</div>
</section>

讲师明确略过图中的组与目录细节，集中讲用户树；它们的真实结构在论文 Figure 2，见课程资料 §4。

<span class="lecture-point" id="t4740" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4740" title="从 79:00 打开原片（新标签页，原站可能有声音）">79:00</a>–82:00 版本向量把不同用户的树连成兼容历史

只有独立的用户快照还不够，需要记录它们之间的观察关系。讲师用版本向量解释：每个位置对应一个用户，记录看见了该用户的第几个操作。

<section class="lecture-slide rag-ppt" id="s4756" aria-labelledby="s4756-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4756-original" title="课堂引图与板书 79:16 · 沿两个绿圈，把变化传回用户根"><img src="assets/screen/mit-6824-18-t4756.webp" width="1646" height="924" alt="课堂引图与板书 79:16：两处新增绿色圈分别选中数据块引用和 inode 4 的表项。" /></figure>
<div><span>课堂引图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4756" title="从 79:16 打开原片（新标签页，原站可能有声音）" aria-label="从 79:16 打开原片（新标签页，原站可能有声音）"><time>79:16</time></a></div></header>
<div>
<h4 id="s4756-title">沿两个绿圈，把变化传回用户根</h4>
<p>右圈是 inode i4 里 0K 对应的 H(d0)，左圈是用户表的 4 → H(i4)。更改沿这条路径向左传到句柄。下一步才是把不同用户的句柄联系起来。</p>
</div>
</div>
</div>
</section>

A 修改 `auth.py` 后，签署自己的新 i-handle 和版本信息，例如 `(A:1,B:0,C:0)`。B 看见这项改动，再修改 `bank.py`，会签署自己的新 i-handle 和 `(A:1,B:1,C:0)`。

<section class="lecture-slide rag-ppt" id="s4818" aria-labelledby="s4818-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4818-original" title="课堂板书 80:18 · A 的第一行怎样读"><img src="assets/screen/mit-6824-18-t4818.webp" width="1646" height="924" alt="课堂板书 80:18：A 的版本结构列出自己的句柄与向量一零零。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4818" title="从 80:18 打开原片（新标签页，原站可能有声音）" aria-label="从 80:18 打开原片（新标签页，原站可能有声音）"><time>80:18</time></a></div></header>
<div>
<h4 id="s4818-title">A 的第一行怎样读</h4>
<p>上半部把 A’s ihandle 与下面的三个分量括在一起。A 处是 1，B、C 都是 0。此时只读这一行，还看不出 B 后来的操作有没有观察到 A。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4849" aria-labelledby="s4849-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4849-original" title="课堂板书 80:49 · B 这一行保留了 A 的 1"><img src="assets/screen/mit-6824-18-t4849.webp" width="1646" height="924" alt="课堂板书 80:49：上下两份版本分别为一零零和一一零，第二行也保留 A 的版本。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4849" title="从 80:49 打开原片（新标签页，原站可能有声音）" aria-label="从 80:49 打开原片（新标签页，原站可能有声音）"><time>80:49</time></a></div></header>
<div>
<h4 id="s4849-title">B 这一行保留了 A 的 1</h4>
<p>第二行写的是 B 自己的 i-handle，下面却同时有 A:1、B:1、C:0。B 的签名不只关心自己的计数，还固定了作此操作时见到的 A。</p>
</div>
</div>
</div>
</section>

C 下载用户们的版本结构，就知道 B 的这一步依赖 A 的第 1 版。如果服务器给 B 的新状态，却只提供 A 的第 0 版，二者不能通过一致性检查。因此不能把新版支付与被隐藏的旧认证随意拼起来。

<section class="lecture-slide rag-ppt" id="s4910" aria-labelledby="s4910-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4910-original" title="课堂板书 81:50 · 从 C 的两个文件，反查 B 的 A 分量"><img src="assets/screen/mit-6824-18-t4910.webp" width="1646" height="924" alt="课堂板书 81:50：C 需要两个文件，上面 A、B 两个版本结构均标出 A 的第一次操作。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4910" title="从 81:50 打开原片（新标签页，原站可能有声音）" aria-label="从 81:50 打开原片（新标签页，原站可能有声音）"><time>81:50</time></a></div></header>
<div>
<h4 id="s4910-title">从 C 的两个文件，反查 B 的 A 分量</h4>
<p>最下面 C 的 auth.py + bank.py 对应上面两份结构。要取 B 的这个支付版本，就得同时交代它所见的 A:1。这里尚未写出 C 要签的新向量，不能把两行当成完整协议检查。</p>
</div>
</div>
</div>
</section>

讲师把它概括成：找出与此前观察相容的新视图，再从相应用户树读取文件。这达到日志方案的目的，但无需把每次操作的完整历史都搬来搬去。

> **精确化：** i-handle、版本向量和签名共同组成 **version structure**；向量本身不包含文件块。计数也不是只计“内容修改”：fetch 同样推进本人的操作版本，否则前面的只读攻击又会回来。课堂快速示例没有列出完整 VSL 检查，详见课程资料 §5。

<span class="lecture-point" id="t4920" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4920" title="从 82:00 打开原片（新标签页，原站可能有声音）">82:00</a>–83:40 正式总结，转入课后问题

没有单一可信机构时，拜占庭参与者是必须面对的问题。SUNDR 展示了签名日志这一强大的思考工具，以及把它压缩为当前状态和版本关系的办法。

<section class="lecture-slide rag-ppt" id="s4997" aria-labelledby="s4997-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4997-original" title="课堂板书 83:17 · 最后只留下两项"><img src="assets/screen/mit-6824-18-t4997.webp" width="1646" height="924" alt="课堂板书 83:17：绿色总结页写拜占庭参与者与签名日志。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=4997" title="从 83:17 打开原片（新标签页，原站可能有声音）" aria-label="从 83:17 打开原片（新标签页，原站可能有声音）"><time>83:17</time></a></div></header>
<div>
<h4 id="s4997-title">最后只留下两项</h4>
<p>Summary 下第一行写 Byzantine participants，第二行是 Signed log。一个给出需要考虑的故障范围，一个给出理解这次设计的起点。</p>
</div>
</div>
</div>
</section>

下一讲继续讨论 Bitcoin 中的日志和分叉。讲师希望大家重看论文时更容易理解，宣布正式部分结束，愿意提问的同学可以留下。

第一位同学问：论文的 B+ 树，与 Merkle DAG 有什么区别？讲师回答，这里的确使用了 Merkle 风格的数据结构，以 Merkle 命名。

## 课后追问：验证、旧状态与外部见证

<span class="lecture-point" id="t5020" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=5020" title="从 83:40 打开原片（新标签页，原站可能有声音）">83:40</a>–86:00 课后问答：验证前缀是否要不断重算全部哈希

讲师确认 SUNDR 使用哈希树。

**问：验证日志第 100 项时，是不是得把前面 100 项拼起来重新算一次？**

答：可以保留沿途累计的哈希。每条记录中放入前面历史的哈希，验证时从已知可信起点沿链向前检查，而不是机械地为每项重新处理完整前缀。

讲师回到示意图，以第 0、1、2 项说明：后一项承诺前面的哈希，必须核验该承诺与签名。若真从头开始，仍要检查整段历史；实际系统可以缓存已经检查过的部分，从保存的可信位置往前走。

这个概念方案总体仍然低效，论文随后用状态树和版本结构降低成本。不能因为哈希链可以增量计算，就说完整日志重建已经免费。

<span class="lecture-point" id="t5160" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=5160" title="从 86:00 打开原片（新标签页，原站可能有声音）">86:00</a>–87:00 课后问答：叶子是文件块，修改只影响一条路径

**问：这里是不是也可以看成 Merkle 链？** 讲师确认是同一类“哈希承诺前序结构”的思路。

<section class="lecture-slide rag-ppt" id="s5176" aria-labelledby="s5176-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5176-original" title="课堂板书 86:16 · 回到大日志，红字 0、1、2 表示位置"><img src="assets/screen/mit-6824-18-t5176.webp" width="1646" height="924" alt="课堂板书 86:16：蓝色签名日志上增加红色序号与 hash(2) 回指标记。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=5176" title="从 86:16 打开原片（新标签页，原站可能有声音）" aria-label="从 86:16 打开原片（新标签页，原站可能有声音）"><time>86:16</time></a></div></header>
<div>
<h4 id="s5176-title">回到大日志，红字 0、1、2 表示位置</h4>
<p>红笔在前三格上方标序号，又从后面的格子引向 hash(2)。这里讨论怎样把已经核过的前缀接到新记录，不是下一页的文件块尺寸，也不是 A、B、C 的版本向量。</p>
</div>
</div>
</div>
</section>

**问：树或链末端是整个文件，还是文件的一块？**

<section class="lecture-slide rag-ppt" id="s5207" aria-labelledby="s5207-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5207-original" title="课堂引图与板书 86:47 · 右边红字是课堂举的块大小"><img src="assets/screen/mit-6824-18-t5207.webp" width="1646" height="924" alt="课堂引图与板书 86:47：数据块 d0 右侧补写红色 4096 bytes，inode 内列有 0K、8K。" /></figure>
<div><span>课堂引图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=5207" title="从 86:47 打开原片（新标签页，原站可能有声音）" aria-label="从 86:47 打开原片（新标签页，原站可能有声音）"><time>86:47</time></a></div></header>
<div>
<h4 id="s5207-title">右边红字是课堂举的块大小</h4>
<p>放大 d0 旁边的红字，连写数字可读作 4096 bytes。再看印刷的 inode，里面是 0K 和 8K 两个偏移。一个是手写举例，一个是论文示意，不宜拿来互相换算。</p>
</div>
</div>
</div>
</section>

答：在展示的文件数据树里是块。修改一个块不要求重新哈希其他所有数据块，只需修改该块及通往用户 i-handle 的祖先路径。讲师提到块大小时字幕识别为 “four five for 96 bytes”；逐笔看约 86:35–86:40 补上的红字，这里按板书读作 4096 字节。

> **单位边界：** 4096 是课堂手写举例。论文 Figure 2 的示意偏移标成 `0K`、`8K`，并非在为这个课堂数字作证。这里不推定 SUNDR 实现的实测块大小。

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–89:00 课后问答：旧状态加旧向量仍能构成一条分叉

讲师补充，论文还有进一步摊销重哈希成本的优化；哈希一般比数字签名便宜，签名是较昂贵的部分。

**问：如果版本向量用于阻止旧状态，服务器为什么不能保存第二份旧状态和旧向量，一起返还？**

答：可以沿一个与客户端本地承诺相容的分叉继续这样做。SUNDR 提供的就是 fork consistency，不是凭空获知所有人的最新更新。向量的作用是阻止已不相容的历史无痕合拢。

**追问：发现分叉后，能不能得到更强保证、选择一个分支？SUNDR 有办法吗？**

讲师说可以另行决定沿哪个分支继续，但 SUNDR 本身没有自动选择并解决所有分歧的共识机制；它提出带外检查和时间戳盒子等检测／增强办法。

> **关键否定校注：** 88 分钟附近 ASR 两次把句子识别为 “can merge … undetectably”。它与同段解释、72 分钟论证及论文结论相反；约 88:19 原片又切回两行已经分歧的日志，板书没有写出这个否定词。依据此前的前缀论证和论文，这里按“**不能**无痕合并”整理。未回听音轨，不能判定是识别错误还是口误。

<span class="lecture-point" id="t5340" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=5340" title="从 89:00 打开原片（新标签页，原站可能有声音）">89:00</a>–91:04 课后问答：可信盒子的前提与 Debian 例子

同学再确认：timestamp box 就是一台持续追加条目的服务器？讲师回答，是的，而且关键前提是它可信，不受攻击者控制。仅让原来的恶意服务器自己写时间戳并无这种效果。

<section class="lecture-slide rag-ppt" id="s5386" aria-labelledby="s5386-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5386-original" title="课堂板书 89:46 · 最后一支红箭头指回 time stamp box"><img src="assets/screen/mit-6824-18-t5386.webp" width="1646" height="924" alt="课堂板书 89:46：红色箭头指向第二种检测方法，settle fork 下方划线。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=FxwjSs_xSBM&amp;t=5386" title="从 89:46 打开原片（新标签页，原站可能有声音）" aria-label="从 89:46 打开原片（新标签页，原站可能有声音）"><time>89:46</time></a></div></header>
<div>
<h4 id="s5386-title">最后一支红箭头指回 time stamp box</h4>
<p>上面两种检测方式还在，下面 settle fork 有红色下划线。此处讲师再次强调，时间戳必须来自额外可信的一方；这支箭头没有把检测变成共识。</p>
</div>
</div>
</div>
</section>

最后有同学请讲师重述 Debian 例子。讲师描述开发仓库机器被侵入、文件可能被修改，项目随后停止正常发布或开发，拿备份逐项对照，检查修改是否合法，并回退不合法的变化。恢复和确认可信状态很困难，这不是纯理论问题。

口述还谈到若在入侵后获取发行软件，可能受到影响。这里只作为课堂风险说明；不能据这段话断言当年已证实的受感染发行范围。论文确认的事实范围见前面的事实校注。

同学感谢讲授，讲师回应，录像结束。字幕最后还保留一个单独的 “you”；末条原始结束在 91:05.920，正文标题按整数片长收至 91:04。

## 引用与整理边界

- 课堂画面：Frans Kaashoek，MIT 6.824 Spring 2021，频道 MIT 6.824: Distributed Systems，[第 18 讲原片](https://www.youtube.com/watch?v=FxwjSs_xSBM)。本页选取 43 帧，裁去软件边框，遮去与授课无关的会议角标。图边时间可直达采样秒，不表示换页；小节时间沿用字幕分段。图旁中文为编者读图，非讲者逐字原话。视频标注 Creative Commons Attribution，未注明具体版本；未核音。

- MIT 6.824 Spring 2021，Frans Kaashoek，L18，课表日期 2021-05-06，视频 ID `FxwjSs_xSBM`。图边时间链接指向同一条官方录像。
- 原件 `sources/p7-lec18/video.en-orig.json3`，全部 2149 条英文 ASR 通过无损分钟分组顺序阅读；另定点复核两次 Zoom 故障、分组切换、88 分钟否定和末尾时间。图注依据实际采样的课堂画面，缺失的小组发言不补写。
- 专名 SUNDR、Frangipani、Petal、Zoobar、TechCash、`auth.py`、`bank.py`、Merkle 依据 [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-sundr.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/sundr-faq.txt)及[指定论文](http://nil.csail.mit.edu/6.824/2021/papers/li-sundr.pdf)统一。ASR 把 Zoobar 误成 ZooKeeper 的位置按实际案例校订。
- 35 个标题为编辑分段，不是官方章节；全部 cue 起点映射和 153 个并集间隙见 `sources/p7-lec18/manifest-fragment.json`。结构检查不证明翻译或原 ASR 逐词准确。
- 纸面完整协议、Figures 1–5、2021／2026 范围对照放在[课程资料](#/c/mit-6.824-2021/lec/lec18?v=materials)；问题提炼与自测放在[课程笔记](#/c/mit-6.824-2021/lec/lec18?v=notes)。课堂提到的旧实验不替换本路线固定 2026 实验，未运行实验。

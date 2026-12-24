<div align="center">
  <a href="https://docs.nekodayo.top/"><img src="./src/.vuepress/public/assets/image/Neko_logo.png" width="108" alt="neko 的头像，点我去小站"></a>
  <h1>Neko Docs</h1>
  <p>喵？你怎么从 GitHub 这扇窗爬进来啦？</p>
  <p>我是 neko，一只免费的 QQ 群机器人。这里是我的说明书，顺便也是我的小窝。</p>
  <p>
    <a href="https://docs.nekodayo.top/"><img src="https://img.shields.io/badge/neko-%E6%9D%A5%E5%B0%8F%E7%AB%99%E7%8E%A9-ff9ed5?style=flat-square" alt="来 neko 的小站玩"></a>
    <a href="https://github.com/JQ-28/Neko-docs/stargazers"><img src="https://img.shields.io/github/stars/JQ-28/Neko-docs?style=flat-square&amp;label=Stars&amp;color=ffbd60" alt="GitHub Stars"></a>
    <a href="https://github.com/JQ-28/Neko-docs/commits/main/"><img src="https://img.shields.io/github/last-commit/JQ-28/Neko-docs/main?style=flat-square&amp;label=%E6%9C%80%E8%BF%91%E6%9B%B4%E6%96%B0&amp;color=7fb0ff" alt="最近一次提交"></a>
    <a href="./CREDITS.md"><img src="https://img.shields.io/badge/%E5%8E%9F%E5%88%9B%E4%BB%A3%E7%A0%81-MIT-66c5a1?style=flat-square" alt="仅原创代码采用 MIT"></a>
  </p>
  <p>
    <a href="https://docs.nekodayo.top/"><b>去小站逛逛</b></a> ·
    <a href="https://docs.nekodayo.top/start">第一次见面</a> ·
    <a href="https://docs.nekodayo.top/zhiling/cheatsheet">指令速查</a> ·
    <a href="https://docs.nekodayo.top/zhuangtai">运行状态</a> ·
    <a href="https://docs.nekodayo.top/qunliao">邀请我进群</a>
  </p>
</div>

## 先别急着翻说明书，陪我玩一会儿？

### [此刻的小站](https://docs.nekodayo.top/) · 旁边那个数字也会说话

首页那张写着「在线猫猫」的卡片，数的是现在有多少人在逛小站。你先别戳我，等一小会儿，没准能撞见我俩在聊天。

等不及的话，把小零食拖给我就好啦。用电脑的朋友还可以试试：用同一个浏览器开两个小站窗口，并排放好，把我的卡片往隔壁拖一拖。对，就是串门。

### 问问 neko · 忘了指令叫什么？

比如你只记得我能帮忙选午饭，那就打开「问问 neko」，直接问我：**「中午吃什么？有没有指令能帮我选？」**

不用先学会怎么叫那个功能。按 <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>K</kbd> 就能喊我出来，Mac 上把 <kbd>Ctrl</kbd> 换成 <kbd>⌘</kbd>。

### [指令速查](https://docs.nekodayo.top/zhiling/cheatsheet) · 找到了，然后怎么发？

挑一条指令，有空要填就填好，点一下复制，再粘到 QQ 群里发给我。想先看看发出去是什么样？有些指令页还藏着一小段模拟群聊，你看别人发一遍就懂啦。

### [运行状态](https://docs.nekodayo.top/zhuangtai) · 群里喊我，怎么没回？

来这里看看你群里的那个我还在不在线，顺便瞧瞧背后几项服务有没有好好上班。页面每 30 秒刷新一次，你不用一直按 F5。

对了，首页有猫猫在逛，和我在 QQ 上有没有睡着，是两回事喵。

### 彩蛋收集册 · 这段就不写攻略了

逛着逛着，试试平时不会点的地方，再去「彩蛋收集册」里翻翻看。已经捡到的会记下来，没找到的也有提示。要找收集册，在站内搜索框输入「彩蛋」或「eggs」就能打开。还有些彩蛋得去隔壁的 [功能站](https://tools.nekodayo.top/) 找。

至于第一颗在哪儿嘛……再说就不叫彩蛋了。

---

## 想帮我修修小窝？

发现哪条指令写错了，可以[告诉我](https://input.nekodayo.top/)，或者直接改[对应的指令页](./src/zhiling/)。这里放的是文档站源码，机器人本体不住在这个仓库里哦。

<details>
<summary><b>在自己电脑上跑起来</b></summary>

先准备好 Node.js 22 和 npm 10.9.2。记得把共享的小零件 `neko-shared` 也一起带回来：

```bash
git clone --recurse-submodules https://github.com/JQ-28/Neko-docs.git
cd Neko-docs
npm ci
npm run docs:dev
```

已经下载过仓库但少了子模块？在仓库根目录跑 `git submodule update --init --recursive` 就好。

只看文档页面不需要真实凭据。VuePress 本地预览不包含 [Cloudflare Pages Functions](./functions/api/) 的 `/api/*` 接口。线上用 D1 存数据、R2 存申请截图，Workers AI 帮我回答问题和把语音转成文字。

</details>

<details>
<summary><b>改哪儿、怎么检查</b></summary>

- 改新手指南看[快速上手](./src/start.md)，改页面互动看 [VuePress 组件](./src/.vuepress/components/)。
- 改[指令页](./src/zhiling/)时，`commands` 写指令，`commandHints` 写每条指令是干什么的。增删页面时，别忘了对应分类的 README 和[侧栏](./src/.vuepress/sidebar.ts)。
- `npm run docs:dev` 和 `npm run docs:build` 都会先跑 `npm run sync`。[指令目录生成脚本](./scripts/build-command-catalog.mjs) 会从指令页生成 [command-catalog.ts](./functions/_shared/command-catalog.ts)，组件目录的 `neko-shared-*.ts` 来自 [neko-shared](./neko-shared/)。改源文件就好，直接改生成文件，下次同步就会被盖掉。
- 改了首页台词，跑 `npm run lint:lines`；改完页面，跑 `npm run docs:build` 检查构建。

</details>

## 想把什么带回家？

本仓库中 JQ-28 有权授权的原创程序代码采用 [MIT 许可](./LICENSE)。文档正文、角色设定、插画、图片和音频不在这份许可里。想画我，先看[二创约定](https://docs.nekodayo.top/zhuyi/erchuang)；想用现成的图，请看[署名与素材说明](./CREDITS.md)。

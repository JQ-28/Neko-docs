---
command: "#搜图"
title: 以图搜源
index: false
icon: /assets/icon/image.svg
category:
  - img
tag:
  - img
  - 图片
  - 搜源
copyright: false
footer: 以图搜源
commands:
  - "#搜图"
  - "#imgS帮助"
commandHints:
  "#搜图": "以图搜图，查找图片来源"
commandKeywords:
  - "搜图"
  - "以图搜"
  - "图片来源"
  - "找图"
commandOrder: 50
---
  ```component VPCard
  title: IMGS-PLUGIN 🌰
  desc: 适用于Yunzai的以图搜源插件
  logo: /assets/icon/github.svg
  link: https://github.com/erzaozi/imgS-plugin
  background: rgba(248, 248, 255, 0.3)
  ```

### **以下文档均转自github项目文档**  
**如有侵权请联系删除**


#### **直接使用 #搜图 即可开始以图搜图。如需切换搜图引擎，请查看 #imgS帮助**

## 演示

<QQChat title="这张图出自哪">
  <QQMessage align="right" avatar="https://assets.nekodayo.top/nekodocs/image/neko11.jpg">
    <div>【图片】随手存的一张图</div>
  </QQMessage>

  <QQMessage align="right" avatar="https://assets.nekodayo.top/nekodocs/image/neko11.jpg">
    <div>#搜图</div>
  </QQMessage>

  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640">
    <div>【图片】搜索结果：最可能的出处、作者与作品链接，没有结果时会自动换下一个引擎</div>
  </QQMessage>
</QQChat>

## **支持引擎**
请使用 `#imgS帮助` 获取完整帮助
> **重要**
>
> 已支持无结果时自动切换引擎，默认顺序为：`SauceNAO` -> `IqDB` -> `Yandex` -> `Ascii2d`
- [x] SauceNAO
- [x] Ascii2d
- [x] IqDB
- [x] 3D IqDB
- [x] TraceMoe
- [x] AnimeTrace
- [x] Yandex
- [x] E-Hentai
- [x] ExHentai
- [x] Baidu
- [x] Google

## **功能展示**
<details open>
<summary>点击展开</summary>

| 搜图引擎   | 支持领域                                        | 结果展示                                                     |
|------------|------------------------------------------------|------------------------------------------------------------|
| SauceNAO   | 支持Pixiv、Twitter等多个平台的图像搜索        | ![renderings](https://cdn.jsdelivr.net/gh/erzaozi/imgS-plugin/resources/readme/saucenao.png) |
| Ascii2d    | 主要提供色阶、特征搜索，支持Pixiv、Twitter（部分支持） | ![renderings](https://cdn.jsdelivr.net/gh/erzaozi/imgS-plugin/resources/readme/ascii2d.png) |
| IqDB       | 多模式图片搜索，支持多个二次元相关站点        | ![renderings](https://cdn.jsdelivr.net/gh/erzaozi/imgS-plugin/resources/readme/iqdb.png) |
| 3D IqDB    | 支持偶像、角色扮演和亚洲模特搜索              | ![renderings](https://cdn.jsdelivr.net/gh/erzaozi/imgS-plugin/resources/readme/3diqdb.png) |
| TraceMoe   | 定位以及搜寻动画截图的搜索引擎                | ![renderings](https://cdn.jsdelivr.net/gh/erzaozi/imgS-plugin/resources/readme/tracemoe.png) |
| AnimeTrace  | 主要用于番剧、Galgame游戏角色搜索，能自动识别角色脸部并搜索对应图片 | ![renderings](https://cdn.jsdelivr.net/gh/erzaozi/imgS-plugin/resources/readme/animetrace.png) |
| Yandex     | 强大的图像搜索引擎，支持广泛的图像搜索        | ![renderings](https://cdn.jsdelivr.net/gh/erzaozi/imgS-plugin/resources/readme/yandex.png) |
| E-Hentai   | 主要用于搜索成人向的插画和漫画等              | ![renderings](https://cdn.jsdelivr.net/gh/erzaozi/imgS-plugin/resources/readme/ehentai.png) |
| Baidu      | 提供以图搜图功能，支持广泛的内容搜索          | ![renderings](https://cdn.jsdelivr.net/gh/erzaozi/imgS-plugin/resources/readme/baidu.png) |
| Google     | 非常广泛应用的以图搜图引擎，支持各种类型的图片搜索 | ![renderings](https://cdn.jsdelivr.net/gh/erzaozi/imgS-plugin/resources/readme/google.png) |

</details>

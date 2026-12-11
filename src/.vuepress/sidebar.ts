import { sidebar } from "vuepress-theme-hope";

export default sidebar({
  "/": [
    "",
    "/qianyan",
    "/start",
    {
      text: "介绍",
      icon: "/assets/icon/sheet-plastic.svg",
      prefix: "jieshao/",
      link: "jieshao/",
      collapsible: true,
      expanded: true,
      children: [
        "catwo",
        "cellar",
        "neko",
      ],
    },
    {
      text: "帮助",
      icon: "/assets/icon/book.svg",
      prefix: "zhiling/",
      link: "zhiling/",
      collapsible: true,
      children: [
        {
          text: "指令速查",
          icon: "/assets/icon/search.svg",
          link: "cheatsheet",
          collapsible: true,
        },
        {
          text: "菜单帮助help",
          icon: "/assets/icon/book.svg",
          prefix: "help",
          link: "help",
          collapsible: true,
        },
        {
          text: "游戏",
          icon: "/assets/icon/gamepad.svg",
          prefix: "acg/",
          link: "acg/",
          collapsible: true,
          children: [
            // ACG 二次元游戏
            {
              text: "ACG Games",
              icon: "/assets/icon/heart.svg",
              collapsible: true,
              children: [
                "genshin",
                "sr",
                "juequ0",
                "ba",
                "ark",
                "mingchao",
                "guangyu",
              ]
            },
            // FPS 射击游戏
            {
              text: "FPS",
              icon: "/assets/icon/superpowers.svg",
              collapsible: true,
              children: [
                "CSGO",
                "DeltaForce",
                "bf",
                "l4d2",
              ]
            },
            // 战争游戏
            {
              text: "War Games",
              icon: "/assets/icon/gamepad.svg",
              collapsible: true,
              children: [
                "wot",
                "wws",
              ]
            },
          ],
        },
        {
          text: "音游",
          icon: "/assets/icon/gamepad.svg",
          prefix: "yinyou/",
          link: "yinyou/",
          collapsible: true,
          children: [
            {
              text: "Arcaea",
              icon: "https://assets.nekodayo.top/nekodocs/image/arc.jpg",
              prefix: "arc/",
              link: "arc/",
              collapsible: true,
              children: [
                "arc"
              ],
            },
            {
              text: "Project Sekai",
              icon: "https://assets.nekodayo.top/nekodocs/image/pjsk.jpg",
              prefix: "pjsk/",
              link: "pjsk/",
              collapsible: true,
              children: [
                "haruki",
                "pjsk"
              ],
            },
            "pgr",
            "BangDream",
            "osu",
            "maimai",
            "dancecube",
            "bs",
          ],
        },
        {
          text: "实用",
          icon: "/assets/icon/thumbs-up.svg",
          prefix: "shiyong/",
          link: "shiyong/",
          collapsible: true,
          children: [
            // 信息查询
            {
              text: "信息查询",
              icon: "/assets/icon/eye.svg",
              collapsible: true,
              children: [
                "train",
                "Multi-Source Daily",
                "status",
                "price",
                "60sapi",
                "steam",
              ]
            },
            // 图片工具
            {
              text: "图片工具",
              icon: "/assets/icon/image.svg",
              collapsible: true,
              children: [
                "imga",
                "imgts",
                "imgS",
                "miragetank",
              ]
            },
            // 媒体解析
            {
              text: "媒体解析",
              icon: "/assets/icon/share.svg",
              collapsible: true,
              children: [
                "music",
                "bw",
                "parser",
                "githubcard",
              ]
            },
            // 学习工具
            {
              text: "学习工具",
              icon: "/assets/icon/book.svg",
              collapsible: true,
              children: [
                "code",
                "english",
              ]
            },
            // 其他工具
            {
              text: "其他工具",
              icon: "/assets/icon/robot.svg",
              collapsible: true,
              children: [
                "wsk",
                "withdraw",
              ]
            },
          ],
        },
        {
          text: "娱乐",
          icon: "/assets/icon/face-laugh-squint.svg",
          prefix: "yule/",
          link: "yule/",
          collapsible: true,
          children: [
            // 图片功能
            {
              text: "图片功能",
              icon: "/assets/icon/image.svg",
              collapsible: true,
              children: [
                "bqb",
                "bqbmaker",
                "image_collection",
                "dinshi",
                "bamotalk",
                "prescript-gif",
              ]
            },
            // 文字生成
            {
              text: "文字生成",
              icon: "/assets/icon/file.svg",
              collapsible: true,
              children: [
                "KFCcrazythursdayvme50",
                "miaoyan",
                "yiyan",
                "jitang",
                "cxh",
                "fabing",
                "oooo",
                "lsay",
              ]
            },
           // 互动娱乐（合并）
           {
             text: "互动娱乐",
             icon: "/assets/icon/face-laugh-squint.svg",
             collapsible: true,
             children: [
               "qiandao",
               "todaywife",
               "groupmate_waifu",
               "todaycatgirl",
               "pig",
               "doro",
               "jrrp",
               "roll",
               "whateat",
               "zhanbu",
               "abook",
               "otto",
               "number-meme",
               "Atri",
               "emoji",
               "megumin",
               "mypower",
               "bottle",
               "ciyun",
               "group-historian",
               "mcfish",
               "Poke-Plugin",
             ]
           },
          ],
        },
         {
           text: "AI",
           icon: "/assets/icon/robot.svg",
           prefix: "AI/",
           link: "AI/",
           collapsible: true,
           children: [
            "GroupInsight"
           ],
         },
      ],
    },
    {
      text: "注意事项",
      icon: "/assets/icon/splotch.svg",
      prefix: "zhuyi/",
      link: "zhuyi/",
      children: "structure",
    },
    {
      text: "关于",
      icon: "/assets/icon/info.svg",
      prefix: "about/",
      link: "about/",
      children: [
        "me",
        "fankui",
      ],
    },
    "/zhuangtai",
    "/qunliao",
    "/draw",
    "/zanzhu",
    "/thankU",
  ],
});


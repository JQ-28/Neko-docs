export interface Scene {
  title: string;
  note: string;
  lines: () => string[];
}

const pick = (choices: string[]) => choices[Math.floor(Math.random() * choices.length)];

// 每组按发令者、机器人轮流排列。与插件更新时需核对对应处理器及词库。
const scenes: Record<string, Scene[]> = {
  // TRSS-Yunzai miao-plugin/apps/profile/ProfileList.js 与 example/原神黄历.js
  genshin: [
    { title: '未绑定 UID', note: '展示尚未绑定查询目标的文字提示，省略群内绑定按钮。', lines: () => ['#更新面板', '请先发送【#绑定+你的UID】来绑定查询目标\n星铁请使用【#星铁绑定+UID】'] },
    { title: '橱窗未公开', note: '已绑定 UID，更新时未取得面板数据。', lines: () => ['#更新面板', '获取角色面板数据失败，请确认角色已在游戏内橱窗展示，并开放了查看详情。设置完毕后请5分钟后再进行请求~'] },
    { title: '重复查黄历', note: '当天已经查询过一次。首次查询实际返回图片。', lines: () => ['#原神黄历', '每个人一天只能查一次哦!'] },
  ],
  // nonebot_plugin_answersbook/__init__.py, answersbook.txt
  abook: [
    {
      title: '先问再答', note: '答案从原插件词库节选。群名片用“小鱼”示例。',
      lines: () => ['答案之书', '@小鱼 你想问什么问题呢？', '我要不要尝试一件新事情？', '@小鱼 ' + pick(['那可能很难，但值得', '值得付出努力', '你必须现在就行动'])],
    },
    {
      title: '一次问完', note: '答案随机抽取，官方 QQ 机器人会省略提及。',
      lines: () => ['答案之书 今天适合出去玩吗？', '@小鱼 ' + pick(['当然', '明天再来试试', '你的行动会使一切变好'])],
    },
  ],
  // nonebot_plugin_sayoroll/__init__.py 的整数与多选分支
  roll: [
    { title: '掷骰子', note: '从 1 到 6 随机取整数。群内回复会引用原消息。', lines: () => ['/roll 6', String(1 + Math.floor(Math.random() * 6))] },
    { title: '选一项', note: '多个选项用空格分开。群内回复会引用原消息。', lines: () => ['/roll 火锅 烧烤 烤肉', `当然是${pick(['火锅', '烧烤', '烤肉'])}咯`] },
    { title: '二选一', note: '用“还是”连接两个不同的选项。', lines: () => ['/roll 奶茶还是咖啡', `当然是${pick(['奶茶', '咖啡'])}咯`] },
    { title: '要不要', note: '提问时使用“要不要”，回复会把“我”换成“你”。', lines: () => ['/roll 我今天要不要出门', `我觉得你今天${pick(['要', '不要'])}出门`] },
    { title: '只有一个选项', note: '单独一个非数字选项无法进行随机选择。', lines: () => ['/roll 火锅', '未匹配到参数！'] },
  ],
  // neko_sign/handlers.py 与 weather/commands.py
  qiandao: [
    { title: '查好感度', note: '昵称、分数和称号为示例，实际结果取决于群成员数据。', lines: () => ['好感度', '@小鱼\n『小鱼』的好感度是 0 哦\n与neko的关系是陌生人喵~'] },
    { title: '补全城市', note: '展示省市匹配成功的情况，省略装饰符号。不会修改签到设置。', lines: () => ['设置签到天气城市', '请输入城市名称，格式：省份-城市（如：河北-石家庄）', '设置签到天气城市 河北-石家庄', '天气城市设置成功！\n设置城市：石家庄\n下次签到将显示该城市的天气信息'] },
  ],
  // koishi-plugin-ll-eat-plus/lib/index.js 与 data/{dishes,drinks}.json
  whateat: [
    { title: '午餐', note: '示例时间为 12:30。仅展示文字，省略图片和装饰符号。', lines: () => ['中午吃什么', pick(['现在是午餐（12:30），建议吃「宫保鸡丁」\n川菜·麻辣·鸡·热菜\n顺便配一杯「酸梅汤」', '现在是午餐（12:30），建议吃「麻婆豆腐」\n川菜·麻辣·豆腐·热菜'])] },
    { title: '饮品', note: '示例时间为 12:30。仅展示文字，省略图片和装饰符号。', lines: () => ['喝什么', pick(['现在是午餐（12:30），来一杯「柠檬茶」\n茶·酸·解腻', '现在是午餐（12:30），来一杯「酸梅汤」\n中式糖水·酸·解腻·冰'])] },
  ],
};

export function examplesFor(link: string): Scene[] | undefined {
  const slug = link.match(/^\/zhiling\/(?:yule|acg)\/([\w-]+)(?:\.html)?$/)?.[1];
  return slug && Object.hasOwn(scenes, slug) ? scenes[slug] : undefined;
}

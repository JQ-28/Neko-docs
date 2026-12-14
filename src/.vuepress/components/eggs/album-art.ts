// 按彩蛋 ID 选图，文件名与 gallery.json 中的画作对应。
const prints = [
  ['neko33.png', '2025.09.22', '夜海', '50% 38%', ['night', 'nightGreet', 'onlineAlone']],
  ['neko13.jpg', '2024.10.04', '揉脸蛋', '50% 40%', ['logoTap', 'cardTaps', 'longPress']],
  ['neko11.jpg', '2024.10.01', '叼着小鱼干', '50% 48%', ['nekoSearch', 'fishFood', 'testOne']],
  ['neko31.png', '2025.08.28', '呜~', '50% 36%', ['clearTwice', 'soulAsk', 'scolded']],
  ['neko21.png', '2025.04.01', '愚人节麦当劳', '50% 48%', ['thursday', 'joke', 'bababoi']],
  ['neko10.jpg', '2024.09.25', '睡觉最舒服了', '42% 50%', ['idleSleep', 'monday', 'moyer']],
  ['neko5.jpg', '2024.08.15', '小厨师', '50% 32%', ['themeTen', 'hungry', 'healthPig']],
  ['neko6.jpg', '2024.09.16', '是 neko 哟', '50% 28%', ['copyTen', 'copyNeko', 'multiTab']],
  ['neko19.png', '2025.01.22', '蓝色小花', '50% 13%', ['dlTen', 'accentTen', 'newsFan']],
  ['neko27.png', '2025.07.02', '炸毛啦', '50% 50%', ['logo22', 'cardShake', 'shake']],
  ['neko16.png', '2024.11.16', '竖起耳朵', '50% 63%', ['onTime', 'stillHere', 'cursorStill']],
  ['neko8.jpg', '2024.09.17', '中秋节快乐！', '50% 50%', ['festival', 'visit3', 'thanks']],
  ['neko2.jpg', '2024.05.28', '二代头像', '50% 33%', ['s666', 'longText', 'cinema']],
  ['neko9.jpg', '2024.09.18', '不小心睡着了', '42% 50%', ['jail996', 'docsNight', 'offline']],
  ['neko32.png', '2025.09.22', '海边', '50% 40%', ['explorer', 'cardWalk', 'crossHandoff']],
  ['neko7.jpg', '2024.09.15', '三代头像', '50% 37%', ['eggAll', 'sMiao', 'miaoMode']],
  ['neko24.webp', '2025.06.10', 'Hi~', '50% 44%', ['docsEggsSearch', 'backAfterWeek', 'sixSeven']],
  ['neko30.png', '2025.08.09', '小表情', '50% 50%', ['s404', 'randPick', 'scrollDash']],
  ['neko23.webp', '2025.05.12', 'Life Love Lush', '50% 45%', ['sing', 'xterfusion', 'twinDance']],
  ['neko12.jpg', '2024.10.04', 'Neko 的目光', '50% 47%', ['docsStare', 'numberLove', 'fabingNeko']],
  ['neko1.jpg', '2024.05.14', '初代头像', '50% 50%', ['docsSearchNeko', 'titleMeow', 'cardStack']],
  ['neko14.jpg', '2024.10.29', '立绘', '50% 12%', ['printNeko', 'peekShows', 'footerTour']],
] as const;

const artByEgg = new Map<string, { file: string; date: string; title: string; position: string }>();
for (const [file, date, title, position, ids] of prints) {
  for (const id of ids) artByEgg.set(id, { file, date, title, position });
}

export function stampsForArt(file: string): readonly string[] {
  return prints.find(([name]) => name === file)?.[4] ?? [];
}

export function albumArt(id: string) {
  return artByEgg.get(id) ?? { file: 'neko1.jpg', date: '2024.05.14', title: '初代头像', position: 'center' };
}

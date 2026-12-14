const options: Record<string,string[]> = {
  '[game]': ['bf1','bfv','bf2042'],
  X: ['月','火','水','木','金','土','日'],
};
const labels: Record<string,string> = { '[game]':'游戏', '[玩家id]':'玩家 ID', N:'次数', X:'星期', '[数量]':'数量' };
const hints: Record<string,string> = { '[玩家id]':'例如 senpai', '<曲名>':'输入完整曲名', '<角色>':'角色名', '<文字>':'表情包文字', N:'例如 3', '[数量]':'留空使用默认值' };

export function commandFields(cmd: string) {
  // 只开放目录中已经核实的文本参数。QQ 提及和绑定密钥不经过网页表单。
  const pattern = /<曲名>|<角色>|<文字>|\[game\]|\[玩家id\]|\[数量\]|\[emoji\]|关键词|(?<=开始)N(?=次钓鱼)|(?<=狂乱)X(?=曜日)/g;
  return Array.from(cmd.matchAll(pattern), (match,i) => {
    const token = match[0];
    return {
      token, index:match.index!, numeric:token==='N' || token==='[数量]', optional:token==='[数量]',
      options:options[token], hint:hints[token] || '请输入内容',
      label:labels[token] ?? (token==='[emoji]' ? `表情 ${i+1}` : token.replace(/[<>]/g,'')),
    };
  });
}

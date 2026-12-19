// 折线 x + slope * y = edge。纸背是翻起部分关于折线的镜像，正面图案留在原位。
export function foldPaper(leaf: HTMLElement, reverse: boolean, quick: boolean): Animation[] {
  const width = leaf.clientWidth;
  const height = leaf.clientHeight;
  const face: Keyframe[] = [];
  const back: Keyframe[] = [];
  const crease: Keyframe[] = [];
  const tilt = Math.min(.29, width / height * .29);

  for (let step = 0; step <= 16; step++) {
    const p = step / 16;
    const slope = tilt * (1 - p * p);
    const edge = width * (1 - p) + slope * height * (1 - p) ** 2 - p;
    const angle = Math.atan(slope);
    const x = 2 * edge / (1 + slope * slope);
    face.push({ clipPath: `polygon(0 0, ${edge}px 0, ${edge - slope * height}px 100%, 0 100%)` });
    back.push({ transform: `translate(${x}px, ${x * slope}px) rotate(${angle * 2}rad) scaleX(-1)` });
    crease.push({
      transform: `translateX(${edge}px) skewX(${-angle}rad) translateX(-50%)`,
      opacity: Math.min(1, p * 9, (1 - p) * 7),
    });
  }
  const timing: KeyframeAnimationOptions = {
    duration: quick ? 230 : 480,
    direction: reverse ? 'reverse' : 'normal',
    easing: 'cubic-bezier(.34,.12,.62,.9)',
    fill: 'both',
  };
  return [
    leaf.querySelector('.egg-face')!.animate(face, timing),
    leaf.querySelector('.egg-verso')!.animate(back, timing),
    leaf.querySelector('.egg-crease')!.animate(crease, timing),
  ];
}

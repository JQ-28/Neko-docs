<template>
  <svg :width="size" :height="size" :viewBox="art[name].box"
    shape-rendering="crispEdges" aria-hidden="true">
    <path v-for="(d, color) in art[name].paths" :key="color" :fill="color" :d="d" />
  </svg>
</template>

<script lang="ts">
const palette: Record<string, string> = {
  "k": "#59384e",
  "g": "#94c568",
  "d": "#508460",
  "l": "#d2f58f",
  "w": "#fffdf4",
  "r": "#ff7194",
  "s": "#d8356a",
  "b": "#a04d33",
  "c": "#ec8850",
  "y": "#ffda7c",
  "f": "#fff2b0",
  "o": "#e49b4c",
  "p": "#ffaecb",
  "a": "#8ecbff",
  "u": "#5482c7",
  "v": "#aba0e2"
};

// 每格一个像素，按颜色合并路径，避免每个色块都创建一个 DOM 节点。
function sprite(rows: string[]) {
  const paths: Record<string, string> = {};
  rows.forEach((row, y) => [...row].forEach((pixel, x) => {
    const color = palette[pixel];
    if (color) paths[color] = (paths[color] ?? "") + `M${x} ${y}h1v1h-1Z`;
  }));
  return { box: `0 0 ${rows[0].length} ${rows.length}`, paths };
}
const art = {
  pudding: sprite([
    ".......kk.......",
    "......kg........",
    ".....krrk.......",
    "....krwrsk......",
    "...kkkrrkkkk....",
    "..kccckkcccbk...",
    "..kcbbccbbbck...",
    "..kbyybbbyybk...",
    "..kfywyybyyok...",
    ".kfywyyyyyyook..",
    ".kffyyyyyyyook..",
    "kkoyyyyyyyookkk.",
    "kpkkkoooookkkwk.",
    ".kppwkkkkkwwpk..",
    "..kkpppppppkk...",
    "....kkkkkkk.....",
  ]),
  matcha: sprite([
    "......kkkk......",
    "....kkllllkk....",
    "...klwwllgllk...",
    "..klwllgggllgk..",
    "..kllggllllggk..",
    ".klggllwwllggdk.",
    ".klllgllllgggdk.",
    "..kllggggggddk..",
    "..kggddggddggk..",
    "...kkookookkk...",
    "....kfybyyok....",
    "....kbyyyobk....",
    ".....kybyok.....",
    ".....koyobk.....",
    "......kyok......",
    ".......kk.......",
  ]),
  blanket: sprite([
    "................",
    "....kkkkkkkkk...",
    "...kwwwwwwwwpk..",
    "..kpppppppppppk.",
    ".kkkkkkkkkkkkkk.",
    ".kwwwwwwwwwwwvk.",
    ".kwvvwwwwvvwvvk.",
    ".kaaaaaaaaaaauk.",
    ".kauuaayaauuauk.",
    ".kauuayyyaauuuk.",
    ".kauuyfyyyaauuk.",
    ".kaauayyyaauuuk.",
    ".kvaauayaauuuvk.",
    "..kvvvvvvvvvvk..",
    "...kkkkkkkkkk...",
    "................",
  ]),
  heart: sprite([
    "..kkk..kkk..",
    ".krrrkkrrrk.",
    "krwwrrrrrrrk",
    "krwrrrrrrrrk",
    "krrrrrrrrrsk",
    ".krrrrrrrsk.",
    "..krrrrrsk..",
    "...krrrsk...",
    "....krsk....",
    ".....kk.....",
  ]),
  snow: sprite([
    ".....aa.....",
    "...a.ww.a...",
    "..awawwawa..",
    "...awwwwa...",
    ".a..awwa..a.",
    "awwwwwwwwwwa",
    "awwwwwwwwwwa",
    ".a..awwa..a.",
    "...awwwwa...",
    "..awawwawa..",
    "...a.ww.a...",
    ".....aa.....",
  ]),
  sleep: sprite([
    "......aaaaaa",
    "......wwwwwu",
    ".........wu.",
    "........wu..",
    ".......wu...",
    "......wwwwwu",
    ".aaaaa......",
    ".wwwwu......",
    "...wu.......",
    "..wu........",
    ".wwwwu......",
    "............",
  ]),
};
</script>

<script setup lang="ts">
defineProps<{ name: keyof typeof art; size: number }>();
</script>

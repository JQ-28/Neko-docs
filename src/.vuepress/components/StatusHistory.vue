<template>
  <section class="status-history" aria-label="后台服务历史" data-miao-skip>
    <div class="history-header">
      <h3>过去 24 小时</h3>
      <small v-if="history">{{ clock(history.end) }} 更新 · 每格 1 小时</small>
    </div>
    <p v-if="failed">历史暂时无法读取。<button type="button" @click="load">重试</button></p>
    <p v-else-if="!history">正在读取上报记录…</p>
    <template v-else>
      <p v-if="!rows.length">还没有服务历史，收到看门狗上报后开始记录。</p>
      <template v-else>
        <div class="legend"><span>在线</span><span>有离线</span><span>部分缺报</span><span>未上报</span></div>
        <div class="history-row" v-for="row in rows" :key="row.id">
          <div class="row-title"><strong>{{ row.name }}</strong><span>采样 {{ row.seen }} / 1440 分钟</span><b>{{ row.percent }}</b></div>
          <div class="hours" aria-hidden="true">
            <span v-for="(hour,i) in row.hours" :key="i" :class="{ bad:hour.up < hour.seen, partial:hour.seen && hour.seen<60, good:hour.seen===60 }"
              :title="`${clock(history.end - (1439-i*60)*60)} 起，在线 ${hour.up} 分钟，离线 ${hour.seen-hour.up} 分钟，缺报 ${60-hour.seen} 分钟`"></span>
          </div>
        </div>
        <p>在线率按有上报的分钟计算，缺报不计入分母。</p>
      </template>
      <div v-if="series.length" class="trends">
        <div v-for="line in series" :key="line.label" class="trend">
          <strong>{{ line.label }}</strong><small>近 60 分钟 · 峰值 {{ line.peak }}%</small>
          <svg viewBox="0 0 300 64" preserveAspectRatio="none" role="img" :aria-label="`${line.label}最近一小时，${line.count} 分钟有读数，峰值 ${line.peak}%`">
            <path d="M0 32H300 M0 62H300" stroke="var(--neko-edge)" stroke-dasharray="3 4"/>
            <path :d="line.path" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
      </div>
      <div v-if="history.events.length" class="events">
        <h4>最近的状态变化</h4>
        <div v-for="event in history.events" :key="event.id + event.at">
          <time>{{ clock(event.at) }}</time>{{ names.get(event.id) || event.id }}
          <strong :class="{ down: !event.online }">{{ event.online ? '恢复在线' : '离线' }}</strong>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import type { readHistory } from '../../../functions/_shared/status-history';

type HistoryData = Awaited<ReturnType<typeof readHistory>>;
const props = defineProps<{ services: { key: string; name: string }[] }>();
const history = shallowRef<HistoryData>();
const failed = ref(false);
const names = new Map(props.services.map(s => [s.key, s.name]));
const clock = (time: number) => new Date(time * 1000).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
const rows = computed(() => Object.entries(history.value?.services ?? {}).map(([id, hours]) => {
  const seen = hours.reduce((sum,h) => sum+h.seen,0);
  const up = hours.reduce((sum,h) => sum+h.up,0);
  return { id, name: names.get(id) || id, hours, seen, percent: seen ? `${(100*up/seen).toFixed(2)}%` : '未知' };
}));
const series = computed(() => (['cpu','memory'] as const).flatMap(key => {
  const readings = history.value?.trend.map(p => p[key]) ?? [];
  const valid = readings.filter((v): v is number => typeof v === 'number');
  if (!valid.length) return [];
  const path = readings.map((v,i) => {
    if (v === null) return '';
    const start = i===0 || readings[i-1]===null;
    return `${start?'M':'L'}${2+i*5} ${62-v*.6}${start?'h.1':''}`;
  }).join(' ');
  return [{label:key==='cpu'?'CPU 负载':'内存占用', path, peak:Math.max(...valid).toFixed(1), count:valid.length}];
}));
let controller: AbortController | undefined;
let interval: number;
async function load() {
  if (document.hidden || controller) return;
  controller = new AbortController();
  try {
    const response = await fetch('/api/bot-status?history=24h',{signal:controller.signal});
    if (!response.ok) throw new Error();
    const data = await response.json() as HistoryData;
    if (!Array.isArray(data.trend) || !Array.isArray(data.events)) throw new Error();
    history.value = data;
    failed.value = false;
  } catch { failed.value = true; }
  finally { controller = undefined; }
}
onMounted(() => {
  void load();
  interval=window.setInterval(load,60000);
  document.addEventListener('visibilitychange',load);
});
onBeforeUnmount(() => {
  controller?.abort();
  window.clearInterval(interval);
  document.removeEventListener('visibilitychange',load);
});
</script>

<style scoped>
.status-history { margin:28px 0; padding:clamp(14px,2vw,22px); border:1px solid var(--neko-edge); border-radius:20px; background:var(--neko-card); box-shadow:var(--neko-lift); color:var(--neko-ink); font-size:.9rem; }
.history-header,.row-title,.legend,.events div { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.status-history :is(h3,h4) { padding:0; margin:0; color:inherit; }
.history-header h3,.row-title strong { margin-right:auto; }
.status-history p,.status-history small,.legend,.row-title span,time { font-size:.78rem; color:var(--neko-muted); }
.legend { margin-top:14px; gap:6px 14px; }
.legend span::before { content:''; display:inline-block; width:9px; height:9px; border-radius:3px; margin-right:5px; }
.hours span,.legend span::before { background:var(--neko-edge); }
.hours .good,.legend span:first-child::before { background:#4ab59f; }
.hours .partial,.legend span:nth-child(3)::before { background:repeating-linear-gradient(125deg,#72b8af 0 3px,var(--neko-edge) 3px 6px); }
.hours .bad,.legend span:nth-child(2)::before { background:#dc7591; }
.history-row { margin-top:18px; font-variant-numeric:tabular-nums; }
.hours { display:grid; grid-template-columns:repeat(24,1fr); gap:3px; margin-top:7px; }
.hours span { border-radius:3px; height:15px; }
.row-title b,.trend svg { color:var(--neko-focus); }
.trends { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr)); gap:12px; }
.trend { padding:12px; background:var(--neko-surface); border-radius:14px; }
.trend small { display:block; margin-top:4px; }
.trend svg { width:100%; height:64px; }
.events { margin-top:18px; }
.events div { padding:8px 0; border-bottom:1px solid var(--neko-edge); }
.events strong { margin-left:auto; color:var(--neko-focus); }
.events strong.down { color:var(--vp-c-red-1,#bc4666); }
.status-history button { font:inherit; padding:8px; color:var(--neko-focus); background:var(--neko-surface); border:0; border-radius:8px; cursor:pointer; }
@media (max-width:520px) { .row-title span { order:3; width:100%; } .row-title { gap:3px; } }
</style>

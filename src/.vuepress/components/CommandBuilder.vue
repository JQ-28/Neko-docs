<template>
  <dialog ref="dialog" class="command-builder" aria-labelledby="builder-heading" @close="reset" @click.self="dialog?.close()">
    <form @submit.prevent="copyResult" data-miao-skip autocomplete="off">
      <header><h2 id="builder-heading">填写指令参数</h2><button type="button" aria-label="关闭" @click="dialog?.close()">×</button></header>
      <code class="source-template">{{ template }}</code>
      <label v-for="(field,i) in fields" :key="i">
        <span>{{ field.label }}{{ field.optional ? '（可省略）' : '' }}</span>
        <select v-if="field.options" v-model="values[i]" required>
          <option v-for="value in field.options" :key="value">{{ value }}</option>
        </select>
        <input v-else v-model="values[i]" :placeholder="field.hint" :required="!field.optional" :inputmode="field.numeric ? 'numeric' : 'text'" :pattern="field.numeric ? '[1-9][0-9]*' : undefined" maxlength="100" />
      </label>
      <small>指令预览</small><output>{{ preview }}</output>
      <p>内容仅在当前窗口拼接，关闭后清空。</p>
      <div class="actions"><button type="button" @click="copyTemplate">复制原模板</button><button type="submit" :disabled="!valid">复制完整指令</button></div>
      <span role="status">{{ feedback }}</span>
    </form>
  </dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { copyText } from './shared/copy-utils';
import { commandFields } from './shared/command-fields';

const dialog = ref<HTMLDialogElement | null>(null);
const template = ref('');
const fields = computed(() => commandFields(template.value));
const values = ref<string[]>([]);
const feedback = ref('');
watch(values, () => { feedback.value = ''; }, { deep: true });
const valid = computed(() => fields.value.every((f,i) => {
  const v = values.value[i]?.trim();
  if (!v) return f.optional;
  return !f.numeric || /^[1-9][0-9]*$/.test(v);
}));
const preview = computed(() => {
  let cursor = 0;
  let text = '';
  fields.value.forEach((field,i) => {
    text += template.value.slice(cursor,field.index);
    text += values.value[i]?.trim() || (field.optional ? '' : field.token);
    cursor = field.index + field.token.length;
  });
  return (text + template.value.slice(cursor)).trim();
});
async function show(cmd: string) {
  template.value = cmd;
  values.value = fields.value.map(f=>f.options?.[0] ?? '');
  feedback.value = '';
  await nextTick();
  dialog.value?.showModal();
  dialog.value?.querySelector<HTMLElement>('input,select')?.focus();
}
function reset() { values.value = []; template.value = ''; feedback.value = ''; }
async function copy(value: string) {
  try { await copyText(value); feedback.value = '已复制'; }
  catch { feedback.value = '复制失败，请选中预览文字手动复制'; }
}
function copyResult() { if (valid.value) void copy(preview.value); }
function copyTemplate() { void copy(template.value); }
defineExpose({show});
</script>

<style scoped>
.command-builder { padding:0; width:min(420px,92vw); max-height:90dvh; border:1px solid var(--neko-edge); border-radius:22px; color:var(--neko-ink); background:var(--neko-card); box-shadow:0 22px 70px #16163336; }
.command-builder::backdrop { background:#16163360; backdrop-filter:blur(4px); }
form { display:grid; gap:12px; padding:0 20px 12px; }
header,.actions { display:flex; align-items:center; justify-content:space-between; gap:8px; }
header { margin:0 -20px; padding:12px 16px 12px 20px; background:var(--neko-wash); }
.command-builder h2 { margin:0; padding:0; border:0; color:inherit; font-size:1.15rem; }
label { display:grid; gap:6px; font-size:.88rem; }
input,select,output,button { font:inherit; color:inherit; min-width:0; border:1px solid var(--neko-edge); padding:10px; border-radius:12px; background:var(--neko-surface); }
input,select { font-size:16px; }
output,.source-template { overflow-wrap:anywhere; font:600 1rem/1.6 var(--neko-mono); user-select:text; }
output { color:var(--neko-focus); }
small,form p { margin:0; font-size:.84rem; color:var(--neko-muted); }
form button { min-height:44px; cursor:pointer; font-size:.88rem; }
header button { border:0; font-size:22px; background:none; }
.actions button[type=submit] { background:var(--neko-focus); color:var(--neko-card); }
button:disabled { opacity:.5; cursor:default; }
[role=status] { min-height:20px; font-size:.86rem; color:var(--neko-focus); }
</style>

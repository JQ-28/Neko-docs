<template>
  <div class="apply-form-wrapper">
    <div class="apply-form-header">
      <div class="form-title">申请使用 nekoBot</div>
    </div>

    <div class="apply-form-body">
      <form @submit.prevent="handleSubmit" class="apply-form">
        <div class="form-group">
          <label for="qq">你的 QQ 号（用于联系和接收 QQ 邮箱） <span class="required">*</span></label>
          <input 
            type="text" 
            id="qq" 
            v-model="formData.qq"
            placeholder="请输入你的QQ号"
            required
            inputmode="numeric"
            maxlength="11"
            pattern="[0-9]{5,11}"
            title="请输入5-11位数字的QQ号"
          />
        </div>

        <div class="form-group">
          <label for="groupNumber">群聊号码 <span class="required">*</span></label>
          <input 
            type="text" 
            id="groupNumber" 
            v-model="formData.groupNumber"
            placeholder="请输入群号"
            required
            inputmode="numeric"
            maxlength="11"
            pattern="[0-9]{6,11}"
            title="请输入6-11位数字的群号"
          />
        </div>

        <div class="form-group">
          <label for="groupName">群聊名称</label>
          <input 
            type="text" 
            id="groupName" 
            v-model="formData.groupName"
            placeholder="群聊名称（选填）"
            maxlength="100"
          />
        </div>

        <div class="form-group">
          <label for="groupSize">群聊人数 <span class="required">*</span></label>
          <select id="groupSize" v-model="formData.groupSize" required>
            <option value="">请选择</option>
            <option value="1-50">1-50人</option>
            <option value="51-100">51-100人</option>
            <option value="101-200">101-200人</option>
            <option value="201-500">201-500人</option>
            <option value="500+">500人以上</option>
          </select>
        </div>

        <div class="form-group">
          <label for="groupAtmosphere">群聊氛围类型 <span class="required">*</span></label>
          <select id="groupAtmosphere" v-model="formData.groupAtmosphere" required>
            <option value="">请选择</option>
            <option value="二次元相关且氛围和谐">二次元相关且氛围和谐</option>
            <option value="非二次元但氛围和谐">非二次元但氛围和谐</option>
            <option value="多元包含二次元且氛围和谐">多元包含二次元且氛围和谐</option>
          </select>
        </div>

        <div class="form-group">
          <label for="applicantRole">你在群聊中的身份 <span class="required">*</span></label>
          <select id="applicantRole" v-model="formData.applicantRole" required>
            <option value="">请选择</option>
            <option value="群主">我是群主</option>
            <option value="管理员">我是管理员</option>
            <option value="普通成员">我是普通成员（已获得群主/管理员同意）</option>
          </select>
        </div>

        <div class="form-group" v-if="formData.applicantRole === '管理员' || formData.applicantRole === '普通成员'">
          <label for="screenshot">同意截图证明 <span class="required">*</span></label>
          <div class="upload-area">
            <input 
              type="file" 
              id="screenshot"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              @change="handleFileSelect"
              :disabled="isUploading || isSubmitting"
              style="display: none"
              ref="fileInput"
            />
            <label for="screenshot" class="upload-label" :class="{ disabled: isUploading }">
              <span v-if="!screenshotFile" class="upload-label-content">
                <svg class="upload-ico" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path fill="currentColor" d="M0 96C0 60.7 28.7 32 64 32H448c35.3 0 64 28.7 64 64V416c0 35.3-28.7 64-64 64H64c-35.3 0-64-28.7-64-64V96zM323.8 202.5c-4.5-6.6-11.9-10.5-19.8-10.5s-15.4 3.9-19.8 10.5l-87 127.6L170.7 297c-4.6-5.7-11.5-9-18.7-9s-14.2 3.3-18.7 9l-64 80c-5.8 7.2-6.9 17.1-2.9 25.4s12.4 13.6 21.6 13.6h96 32H424c8.9 0 17.1-4.9 21.2-12.8s3.6-17.4-1.4-24.7l-120-176zM112 192a48 48 0 1 0 0-96 48 48 0 1 0 0 96z" />
                </svg>
                <span>点击选择图片（JPG/PNG/WebP，最大5MB）</span>
              </span>
              <span v-else-if="isUploading" class="upload-label-content">
                <svg class="upload-ico spinning" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path fill="currentColor" d="M0 96C0 60.7 28.7 32 64 32H448c35.3 0 64 28.7 64 64V416c0 35.3-28.7 64-64 64H64c-35.3 0-64-28.7-64-64V96zM323.8 202.5c-4.5-6.6-11.9-10.5-19.8-10.5s-15.4 3.9-19.8 10.5l-87 127.6L170.7 297c-4.6-5.7-11.5-9-18.7-9s-14.2 3.3-18.7 9l-64 80c-5.8 7.2-6.9 17.1-2.9 25.4s12.4 13.6 21.6 13.6h96 32H424c8.9 0 17.1-4.9 21.2-12.8s3.6-17.4-1.4-24.7l-120-176zM112 192a48 48 0 1 0 0-96 48 48 0 1 0 0 96z" />
                </svg>
                <span>上传中...</span>
              </span>
              <span v-else-if="screenshotFile" class="upload-label-content">
                <svg class="upload-ico" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path fill="currentColor" d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z" />
                </svg>
                <span>{{ screenshotFile?.name }}</span>
              </span>
            </label>
            <Transition name="preview">
              <div v-if="screenshotFile" class="screenshot-preview">
                <img :src="screenshotPreviewUrl" alt="同意截图预览" />
                <button type="button" @click="removeScreenshot" class="remove-btn">
                  <svg class="remove-ico" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path fill="currentColor" d="M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z" />
                  </svg>
                  删除
                </button>
              </div>
            </Transition>
          </div>
          <p class="help-text">请上传能看清群号、同意者为群主或管理员及明确同意内容的聊天记录截图。无关聊天内容可裁剪或打码，选择图片后会在提交申请时上传。</p>
        </div>

        <div class="form-group">
          <label for="reason">申请理由 / 补充说明</label>
          <textarea 
            id="reason" 
            v-model="formData.reason"
            placeholder="请简单说明申请理由，或其他需要补充的信息"
            maxlength="1000"
            rows="4"
          ></textarea>
        </div>

        <div class="notice-box">
          <div class="notice-title">温馨提示</div>
          <ul class="notice-list">
            <li>审核时间通常为 1-3 个工作日</li>
            <li>请确保填写的 QQ 号对应的 QQ 邮箱可以正常收信</li>
            <li>BOT 曾经加过的群可以直接邀请，无需重复申请</li>
            <li>未经允许请勿擅自将 BOT 拉入群聊</li>
          </ul>
        </div>

        <div class="form-group checkbox-group">
          <label>
            <input 
              type="checkbox" 
              v-model="formData.agreeTerms"
              required
            />
            我已阅读并同意 <a href="/zhuyi/terms" target="_blank">《使用条款与注意事项》</a>
            <span class="required">*</span>
          </label>
        </div>

        <div class="form-group" v-if="showCaptcha">
          <div class="cf-turnstile" ref="turnstileWidget"></div>
        </div>

        <Transition name="msg">
          <div v-if="errorMessage" class="message-box error">
            {{ errorMessage }}
          </div>
        </Transition>

        <Transition name="msg">
          <div v-if="successMessage" class="message-box success">
            {{ successMessage }}
          </div>
        </Transition>

        <button 
          type="submit" 
          class="submit-btn"
          :disabled="isSubmitting || !formData.agreeTerms"
        >
          {{ isSubmitting ? '提交中...' : '提交申请' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'

const formData = ref({
  qq: '',
  groupNumber: '',
  groupName: '',
  groupSize: '',
  groupAtmosphere: '',
  applicantRole: '',
  reason: '',
  agreeTerms: false
})

const isSubmitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const showCaptcha = ref(true)
const turnstileWidget = ref<HTMLElement | null>(null)
const captchaToken = ref('')
const screenshotFile = ref<File | null>(null)
const screenshotPreviewUrl = ref('')
const isUploading = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (!file) return

  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    errorMessage.value = '仅支持 JPG、PNG、WebP 格式图片'
    removeScreenshot()
    return
  }

  const maxSize = 5 * 1024 * 1024
  if (file.size > maxSize) {
    errorMessage.value = '图片大小不能超过 5MB'
    removeScreenshot()
    return
  }

  removeScreenshot()
  screenshotFile.value = file
  screenshotPreviewUrl.value = URL.createObjectURL(file)
}

const uploadScreenshot = async (file: File): Promise<string | null> => {
  isUploading.value = true
  errorMessage.value = ''

  try {
    const uploadData = new FormData()
    uploadData.append('screenshot', file)

    const response = await fetch('/api/upload-screenshot', {
      method: 'POST',
      body: uploadData
    })

    const result = await response.json()
    if (!response.ok) {
      errorMessage.value = result.error || '上传失败，请重试'
      return null
    }
    if (typeof result.url !== 'string') {
      errorMessage.value = '上传失败，请重试'
      return null
    }
    return result.url
  } catch (error) {
    errorMessage.value = '上传失败，请检查网络连接'
    return null
  } finally {
    isUploading.value = false
  }
}

const removeScreenshot = () => {
  screenshotFile.value = null
  if (screenshotPreviewUrl.value) {
    URL.revokeObjectURL(screenshotPreviewUrl.value)
    screenshotPreviewUrl.value = ''
  }
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

// Cloudflare Turnstile 验证码初始化
onMounted(() => {
  if (typeof window !== 'undefined' && showCaptcha.value) {
    loadTurnstile()
  }
})

watch(() => formData.value.applicantRole, (role) => {
  if (role === '群主') removeScreenshot()
})

const loadTurnstile = () => {
  const script = document.createElement('script')
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
  script.async = true
  script.defer = true
  script.onload = () => {
    if (window.turnstile && turnstileWidget.value) {
      window.turnstile.render(turnstileWidget.value, {
        sitekey: '0x4AAAAAADpK3LYdSz1EOy44',
        callback: (token: string) => {
          captchaToken.value = token
        },
        theme: 'auto'
      })
    }
  }
  document.head.appendChild(script)
}

const handleSubmit = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!formData.value.agreeTerms) {
    errorMessage.value = '请先同意使用条款'
    return
  }

  // 验证截图上传
  if ((formData.value.applicantRole === '管理员' || formData.value.applicantRole === '普通成员') && !screenshotFile.value) {
    errorMessage.value = '管理员和普通成员需要上传同意截图证明'
    return
  }

  if (showCaptcha.value && !captchaToken.value) {
    errorMessage.value = '请完成人机验证'
    return
  }

  isSubmitting.value = true

  try {
    const screenshotUrl = screenshotFile.value
      ? await uploadScreenshot(screenshotFile.value)
      : null
    if (screenshotFile.value && !screenshotUrl) return

    const response = await fetch('/api/apply', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...formData.value,
        screenshotUrl: screenshotUrl || '',
        captchaToken: captchaToken.value
      })
    })

    const result = await response.json()

    if (response.ok) {
      const applicationId = result.id == null ? '' : `，申请编号为 #${result.id}`
      successMessage.value = `申请已提交${applicationId}。申请会进入 Bot 审核队列，JQ 会通过 Bot 查看并审核；通过或拒绝后，Bot 会调用邮件服务将结果发送到 QQ 邮箱（QQ号@qq.com）。通常 1-3 个工作日内完成审核，请确保邮箱可以正常收信。`
      // 重置表单
      formData.value = {
        qq: '',
        groupNumber: '',
        groupName: '',
        groupSize: '',
        groupAtmosphere: '',
        applicantRole: '',
        reason: '',
        agreeTerms: false
      }
      removeScreenshot()
      captchaToken.value = ''
      if (fileInput.value) {
        fileInput.value.value = ''
      }
      if (window.turnstile) {
        window.turnstile.reset()
      }
    } else {
      errorMessage.value = result.error || '提交失败，请稍后重试'
    }
  } catch (error) {
    errorMessage.value = '网络错误，请检查连接后重试'
    console.error('Submit error:', error)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.apply-form-wrapper {
  max-width: 600px;
  margin: 20px auto;
  position: relative;
  overflow: hidden;
  z-index: 10;
  background: #fff;
  padding: 32px;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.apply-form-wrapper::before {
  content: "";
  width: 96px;
  height: 96px;
  position: absolute;
  background: #ffe4f2;
  border-radius: 50%;
  z-index: -10;
  filter: blur(32px);
  top: -24px;
  left: -24px;
}

.apply-form-wrapper::after {
  content: "";
  width: 128px;
  height: 128px;
  position: absolute;
  background: #8fbaff;
  border-radius: 50%;
  z-index: -10;
  filter: blur(48px);
  top: 96px;
  right: -48px;
}

html.dark .apply-form-wrapper {
  background: #1f2937;
}

html.dark .apply-form-wrapper::before {
  background: #ffe0f0;
}

html.dark .apply-form-wrapper::after {
  background: #afd3ff;
}

.apply-form-header {
  margin-bottom: 24px;
}

.form-title {
  font-size: 28px;
  font-weight: 700;
  color: #0c4a6e;
  margin: 0;
}

html.dark .form-title {
  color: #e0f2fe;
}

.apply-form-body {
  width: 100%;
}

.apply-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #4b5563;
  margin-bottom: 4px;
}

html.dark label {
  color: #9ca3af;
}

.required {
  color: #ef4444;
}

input[type="text"],
select,
textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s;
  background: #fff;
  color: #111827;
}

html.dark input[type="text"],
html.dark select,
html.dark textarea {
  background: #374151;
  border-color: #4b5563;
  color: #f9fafb;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: #ffc0e3;
  box-shadow: 0 0 0 3px rgba(255, 192, 227, 0.2);
}

html.dark input:focus,
html.dark select:focus,
html.dark textarea:focus {
  border-color: #ffd4ea;
  box-shadow: 0 0 0 3px rgba(255, 212, 234, 0.3);
}

textarea {
  resize: vertical;
  font-family: inherit;
  line-height: 1.5;
}

.checkbox-group label {
  display: flex;
  align-items: center;
  font-weight: normal;
  flex-direction: row;
}

.checkbox-group input[type="checkbox"] {
  width: auto;
  margin-right: 8px;
  cursor: pointer;
}

.checkbox-group a {
  color: #ffa8d5;
  text-decoration: none;
  margin: 0 4px;
}

.checkbox-group a:hover {
  text-decoration: underline;
}

html.dark .checkbox-group a {
  color: #ffc0e3;
}

.notice-box {
  background: #fef2f2;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #fecaca;
}

html.dark .notice-box {
  background: rgba(254, 202, 202, 0.1);
  border-color: rgba(254, 202, 202, 0.2);
}

.notice-title {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 8px;
  color: #991b1b;
}

html.dark .notice-title {
  color: #fca5a5;
}

.notice-list {
  margin: 0;
  padding-left: 20px;
  list-style: disc;
}

.notice-list li {
  margin-bottom: 4px;
  line-height: 1.5;
  color: #7f1d1d;
  font-size: 13px;
}

html.dark .notice-list li {
  color: #fca5a5;
}

.notice-list li:last-child {
  margin-bottom: 0;
}

.submit-btn {
  background: linear-gradient(144deg, #ffc0e3, #ffd4ea 50%, #a8d5ff);
  color: #fff;
  padding: 12px 16px;
  font-weight: 700;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 16px;
  transition: opacity 0.2s, transform 160ms var(--ease-out);
  width: 100%;
}

.submit-btn:hover:not(:disabled) {
  opacity: 0.8;
}

.submit-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.message-box {
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.5;
}

.message-box.error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}

html.dark .message-box.error {
  background: rgba(254, 226, 226, 0.1);
  border-color: rgba(254, 202, 202, 0.3);
  color: #fca5a5;
}

.message-box.success {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
}

html.dark .message-box.success {
  background: rgba(220, 252, 231, 0.1);
  border-color: rgba(187, 247, 208, 0.3);
  color: #86efac;
}

.cf-turnstile {
  display: flex;
  justify-content: center;
}

.upload-area {
  margin-top: 4px;
}

.upload-label {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  background: #f9fafb;
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  color: #6b7280;
  font-size: 14px;
}

.upload-label-content {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.upload-ico {
  flex: none;
  width: 18px;
  height: 18px;
}

.upload-ico.spinning {
  animation: upload-spin 1s linear infinite;
}

@keyframes upload-spin {
  to {
    transform: rotate(360deg);
  }
}

.upload-label:hover:not(.disabled) {
  border-color: #ffc0e3;
  background: #fef2f8;
}

.upload-label.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

html.dark .upload-label {
  background: #374151;
  border-color: #4b5563;
  color: #9ca3af;
}

html.dark .upload-label:hover:not(.disabled) {
  border-color: #ffd4ea;
  background: rgba(255, 212, 234, 0.1);
}

.screenshot-preview {
  margin-top: 12px;
  position: relative;
}

.screenshot-preview img {
  max-width: 100%;
  max-height: 300px;
  border-radius: 8px;
  display: block;
  border: 1px solid #e5e7eb;
}

html.dark .screenshot-preview img {
  border-color: #4b5563;
}

.remove-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: rgba(239, 68, 68, 0.9);
  color: white;
  border: none;
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 12px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.remove-ico {
  width: 12px;
  height: 12px;
}

.remove-btn:hover {
  opacity: 0.8;
}

.help-text {
  margin: 8px 0 0;
  font-size: 12px;
  color: #6b7280;
  line-height: 1.5;
}

html.dark .help-text {
  color: #9ca3af;
}

/* 消息入场与离场动画 */
.msg-enter-active {
  transition: opacity 0.25s var(--ease-out, ease-out), transform 0.25s var(--ease-out, ease-out);
}

.msg-leave-active {
  transition: opacity 0.15s var(--ease-out, ease-out), transform 0.15s var(--ease-out, ease-out);
}

.msg-enter-from,
.msg-leave-to {
  opacity: 0;
  transform: translateY(6px) scale(0.96);
}

/* 截图预览入场与离场动画 */
.preview-enter-active {
  transition: opacity 0.2s var(--ease-out, ease-out), transform 0.2s var(--ease-out, ease-out);
}

.preview-leave-active {
  transition: opacity 0.15s var(--ease-out, ease-out), transform 0.15s var(--ease-out, ease-out);
}

.preview-enter-from,
.preview-leave-to {
  opacity: 0;
  transform: scale(0.96);
}

@media (prefers-reduced-motion: reduce) {
  .upload-ico.spinning {
    animation: none;
  }

  .msg-enter-active,
  .msg-leave-active,
  .preview-enter-active,
  .preview-leave-active {
    transition: none;
  }
}

@media (max-width: 768px) {
  .apply-form-wrapper {
    margin: 10px;
    padding: 24px;
  }

  .form-title {
    font-size: 24px;
  }

  .apply-form {
    gap: 14px;
  }

  input[type="text"],
  select,
  textarea {
    font-size: 16px;
  }

  .submit-btn {
    font-size: 15px;
  }
}
</style>
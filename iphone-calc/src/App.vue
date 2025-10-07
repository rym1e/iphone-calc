<script setup>
// 中文注释：使用组合式 API 保存计算器状态与行为
import { ref, computed } from 'vue'

// 中文注释：当前显示值（使用字符串便于处理小数点）
const current = ref('0')
// 中文注释：上一个操作数
const previous = ref(null)
// 中文注释：当前运算符：'+', '−', '×', '÷'
const operator = ref(null)
// 中文注释：是否覆盖输入（类似 iPhone 的输入行为）
const overwrite = ref(true)

// 中文注释：顶部小行提示（显示 “上一个数 + 运算符”）
const exprHint = computed(() => {
  if (!operator.value || previous.value == null) return ''
  return `${stripTrailingZero(previous.value)} ${operator.value}`
})

// 中文注释：输入数字
function inputDigit(d) {
  if (overwrite.value) {
    current.value = String(d)
    overwrite.value = false
  } else {
    if (current.value === '0') current.value = ''
    current.value += String(d)
  }
}

// 中文注释：输入小数点（防止重复小数点）
function inputDot() {
  if (overwrite.value) {
    current.value = '0.'
    overwrite.value = false
    return
  }
  if (!current.value.includes('.')) current.value += '.'
}

// 中文注释：全部清空（AC）
function clearAll() {
  current.value = '0'
  previous.value = null
  operator.value = null
  overwrite.value = true
}

// 中文注释：正负号切换（±）
function toggleSign() {
  if (current.value === '0') return
  current.value = current.value.startsWith('-') ? current.value.slice(1) : '-' + current.value
}

// 中文注释：百分号（按 iOS 行为，当前值 ÷ 100）
function percent() {
  const x = parseFloat(current.value || '0')
  current.value = String(x / 100)
  overwrite.value = true
}

// 中文注释：选择运算符（支持连续点运算符的替换与就地计算）
function chooseOp(op) {
  if (operator.value && !overwrite.value && previous.value != null) {
    compute() // 中文注释：已有运算与右操作数，先算出中间结果
  }
  operator.value = op
  previous.value = current.value
  overwrite.value = true
}

// 中文注释：计算等号
function compute() {
  if (operator.value == null || previous.value == null) return
  const a = parseFloat(previous.value)
  const b = parseFloat(current.value)
  let res = 0
  switch (operator.value) {
    case '+': res = a + b; break
    case '−': res = a - b; break
    case '×': res = a * b; break
    case '÷': res = b === 0 ? NaN : a / b; break
  }
  current.value = String(res)
  previous.value = null
  operator.value = null
  overwrite.value = true
}

// 中文注释：去掉 .0 的冗余显示
function stripTrailingZero(val) {
  if (!isFinite(Number(val))) return val
  const n = Number(val)
  return n.toString()
}
</script>

<template>
  <!-- 中文注释：计算器面板 -->
  <div class="calc" role="application" aria-label="计算器">
    <div class="safe-top"></div>

    <div class="display">
      <div class="expr">{{ exprHint }}</div>
      <div class="value">{{ current }}</div>
    </div>

    <div class="keys">
      <button class="btn func" @click="clearAll">AC</button>
      <button class="btn func" @click="toggleSign">±</button>
      <button class="btn func" @click="percent">%</button>
      <button class="btn op"   @click="chooseOp('÷')">÷</button>

      <button class="btn digit" @click="inputDigit(7)">7</button>
      <button class="btn digit" @click="inputDigit(8)">8</button>
      <button class="btn digit" @click="inputDigit(9)">9</button>
      <button class="btn op"    @click="chooseOp('×')">×</button>

      <button class="btn digit" @click="inputDigit(4)">4</button>
      <button class="btn digit" @click="inputDigit(5)">5</button>
      <button class="btn digit" @click="inputDigit(6)">6</button>
      <button class="btn op"    @click="chooseOp('−')">−</button>

      <button class="btn digit" @click="inputDigit(1)">1</button>
      <button class="btn digit" @click="inputDigit(2)">2</button>
      <button class="btn digit" @click="inputDigit(3)">3</button>
      <button class="btn op"    @click="chooseOp('+')">+</button>

      <button class="btn digit zero" @click="inputDigit(0)">0</button>
      <button class="btn digit" @click="inputDot">.</button>
      <button class="btn op"    @click="compute">=</button>
    </div>
  </div>
</template>

<style scoped>
/* ==================== 页面背景（用 public/bg.jpg） ==================== */
:root { --panel-bg: #1c1c1e; --btn-func: #a5a5a5; --btn-digit: #333333; --btn-ops: #ff9f0a; }
:global(html), :global(body) { height: 100%; }
:global(body) {
  margin: 0;
  background-image: url('/bg.jpg');  /* 中文注释：放在 public 下的资源可用绝对路径引用 */
  background-repeat: repeat;
  background-size: 600px auto;
  display: grid;
  place-items: center; /* 居中计算器 */
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Helvetica Neue', 'PingFang SC', 'Noto Sans CJK SC', 'Hiragino Sans GB', 'Microsoft Yahei', Arial, sans-serif;
}

/* ==================== 计算器面板容器 ==================== */
.calc {
  width: min(92vw, 360px);
  background: linear-gradient(180deg, rgba(0,0,0,.65), rgba(0,0,0,.85));
  border-radius: 24px;
  box-shadow: 0 10px 30px rgba(0,0,0,.4);
  backdrop-filter: blur(4px);
  overflow: hidden;
  border: 1px solid rgba(255,255,255,.08);
}

/* ==================== 显示区域 ==================== */
.display {
  min-height: 120px;
  color: #fff;
  display: grid;
  align-content: end;
  text-align: right;
  padding: 20px 16px 8px;
  box-sizing: border-box;
  word-wrap: break-word;
}
.display .expr { opacity: .6; font-size: 18px; line-height: 1.2; }
.display .value { font-size: 44px; line-height: 1.15; letter-spacing: .5px; }

/* ==================== 按钮区域（4列栅格） ==================== */
.keys {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  padding: 12px;
  background: var(--panel-bg);
}

/* 通用按钮样式 */
.btn {
  height: 58px;
  border-radius: 999px;
  border: none;
  font-size: 22px;
  color: #fff;
  cursor: pointer;
  transition: transform .03s ease, filter .2s ease;
  user-select: none;
}
.btn:active { transform: scale(.98); filter: brightness(.95); }

/* 功能键（AC, +/- , %） */
.btn.func { background: var(--btn-func); color: #000; }
/* 数字键 */
.btn.digit { background: var(--btn-digit); }
/* 运算符键 */
.btn.op { background: var(--btn-ops); }

/* 0 键跨两列 */
.btn.zero { grid-column: span 2; text-align: left; padding-left: 22px; }

/* 顶部安全区（可选） */
.safe-top { height: 10px; background: transparent; }

@media (min-height: 740px) {
  .display { min-height: 160px; padding-top: 36px; }
  .display .value { font-size: 54px; }
  .btn { height: 64px; font-size: 24px; }
}
</style>

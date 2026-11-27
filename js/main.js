import { HorrorAudioEngine } from './audio.js';
import { HorrorEffects } from './effects.js';

const audio = new HorrorAudioEngine();
const effects = new HorrorEffects();

const els = {
  navbar: document.getElementById('navbar'),
  logoText: document.getElementById('logoText'),
  navLink1: document.getElementById('navLink1'),
  navLink2: document.getElementById('navLink2'),
  navLink3: document.getElementById('navLink3'),
  navLink4: document.getElementById('navLink4'),
  navCta: document.getElementById('navCta'),
  soundToggleBtn: document.getElementById('soundToggleBtn'),
  heroAudioBtn: document.getElementById('heroAudioBtn'),
  depthMeter: document.getElementById('depthMeter'),
  depthText: document.getElementById('depthText'),
  scanlines: document.getElementById('scanlines'),
  vignette: document.getElementById('vignette'),
  redFlash: document.getElementById('redFlash'),
  sleeperCount: document.getElementById('sleeperCount'),
  deviceStatus: document.getElementById('deviceStatus'),
  guardState: document.getElementById('guardState'),
  terminalLog: document.getElementById('terminalLog'),
  fakeAlert: document.getElementById('fakeAlert'),
  fakeAlertMsg: document.getElementById('fakeAlertMsg'),
  fakeAlertX: document.getElementById('fakeAlertX'),
  fakeAlertBtn1: document.getElementById('fakeAlertBtn1'),
  fakeAlertBtn2: document.getElementById('fakeAlertBtn2'),
  finaleScream: document.getElementById('finaleScream'),
  finaleSub: document.getElementById('finaleSub'),
  escapeWrap: document.getElementById('escapeWrap'),
  escapeBtn: document.getElementById('escapeBtn'),
  heroBadge: document.getElementById('heroBadge'),
};

const startTime = Date.now();
let climaxTriggered = false;
let terminalStarted = false;
let alertDismissCount = 0;

function lerp(a, b, t) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

// 颜色分段插值：0.0纯白 → 0.35灰冷 → 0.60病态墨绿黑 → 1.0深渊血黑
function updateAtmosphere(p) {
  let bg, ink;
  if (p < 0.35) {
    const t = p / 0.35;
    bg = [lerp(255, 226, t), lerp(255, 232, t), lerp(255, 235, t)];
    ink = [lerp(15, 24, t), lerp(23, 28, t), lerp(42, 34, t)];
  } else if (p < 0.62) {
    const t = (p - 0.35) / 0.27;
    bg = [lerp(226, 11, t), lerp(232, 16, t), lerp(235, 14, t)];
    ink = [lerp(24, 226, t), lerp(28, 232, t), lerp(34, 230, t)];
  } else {
    const t = (p - 0.62) / 0.38;
    bg = [lerp(11, 3, t), lerp(16, 1, t), lerp(14, 2, t)];
    ink = [lerp(226, 254, t), lerp(232, 202, t), lerp(230, 202, t)];
  }

  const root = document.documentElement.style;
  root.setProperty('--p', p.toFixed(3));
  root.setProperty('--bg-r', Math.round(bg[0]));
  root.setProperty('--bg-g', Math.round(bg[1]));
  root.setProperty('--bg-b', Math.round(bg[2]));
  root.setProperty('--ink-r', Math.round(ink[0]));
  root.setProperty('--ink-g', Math.round(ink[1]));
  root.setProperty('--ink-b', Math.round(ink[2]));

  // 叠加层透明度
  els.scanlines.style.opacity = p > 0.35 ? Math.min(0.65, (p - 0.35) * 1.1).toFixed(3) : '0';
  els.vignette.style.opacity = p > 0.25 ? Math.min(0.95, (p - 0.25) * 1.3).toFixed(3) : '0';
  els.depthMeter.style.opacity = p > 0.32 ? '1' : '0';
  els.depthText.textContent = p > 0.88 ? 'DISTANCE: 0.3m (BEHIND YOU)' : `DEPTH -${(p * 66.6).toFixed(1)}m`;

  // 导航栏和网页标题异化
  if (p < 0.35) {
    els.navbar.className = 'navbar';
    els.logoText.textContent = 'LUMINA 晴光科技';
    els.navLink1.textContent = '核心技术';
    els.navLink2.textContent = '用户口碑';
    els.navLink3.textContent = '订阅方案';
    els.navLink4.textContent = '关于我们';
    els.navCta.textContent = '免费试用';
    document.title = 'LUMINA 晴光睡眠科技 — 每一晚，都睡得像婴儿一样安稳';
  } else if (p < 0.68) {
    els.navbar.className = 'navbar eerie';
    els.logoText.textContent = 'LUMINA // 观测中';
    els.navLink1.textContent = '呼吸记录';
    els.navLink2.textContent = '失踪名单';
    els.navLink3.textContent = '无法退订';
    els.navLink4.textContent = '别再往下';
    els.navCta.textContent = '已锁定';
    document.title = '你在往下看吗？';
  } else {
    els.navbar.className = 'navbar horror';
    els.logoText.textContent = '不要回头';
    els.navLink1.textContent = '它在门外';
    els.navLink2.textContent = '它在屋里';
    els.navLink3.textContent = '它在身后';
    els.navLink4.textContent = '太晚了';
    els.navCta.textContent = '逃不掉的';
    document.title = p > 0.9 ? '我看 见 你 了' : '不要回头 · LUMINA';
  }

  // 细微震动
  document.body.classList.toggle('shaking', p > 0.72 && p < 0.94);

  // 语义篡改：进入中段后文字悄然变质
  document.querySelectorAll('.mutable').forEach(el => {
    const rect = el.getBoundingClientRect();
    const shouldMutate = p > 0.24 || rect.top < window.innerHeight * 0.28;
    const target = shouldMutate ? el.dataset.weird : el.dataset.normal;
    if (el.textContent.trim() !== target) el.textContent = target;
  });

  // 启动实时监控日志
  if (p > 0.48 && !terminalStarted) {
    terminalStarted = true;
    startTerminalFeed();
  }

  // 触发终极高潮
  if (p > 0.93 && !climaxTriggered) {
    climaxTriggered = true;
    triggerClimax();
  }
}

function triggerClimax() {
  audio.triggerClimaxStinger();
  els.redFlash.classList.add('flash-on');
  document.body.classList.add('violent-shake');

  setTimeout(() => {
    els.redFlash.classList.remove('flash-on');
    els.finaleScream.classList.add('revealed');
    els.finaleSub.classList.add('revealed');
    els.escapeWrap.classList.add('revealed');
  }, 220);

  setTimeout(() => {
    document.body.classList.remove('violent-shake');
  }, 750);
}

// 伪造实时环境监测日志（读取真实时间与屏幕参数增强代入感）
function startTerminalFeed() {
  const nowStr = () => new Date().toLocaleTimeString('zh-CN', { hour12: false });
  const res = `${window.screen.width}x${window.screen.height}`;
  const lines = [
    { cls: '', text: `[${nowStr()}] CONNECTING TO CLIENT DISPLAY (${res})... OK` },
    { cls: '', text: `[${nowStr()}] 目标仍在主动向下滚动。心率估算上升 +14%。` },
    { cls: 'log-warn', text: `[${nowStr()}] WARN: 检测到环境麦克风存在微弱回声（并非来自用户本人）。` },
    { cls: 'log-warn', text: `[${nowStr()}] WARN: 摄像头权限虽未授予，但光线传感器检测到您背后有阴影移动。` },
    { cls: 'log-crit', text: `[${nowStr()}] CRITICAL: 房间门锁状态校验失败。距离目标：2.4m → 1.1m...` },
    { cls: 'log-crit', text: `[${nowStr()}] OVERRIDE: 停止向上滑动。请继续往下看它的眼睛。` },
  ];

  els.terminalLog.innerHTML = '';
  lines.forEach((line, idx) => {
    setTimeout(() => {
      const div = document.createElement('div');
      if (line.cls) div.className = line.cls;
      div.textContent = line.text;
      els.terminalLog.appendChild(div);
    }, idx * 850);
  });
}

// 顶部“正在熟睡人数”偶尔诡异闪烁
setInterval(() => {
  const base = 14892 - Math.floor((Date.now() - startTime) / 4000);
  if (Math.random() < 0.12) {
    els.sleeperCount.textContent = '1（就是你）';
    els.deviceStatus.textContent = '有人在看你';
    els.guardState.textContent = '已反锁';
    setTimeout(() => {
      els.sleeperCount.textContent = base.toLocaleString();
      els.deviceStatus.textContent = '深度睡眠 · 98%';
      els.guardState.textContent = '已开启';
    }, 320);
  } else {
    els.sleeperCount.textContent = base.toLocaleString();
  }
}, 2600);

// 声音开关
function toggleSound() {
  const on = audio.toggle();
  els.soundToggleBtn.textContent = on ? '🔊 声音已开' : '🔇 开启声音';
  if (els.heroAudioBtn) {
    els.heroAudioBtn.textContent = on ? '🔊 正在播放助眠声场...' : '🎧 试听助眠白噪音';
  }
}
els.soundToggleBtn.addEventListener('click', toggleSound);
els.heroAudioBtn.addEventListener('click', toggleSound);

// 陷阱按钮交互
document.querySelectorAll('.btn-trap').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.textContent = btn.dataset.trap;
    btn.style.background = '#7f1d1d';
    btn.style.borderColor = '#ef4444';
  });
});

// 伪造系统告警弹窗（点关闭反而更诡异）
function handleFakeAlertClick() {
  alertDismissCount++;
  const msgs = [
    '关闭失败。<strong>它离你更近了（0.8 米）。</strong>',
    '权限已被接管。刚才你点击鼠标的声音，<strong>它听见了。</strong>',
    '别再点了。继续往下滑，见它最后一面。',
  ];
  els.fakeAlertMsg.innerHTML = msgs[Math.min(alertDismissCount - 1, msgs.length - 1)];
  els.fakeAlert.style.transform = `translate(${(Math.random() - 0.5) * 18}px, ${(Math.random() - 0.5) * 10}px)`;
}
els.fakeAlertX.addEventListener('click', handleFakeAlertClick);
els.fakeAlertBtn1.addEventListener('click', handleFakeAlertClick);
els.fakeAlertBtn2.addEventListener('click', handleFakeAlertClick);

// 逃回顶部（回到看似阳光的首页，但留下一句细思极恐的彩蛋）
els.escapeBtn.addEventListener('click', () => {
  climaxTriggered = false;
  els.finaleScream.classList.remove('revealed');
  els.finaleSub.classList.remove('revealed');
  els.escapeWrap.classList.remove('revealed');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  els.heroBadge.textContent = '👁 欢迎回来。我们记得你的呼吸频率。';
});

// 主滚动监听
function onScroll() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
  updateAtmosphere(p);
  effects.setProgress(p);
  audio.update(p);
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

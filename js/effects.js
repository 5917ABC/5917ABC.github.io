// Canvas 视觉恐怖特效：胶片静电噪点、暗中追踪鼠标的多重眼球、终极黑影幻象

export class HorrorEffects {
  constructor() {
    this.noiseCanvas = document.getElementById('noiseCanvas');
    this.noiseCtx = this.noiseCanvas.getContext('2d');

    this.eyesCanvas = document.getElementById('eyesCanvas');
    this.eyesCtx = this.eyesCanvas.getContext('2d');

    this.appCanvas = document.getElementById('apparitionCanvas');
    this.appCtx = this.appCanvas.getContext('2d');

    this.mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    this.progress = 0;
    this.eyes = [];
    this.time = 0;

    this._resize();
    window.addEventListener('resize', () => this._resize());
    window.addEventListener('mousemove', e => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    this._loop();
  }

  _resize() {
    // 低分辨率噪点画布以保持 60fps 流畅
    this.noiseCanvas.width = 240;
    this.noiseCanvas.height = 160;

    const eyesRect = this.eyesCanvas.parentElement.getBoundingClientRect();
    this.eyesCanvas.width = Math.max(300, eyesRect.width);
    this.eyesCanvas.height = Math.max(400, eyesRect.height);

    const appRect = this.appCanvas.parentElement.getBoundingClientRect();
    this.appCanvas.width = Math.max(300, appRect.width);
    this.appCanvas.height = Math.max(400, appRect.height);

    // 生成 Act 3 背景中潜伏的多对眼睛
    this.eyes = [
      { x: 0.14, y: 0.22, r: 22, blinkOffset: 0.2 },
      { x: 0.86, y: 0.26, r: 26, blinkOffset: 1.9 },
      { x: 0.09, y: 0.68, r: 19, blinkOffset: 3.1 },
      { x: 0.91, y: 0.72, r: 24, blinkOffset: 4.5 },
      { x: 0.50, y: 0.11, r: 30, blinkOffset: 2.4 },
    ];
  }

  setProgress(p) {
    this.progress = p;
    const noiseOpacity = p > 0.35 ? Math.min(0.36, (p - 0.35) * 0.58) : 0;
    this.noiseCanvas.style.opacity = noiseOpacity.toFixed(3);
  }

  _drawNoise() {
    if (this.progress < 0.35) return;
    const ctx = this.noiseCtx;
    const w = this.noiseCanvas.width;
    const h = this.noiseCanvas.height;
    const img = ctx.createImageData(w, h);
    const data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      const v = Math.random() * 255;
      data[i] = v;
      data[i + 1] = v * (this.progress > 0.75 ? 0.65 : 1);
      data[i + 2] = v * (this.progress > 0.75 ? 0.65 : 1);
      data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  _drawEyes() {
    const ctx = this.eyesCtx;
    const w = this.eyesCanvas.width;
    const h = this.eyesCanvas.height;
    ctx.clearRect(0, 0, w, h);

    if (this.progress < 0.4) return;
    const rect = this.eyesCanvas.getBoundingClientRect();
    const alpha = Math.min(0.85, (this.progress - 0.4) * 2.2);

    this.eyes.forEach(eye => {
      const cx = eye.x * w;
      const cy = eye.y * h;
      const blinkCycle = (this.time * 0.7 + eye.blinkOffset) % 6;
      const openFactor = blinkCycle < 0.18 ? Math.abs(blinkCycle - 0.09) / 0.09 : 1;

      const dx = this.mouse.x - (rect.left + cx);
      const dy = this.mouse.y - (rect.top + cy);
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(eye.r * 0.32, Math.hypot(dx, dy) * 0.03);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);

      // 眼眶轮廓
      ctx.beginPath();
      ctx.moveTo(-eye.r * 1.4, 0);
      ctx.quadraticCurveTo(0, -eye.r * 1.15 * openFactor, eye.r * 1.4, 0);
      ctx.quadraticCurveTo(0, eye.r * 1.15 * openFactor, -eye.r * 1.4, 0);
      ctx.closePath();
      ctx.fillStyle = '#e5d8d8';
      ctx.fill();
      ctx.clip();

      // 血丝
      ctx.strokeStyle = 'rgba(185, 28, 28, 0.55)';
      ctx.lineWidth = 1;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-eye.r * 1.35, i * 3);
        ctx.lineTo(-eye.r * 0.4, i * 1.5);
        ctx.moveTo(eye.r * 1.35, i * 3);
        ctx.lineTo(eye.r * 0.4, i * 1.5);
        ctx.stroke();
      }

      // 追踪鼠标的虹膜与针孔瞳孔
      const px = Math.cos(angle) * dist;
      const py = Math.sin(angle) * dist * openFactor;
      ctx.beginPath();
      ctx.arc(px, py, eye.r * 0.48, 0, Math.PI * 2);
      ctx.fillStyle = '#7f1d1d';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, eye.r * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = '#050000';
      ctx.fill();

      ctx.restore();
    });
  }

  // Act 5：深渊中缓缓逼近的黑影轮廓与直勾勾盯着的巨型眼睛
  _drawApparition() {
    const ctx = this.appCtx;
    const w = this.appCanvas.width;
    const h = this.appCanvas.height;
    ctx.clearRect(0, 0, w, h);

    if (this.progress < 0.78) return;
    const intensity = Math.min(1, (this.progress - 0.78) / 0.2);

    // 频闪暗红应急灯光
    const flicker = Math.sin(this.time * 19) * Math.sin(this.time * 7.3) > 0.72 ? 0.32 : 0.08;
    const grad = ctx.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.42, Math.max(w, h) * 0.55);
    grad.addColorStop(0, `rgba(153, 27, 27, ${(flicker + 0.16) * intensity})`);
    grad.addColorStop(0.55, `rgba(28, 3, 5, ${0.75 * intensity})`);
    grad.addColorStop(1, 'rgba(2, 0, 1, 1)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 随呼吸起伏并逼近的扭曲人形黑影
    const scale = 0.85 + intensity * 0.28 + Math.sin(this.time * 1.6) * 0.025;
    const jitterX = (Math.random() - 0.5) * 4 * intensity;
    const jitterY = (Math.random() - 0.5) * 3 * intensity;

    ctx.save();
    ctx.translate(w / 2 + jitterX, h * 0.44 + jitterY);
    ctx.scale(scale, scale);

    // 畸形高耸肩膀与头颅剪影
    ctx.fillStyle = '#020001';
    ctx.shadowColor = 'rgba(220, 38, 38, 0.38)';
    ctx.shadowBlur = 45;
    ctx.beginPath();
    ctx.ellipse(0, -45, 78, 106, 0, 0, Math.PI * 2); // 狭长诡异的头颅
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-240, 320);
    ctx.quadraticCurveTo(-170, 75, -52, 42);
    ctx.lineTo(52, 42);
    ctx.quadraticCurveTo(170, 75, 240, 320);
    ctx.closePath();
    ctx.fill();

    // 黑暗中发光的惨白针孔双目（死死盯着屏幕正中的用户，轻微跟随鼠标）
    const rect = this.appCanvas.getBoundingClientRect();
    const lookX = Math.max(-7, Math.min(7, (this.mouse.x - (rect.left + w / 2)) * 0.015));
    const lookY = Math.max(-5, Math.min(5, (this.mouse.y - (rect.top + h * 0.42)) * 0.015));

    [-30, 30].forEach(ex => {
      ctx.save();
      ctx.translate(ex, -52);
      ctx.shadowColor = 'rgba(239, 68, 68, 0.9)';
      ctx.shadowBlur = 18;
      // 惨白眼白
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 9, ex < 0 ? 0.08 : -0.08, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245, 232, 232, ${0.9 * intensity})`;
      ctx.fill();
      // 极小针孔瞳孔（恐怖谷效应最强）
      ctx.beginPath();
      ctx.arc(lookX, lookY, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#000';
      ctx.fill();
      ctx.restore();
    });

    // 若隐若现的裂口微笑（仅在频闪瞬间清晰可见）
    if (intensity > 0.65) {
      ctx.beginPath();
      ctx.moveTo(-42, 4);
      ctx.quadraticCurveTo(0, 34 + Math.sin(this.time * 4) * 3, 42, 4);
      ctx.strokeStyle = `rgba(185, 28, 28, ${(0.25 + flicker * 1.4) * intensity})`;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    ctx.restore();
  }

  _loop() {
    this.time += 0.016;
    this._drawNoise();
    this._drawEyes();
    this._drawApparition();
    requestAnimationFrame(() => this._loop());
  }
}

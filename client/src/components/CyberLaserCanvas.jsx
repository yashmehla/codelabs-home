import React, { useEffect, useRef } from 'react';

export default function CyberLaserCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let beams = [];
    const count = Math.min(28, Math.max(16, Math.floor(width / 65)));

    class LaserBeam {
      constructor() {
        this.reset(true);
      }

      reset(init = false) {
        this.dir = Math.random() < 0.5 ? 'h' : 'v';
        this.lane = this.dir === 'h'
          ? Math.floor(Math.random() * (height / 40)) * 40 + 20
          : Math.floor(Math.random() * (width / 40)) * 40 + 20;

        this.length = Math.random() * 260 + 140;
        this.speed = (Math.random() * 7 + 4) * (Math.random() < 0.5 ? 1 : -1);
        this.thickness = Math.random() < 0.25 ? 2.5 : 1.2;
        this.colorType = Math.random() < 0.75 ? 'red' : 'yellow';

        if (this.dir === 'h') {
          this.pos = init ? Math.random() * width : (this.speed > 0 ? -this.length : width + this.length);
        } else {
          this.pos = init ? Math.random() * height : (this.speed > 0 ? -this.length : height + this.length);
        }
      }

      update() {
        this.pos += this.speed;
        if (this.dir === 'h') {
          if (this.speed > 0 && this.pos > width + this.length) this.reset();
          else if (this.speed < 0 && this.pos < -this.length) this.reset();
        } else {
          if (this.speed > 0 && this.pos > height + this.length) this.reset();
          else if (this.speed < 0 && this.pos < -this.length) this.reset();
        }
      }

      draw() {
        ctx.save();
        let grad;
        const colorCore = this.colorType === 'red' ? '#ff2026' : '#ffea00';
        const colorGlow = this.colorType === 'red' ? 'rgba(255, 32, 38, 0.4)' : 'rgba(255, 234, 0, 0.4)';

        if (this.dir === 'h') {
          const x1 = this.pos;
          const x2 = this.pos - (this.speed > 0 ? this.length : -this.length);
          grad = ctx.createLinearGradient(x2, this.lane, x1, this.lane);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.7, colorGlow);
          grad.addColorStop(1, colorCore);

          ctx.strokeStyle = grad;
          ctx.lineWidth = this.thickness;
          ctx.beginPath();
          ctx.moveTo(x2, this.lane);
          ctx.lineTo(x1, this.lane);
          ctx.stroke();

          // Laser head
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x1 - 1.5, this.lane - 1.5, 3, 3);
        } else {
          const y1 = this.pos;
          const y2 = this.pos - (this.speed > 0 ? this.length : -this.length);
          grad = ctx.createLinearGradient(this.lane, y2, this.lane, y1);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.7, colorGlow);
          grad.addColorStop(1, colorCore);

          ctx.strokeStyle = grad;
          ctx.lineWidth = this.thickness;
          ctx.beginPath();
          ctx.moveTo(this.lane, y2);
          ctx.lineTo(this.lane, y1);
          ctx.stroke();

          // Laser head
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(this.lane - 1.5, y1 - 1.5, 3, 3);
        }
        ctx.restore();
      }
    }

    for (let i = 0; i < count; i++) {
      beams.push(new LaserBeam());
    }

    const render = () => {
      // Dark trail fill
      ctx.fillStyle = 'rgba(6, 8, 13, 0.35)';
      ctx.fillRect(0, 0, width, height);

      // Faint grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      ctx.beginPath();
      for (let x = 0; x < width; x += gridSize) {
        ctx.moveTo(x, 0); ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.moveTo(0, y); ctx.lineTo(width, y);
      }
      ctx.stroke();

      beams.forEach(b => {
        b.update();
        b.draw();
      });

      animId = requestAnimationFrame(render);
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} id="hypnotic-canvas" />;
}

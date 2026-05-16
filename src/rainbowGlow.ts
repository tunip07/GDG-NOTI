// Rainbow glow effect manager
// Adds/removes the rainbow border glow around the viewport

let glowTimeout: ReturnType<typeof setTimeout> | null = null;

export function triggerRainbowGlow(durationMs: number = 4000) {
  const root = document.getElementById('root');
  if (!root) return;

  // Remove previous timeout
  if (glowTimeout) {
    clearTimeout(glowTimeout);
  }

  // Add glow class
  root.classList.add('rainbow-glow-active');

  // Add the overlay border element if it doesn't exist
  let overlay = document.getElementById('notiflow-rainbow-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'notiflow-rainbow-overlay';
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 99999;
      border-radius: 0;
      overflow: hidden;
    `;
    document.body.appendChild(overlay);
  }

  // Create animated border
  overlay.innerHTML = `
    <div style="
      position: absolute;
      inset: 0;
      border: 3px solid transparent;
      background: linear-gradient(var(--bg-primary), var(--bg-primary)) padding-box,
                  linear-gradient(var(--rainbow-angle, 0deg), #ff0000, #ff8800, #ffff00, #00ff00, #0088ff, #8800ff, #ff00ff, #ff0000) border-box;
      animation: rainbow-rotate 1.5s linear infinite;
      pointer-events: none;
    "></div>
    <div style="
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, 
        rgba(255,0,0,0.03), rgba(255,136,0,0.03), rgba(255,255,0,0.03), 
        rgba(0,255,0,0.03), rgba(0,136,255,0.03), rgba(136,0,255,0.03), 
        rgba(255,0,255,0.03), rgba(255,0,0,0.03)
      );
      background-size: 300% 100%;
      animation: rainbow-border-line 1.5s linear infinite;
      pointer-events: none;
    "></div>
  `;

  overlay.style.opacity = '1';
  overlay.style.transition = 'opacity 0.3s ease';

  // Add dynamic angle animation via JS
  let angle = 0;
  const animateAngle = () => {
    angle = (angle + 3) % 360;
    const borderEl = overlay?.querySelector('div') as HTMLElement;
    if (borderEl) {
      borderEl.style.background = `
        linear-gradient(var(--bg-primary), var(--bg-primary)) padding-box,
        linear-gradient(${angle}deg, #ff0000, #ff8800, #ffff00, #00ff00, #0088ff, #8800ff, #ff00ff, #ff0000) border-box
      `;
    }
    if (overlay?.style.opacity !== '0') {
      requestAnimationFrame(animateAngle);
    }
  };
  requestAnimationFrame(animateAngle);

  // Auto-remove after duration
  glowTimeout = setTimeout(() => {
    root.classList.remove('rainbow-glow-active');
    if (overlay) {
      overlay.style.opacity = '0';
      setTimeout(() => {
        overlay?.remove();
      }, 300);
    }
  }, durationMs);
}

export function stopRainbowGlow() {
  const root = document.getElementById('root');
  root?.classList.remove('rainbow-glow-active');
  
  const overlay = document.getElementById('notiflow-rainbow-overlay');
  if (overlay) {
    overlay.style.opacity = '0';
    setTimeout(() => overlay.remove(), 300);
  }

  if (glowTimeout) {
    clearTimeout(glowTimeout);
    glowTimeout = null;
  }
}

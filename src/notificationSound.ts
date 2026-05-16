// NotiFlow notification sound generator using Web Audio API
// Produces a pleasant, modern chime sound

export function playNotificationSound(priority: 'URGENT' | 'NORMAL' | 'LATER' | 'SPAM' = 'NORMAL') {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    if (priority === 'URGENT') {
      playUrgentSound(ctx);
    } else {
      playChimeSound(ctx);
    }
  } catch (e) {
    console.warn('[NotiFlow] Audio not available:', e);
  }
}

function playChimeSound(ctx: AudioContext) {
  const now = ctx.currentTime;
  
  // Pleasant two-tone chime
  const frequencies = [830, 1100];
  
  frequencies.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, now);
    
    gain.gain.setValueAtTime(0, now + i * 0.15);
    gain.gain.linearRampToValueAtTime(0.3, now + i * 0.15 + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.6);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now + i * 0.15);
    osc.stop(now + i * 0.15 + 0.6);
  });
}

function playUrgentSound(ctx: AudioContext) {
  const now = ctx.currentTime;
  
  // Urgent: 3-tone ascending alert
  const frequencies = [660, 880, 1100];
  
  frequencies.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    
    gain.gain.setValueAtTime(0, now + i * 0.12);
    gain.gain.linearRampToValueAtTime(0.4, now + i * 0.12 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.35);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now + i * 0.12);
    osc.stop(now + i * 0.12 + 0.35);
  });
  
  // Add a second pass for urgency
  setTimeout(() => {
    const now2 = ctx.currentTime;
    frequencies.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now2);
      
      gain.gain.setValueAtTime(0, now2 + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.3, now2 + i * 0.12 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now2 + i * 0.12 + 0.35);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now2 + i * 0.12);
      osc.stop(now2 + i * 0.12 + 0.35);
    });
  }, 500);
}

import React, { useRef, useEffect, useCallback } from 'react';
import { AttractorParams, Quality, Theme, AttractorType } from '../types';

interface AttractorCanvasProps {
  type: AttractorType;
  params: AttractorParams;
  setParams: (p: AttractorParams) => void;
  drift: boolean;
  audioReactive: boolean;
  onAudioError: () => void;
  screenshotSignal: number;
  quality: Quality;
  theme: Theme;
}

const AttractorCanvas: React.FC<AttractorCanvasProps> = ({ 
  type,
  params, 
  setParams, 
  drift,
  audioReactive,
  onAudioError,
  screenshotSignal,
  quality,
  theme
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>();
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioDataRef = useRef<Uint8Array | null>(null);
  
  const config = {
    low: { iterations: 2000, trail: 0.15 },
    medium: { iterations: 10000, trail: 0.10 },
    high: { iterations: 40000, trail: 0.05 }
  };

  const state = useRef({
    currentParams: { ...params },
    targetParams: { ...params },
    baseParams: { ...params },
    colorHue: 0,
    points: [{ x: 0.1, y: 0.1, z: 0.1 }],
    isDragging: false,
    lastMouse: { x: 0, y: 0 },
    width: 0,
    height: 0,
    volume: 0
  });

  useEffect(() => {
    if (!state.current.isDragging) {
      state.current.targetParams = { ...params };
      state.current.baseParams = { ...params };
    }
  }, [params]);

  useEffect(() => {
    state.current.points = [{ x: 0.1, y: 0.1, z: 0.1 }];
  }, [type]);

  useEffect(() => {
    if (audioReactive) {
      const initAudio = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
          const audioCtx = new AudioCtx();
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 512;
          analyser.smoothingTimeConstant = 0.6; // Slightly more responsive
          const source = audioCtx.createMediaStreamSource(stream);
          source.connect(analyser);
          audioContextRef.current = audioCtx;
          analyserRef.current = analyser;
          sourceRef.current = source;
          audioDataRef.current = new Uint8Array(analyser.frequencyBinCount);
        } catch (err) {
          console.error("Audio initialization failed:", err);
          onAudioError();
        }
      };
      initAudio();
    } else {
      if (sourceRef.current) sourceRef.current.disconnect();
      if (audioContextRef.current) audioContextRef.current.close();
      audioContextRef.current = null;
      analyserRef.current = null;
      sourceRef.current = null;
      state.current.targetParams = { ...state.current.baseParams };
      state.current.volume = 0;
    }
    return () => {
       if (sourceRef.current) sourceRef.current.disconnect();
       if (audioContextRef.current) audioContextRef.current.close();
    };
  }, [audioReactive, onAudioError]);

  useEffect(() => {
    if (screenshotSignal === 0 || !canvasRef.current) return;
    try {
      const link = document.createElement('a');
      link.download = `chaos-flow-${Date.now()}.png`;
      link.href = canvasRef.current.toDataURL('image/png');
      link.click();
    } catch (e) { console.error(e); }
  }, [screenshotSignal]);

  const lerp = (start: number, end: number, amt: number) => {
    return (1 - amt) * start + amt * end;
  };

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: false });
    if (!canvas || !ctx) return;

    const s = state.current;
    
    if (audioReactive && analyserRef.current && audioDataRef.current) {
      analyserRef.current.getByteFrequencyData(audioDataRef.current);
      const bufferLength = audioDataRef.current.length;
      
      let bass = 0, lowMid = 0, highMid = 0, treble = 0, total = 0;
      const b1 = Math.floor(bufferLength * 0.08); 
      const b2 = Math.floor(bufferLength * 0.25); 
      const b3 = Math.floor(bufferLength * 0.50); 

      for(let i = 0; i < bufferLength; i++) {
        const val = audioDataRef.current[i] / 255.0;
        total += val;
        if (i < b1) bass += val;
        else if (i < b2) lowMid += val;
        else if (i < b3) highMid += val;
        else treble += val;
      }
      
      bass /= b1;
      lowMid /= (b2 - b1);
      highMid /= (b3 - b2);
      treble /= (bufferLength - b3);
      s.volume = total / bufferLength;

      const sensitivity = 2.0;
      s.targetParams.a = s.baseParams.a + (bass * sensitivity) - (sensitivity * 0.3);
      s.targetParams.b = s.baseParams.b + (lowMid * sensitivity) - (sensitivity * 0.3);
      s.targetParams.c = s.baseParams.c + (highMid * sensitivity) - (sensitivity * 0.3);
      s.targetParams.d = s.baseParams.d + (treble * sensitivity * 1.5);
      
      // Reactive color rotation speed
      s.colorHue = (s.colorHue + (0.2 + bass * 3)) % 360;
    } 
    else if (drift && !s.isDragging) {
      const time = Date.now() * 0.0002;
      s.targetParams.a = Math.sin(time) * 2.5;
      s.targetParams.b = Math.cos(time * 0.7) * 2.5;
      s.colorHue = (s.colorHue + 0.2) % 360;
    } else {
      s.colorHue = (s.colorHue + 0.2) % 360;
    }

    const ease = audioReactive ? 0.25 : 0.05;
    s.currentParams.a = lerp(s.currentParams.a, s.targetParams.a, ease);
    s.currentParams.b = lerp(s.currentParams.b, s.targetParams.b, ease);
    s.currentParams.c = lerp(s.currentParams.c, s.targetParams.c, ease);
    s.currentParams.d = lerp(s.currentParams.d, s.targetParams.d, ease);

    // Dynamic Trail Transparency
    const baseTrail = config[quality].trail;
    const trailAdj = audioReactive ? Math.max(0, s.volume * 0.1) : 0;
    
    ctx.globalCompositeOperation = 'source-over';
    if (theme === 'dark') {
      ctx.fillStyle = `rgba(0, 0, 0, ${baseTrail - trailAdj})`;
    } else {
      ctx.fillStyle = `rgba(255, 255, 255, ${baseTrail + 0.05 + trailAdj})`; 
    }
    ctx.fillRect(0, 0, s.width, s.height);

    if (theme === 'dark') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `hsla(${s.colorHue}, 70%, 60%, 0.8)`;
    } else {
      ctx.globalCompositeOperation = 'multiply'; 
      ctx.fillStyle = `hsla(${s.colorHue}, 80%, 40%, 0.5)`;
    }

    const { a, b, c, d } = s.currentParams;
    
    let baseScale = Math.min(s.width, s.height);
    const pulse = audioReactive ? (1 + s.volume * 0.2) : 1;
    
    let renderScale = (baseScale / 5) * pulse;
    if (type === 'lorenz') renderScale = (baseScale / 120) * pulse;
    if (type === 'rossler') renderScale = (baseScale / 60) * pulse;

    const centerX = s.width / 2;
    const centerY = s.height / 2;

    let { x, y, z } = s.points[0];
    const iterCount = config[quality].iterations;
    ctx.beginPath();
    
    for (let i = 0; i < iterCount; i++) {
      let xn = x, yn = y, zn = z;
      
      if (type === 'clifford') {
        xn = Math.sin(a * y) + c * Math.cos(a * x);
        yn = Math.sin(b * x) + d * Math.cos(b * y);
      } else if (type === 'dejong') {
        xn = Math.sin(a * y) - Math.cos(b * x);
        yn = Math.sin(c * x) - Math.cos(d * y);
      } else if (type === 'svensson') {
        xn = d * Math.sin(a * x) - Math.sin(b * y);
        yn = c * Math.cos(a * x) + Math.cos(b * y);
      } else if (type === 'lorenz') {
        // Parameter D affects time-step jitter in audio mode
        const dt = (0.005) + (audioReactive ? d * 0.001 : 0);
        const sigma = 10 + a * 5;
        const rho = 28 + b * 10;
        const beta = 8/3 + c;
        const dx = sigma * (y - x);
        const dy = x * (rho - z) - y;
        const dz = x * y - beta * z;
        xn = x + dx * dt;
        yn = y + dy * dt;
        zn = z + dz * dt;
      } else if (type === 'rossler') {
        const dt = (0.05) + (audioReactive ? d * 0.01 : 0);
        const ra = 0.2 + a * 0.1;
        const rb = 0.2 + b * 0.1;
        const rc = 5.7 + c * 2;
        const dx = -y - z;
        const dy = x + ra * y;
        const dz = rb + z * (x - rc);
        xn = x + dx * dt;
        yn = y + dy * dt;
        zn = z + dz * dt;
      }
      
      x = xn; y = yn; z = zn;

      let screenX, screenY;
      if (type === 'lorenz' || type === 'rossler') {
        screenX = centerX + x * renderScale;
        screenY = centerY + (z - 25) * renderScale; 
      } else {
        screenX = centerX + x * renderScale;
        screenY = centerY + y * renderScale;
      }
      
      ctx.rect(screenX, screenY, 1, 1);
    }
    ctx.fill();
    s.points[0] = { x, y, z };

    rafRef.current = requestAnimationFrame(render);
  }, [drift, quality, theme, audioReactive, type]);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        const dpr = window.devicePixelRatio || 1;
        canvasRef.current.width = clientWidth * dpr;
        canvasRef.current.height = clientHeight * dpr;
        state.current.width = canvasRef.current.width;
        state.current.height = canvasRef.current.height;
        canvasRef.current.style.width = `${clientWidth}px`;
        canvasRef.current.style.height = `${clientHeight}px`;
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
            ctx.scale(1, 1);
            ctx.fillStyle = theme === 'dark' ? '#000' : '#fff';
            ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [theme]); 

  useEffect(() => {
    rafRef.current = requestAnimationFrame(render);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [render]);

  const handleStart = (clientX: number, clientY: number) => {
    if (audioReactive) return;
    state.current.isDragging = true;
    state.current.lastMouse = { x: clientX, y: clientY };
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!state.current.isDragging) return;
    const deltaX = (clientX - state.current.lastMouse.x) / state.current.width;
    const deltaY = (clientY - state.current.lastMouse.y) / state.current.height;
    const speed = 4.0; 
    const newParams = { ...state.current.targetParams };
    newParams.a += deltaX * speed;
    newParams.b += deltaY * speed;
    state.current.targetParams = newParams;
    state.current.baseParams = newParams;
    state.current.lastMouse = { x: clientX, y: clientY };
    setParams(newParams);
  };

  const handleEnd = () => {
    state.current.isDragging = false;
  };

  return (
    <div 
      ref={containerRef} 
      className={`absolute inset-0 touch-none ${audioReactive ? 'cursor-default' : 'cursor-crosshair active:cursor-grabbing'}`}
      onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
      onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchStart={(e) => {
        const t = e.touches[0];
        handleStart(t.clientX, t.clientY);
      }}
      onTouchMove={(e) => {
        const t = e.touches[0];
        handleMove(t.clientX, t.clientY);
      }}
      onTouchEnd={handleEnd}
    >
      <canvas ref={canvasRef} className="block" />
      
      {!state.current.isDragging && !drift && !audioReactive && (
        <div className={`absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 animate-[pulse_4s_ease-in-out_infinite] ${theme === 'light' ? 'mix-blend-multiply' : 'mix-blend-screen'}`}>
          <div className={`w-64 h-64 rounded-full border bg-opacity-5 blur-2xl ${theme === 'dark' ? 'border-white/10 bg-white' : 'border-black/10 bg-black'}`}></div>
        </div>
      )}
    </div>
  );
};

export default AttractorCanvas;
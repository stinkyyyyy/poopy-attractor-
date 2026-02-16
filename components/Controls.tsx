import React, { useState } from 'react';
import { 
  Settings2, Play, Pause, Camera, Shuffle, 
  ChevronDown, ChevronUp, Sun, Moon,
  Zap, Sliders, Mic, MicOff, Binary, Dices
} from 'lucide-react';
import { AttractorParams, Preset, Quality, Theme, AttractorType } from '../types';
import { PRESETS } from '../utils/presets';

interface ControlsProps {
  type: AttractorType;
  setType: (t: AttractorType) => void;
  params: AttractorParams;
  setParams: (p: AttractorParams) => void;
  drift: boolean;
  setDrift: (b: boolean) => void;
  audioReactive: boolean;
  setAudioReactive: (b: boolean) => void;
  onScreenshot: () => void;
  onRandomize: () => void;
  quality: Quality;
  setQuality: (q: Quality) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
}

const Controls: React.FC<ControlsProps> = ({ 
  type, setType, params, setParams, drift, setDrift,
  audioReactive, setAudioReactive,
  onScreenshot, onRandomize,
  quality, setQuality, theme, setTheme
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeTab, setActiveTab] = useState<'tune' | 'settings'>('tune');

  const handleParamChange = (key: keyof AttractorParams, value: number) => {
    setParams({ ...params, [key]: value });
  };

  const loadPreset = (preset: Preset) => {
    setType(preset.type);
    setParams(preset.params);
  };

  const panelBg = theme === 'dark' ? 'bg-black/60 border-white/10 text-white' : 'bg-white/80 border-black/5 text-slate-800';
  const itemBg = theme === 'dark' ? 'bg-white/5 hover:bg-white/10' : 'bg-black/5 hover:bg-black/10';
  const accentText = theme === 'dark' ? 'text-purple-400' : 'text-purple-600';
  const subText = theme === 'dark' ? 'text-white/50' : 'text-black/50';

  const attractorTypes: { id: AttractorType; label: string }[] = [
    { id: 'clifford', label: 'Clifford' },
    { id: 'dejong', label: 'De Jong' },
    { id: 'svensson', label: 'Svensson' },
    { id: 'lorenz', label: 'Lorenz' },
    { id: 'rossler', label: 'Rössler' }
  ];

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md z-50 flex flex-col gap-2 transition-all duration-300">
      
      <div className="flex justify-end">
        <button 
          onClick={() => setIsMinimized(!isMinimized)}
          className={`p-2 rounded-full backdrop-blur-xl shadow-lg border transition-all ${panelBg} ${isMinimized ? 'opacity-100' : 'opacity-80'}`}
        >
          {isMinimized ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>

      {!isMinimized && (
        <div className={`backdrop-blur-xl border rounded-3xl shadow-2xl overflow-hidden transition-all duration-300 ${panelBg}`}>
          
          <div className="flex border-b border-white/10">
            <button 
              onClick={() => setActiveTab('tune')}
              className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${activeTab === 'tune' ? accentText : subText}`}
            >
              <Sliders size={16} /> Tuning
            </button>
            <button 
              onClick={() => setActiveTab('settings')}
              className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${activeTab === 'settings' ? accentText : subText}`}
            >
              <Settings2 size={16} /> Config
            </button>
          </div>

          <div className="p-5 space-y-6 max-h-[60vh] overflow-y-auto scrollbar-hide">
            
            {activeTab === 'tune' && (
              <>
                {/* Type Selector */}
                <div className="space-y-3">
                   <div className={`grid grid-cols-5 p-1 rounded-xl ${theme === 'dark' ? 'bg-white/5' : 'bg-black/5'}`}>
                      {attractorTypes.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setType(t.id)}
                          className={`flex-1 py-2 text-[9px] uppercase tracking-wider font-bold rounded-lg transition-all ${type === t.id ? 'bg-purple-500 text-white shadow-md' : subText}`}
                        >
                          {t.label}
                        </button>
                      ))}
                   </div>
                </div>

                {/* Sliders */}
                <div className="space-y-5">
                  {['a', 'b', 'c', 'd'].map((key) => (
                    <div key={key} className="space-y-2">
                      <div className="flex justify-between text-xs font-mono font-medium">
                        <span className={`${accentText} uppercase`}>{key}</span>
                        <span className={subText}>{params[key as keyof AttractorParams].toFixed(3)}</span>
                      </div>
                      <input
                        type="range"
                        min="-3.0"
                        max="3.0"
                        step="0.01"
                        value={params[key as keyof AttractorParams]}
                        onChange={(e) => handleParamChange(key as keyof AttractorParams, parseFloat(e.target.value))}
                        disabled={audioReactive}
                        className={`w-full h-1 rounded-lg appearance-none cursor-pointer ${theme === 'dark' ? 'bg-white/20' : 'bg-black/10'} accent-purple-500 disabled:opacity-50`}
                      />
                    </div>
                  ))}
                  {audioReactive && (
                     <p className="text-[10px] text-center text-purple-400 font-medium animate-pulse">
                        Parameters controlled by audio
                     </p>
                  )}
                </div>

                {/* Presets */}
                <div className="space-y-2">
                  <label className={`text-[10px] font-bold uppercase tracking-wider ${subText}`}>Presets</label>
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        onClick={() => loadPreset(preset)}
                        disabled={audioReactive}
                        className={`px-4 py-2 text-xs whitespace-nowrap rounded-full transition-all border border-transparent ${itemBg} disabled:opacity-30`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action Bar */}
                <div className="grid grid-cols-5 gap-2 pt-2">
                   <button 
                    onClick={() => setDrift(!drift)}
                    disabled={audioReactive}
                    className={`col-span-1 py-3 rounded-xl flex items-center justify-center transition-all ${drift ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/25' : itemBg} disabled:opacity-30`}
                    title="Auto Drift"
                  >
                    {drift ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                  </button>

                  <button 
                    onClick={() => setAudioReactive(!audioReactive)}
                    className={`col-span-2 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-all ${audioReactive ? 'bg-red-500 text-white shadow-lg shadow-red-500/25' : itemBg}`}
                  >
                    {audioReactive ? <Mic size={18} /> : <MicOff size={18} />}
                    {audioReactive ? 'Listening' : 'React'}
                  </button>

                  <button 
                    onClick={onRandomize} 
                    disabled={audioReactive}
                    className={`col-span-2 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-all ${itemBg} disabled:opacity-30`}
                    title="Randomize Parameters"
                  >
                    <Dices size={18} />
                    Chaos
                  </button>
                </div>
              </>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className={`text-[10px] font-bold uppercase tracking-wider ${subText}`}>Visual Theme</label>
                  <div className={`grid grid-cols-2 gap-1 p-1 rounded-xl ${theme === 'dark' ? 'bg-white/5' : 'bg-black/5'}`}>
                    {(['dark', 'light'] as Theme[]).map((t) => (
                      <button
                        key={t}
                        onClick={() => setTheme(t)}
                        className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all ${theme === t ? 'bg-purple-500 text-white shadow-md' : subText}`}
                      >
                        {t === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
                        <span className="capitalize">{t} Mode</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className={`text-[10px] font-bold uppercase tracking-wider ${subText}`}>Rendering Quality</label>
                  <div className={`grid grid-cols-3 gap-1 p-1 rounded-xl ${theme === 'dark' ? 'bg-white/5' : 'bg-black/5'}`}>
                    {(['low', 'medium', 'high'] as Quality[]).map((q) => (
                      <button
                        key={q}
                        onClick={() => setQuality(q)}
                        className={`flex flex-col items-center justify-center py-2 rounded-lg text-xs font-medium transition-all ${quality === q ? 'bg-purple-500 text-white shadow-md' : subText}`}
                      >
                        <span className="capitalize">{q}</span>
                        <span className="text-[9px] opacity-60 font-normal">
                          {q === 'low' ? '2k' : q === 'medium' ? '10k' : '40k'} pts
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={onScreenshot}
                  className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-all ${itemBg}`}
                >
                  <Camera size={18} />
                  Save HD Wallpaper
                </button>
                
                <p className={`text-[10px] text-center ${subText}`}>
                   Note: Higher quality uses more battery.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Controls;
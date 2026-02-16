import React, { useState } from 'react';
import AttractorCanvas from './components/AttractorCanvas';
import Controls from './components/Controls';
import { AttractorParams, Quality, Theme, AttractorType } from './types';
import { PRESETS } from './utils/presets';

const App: React.FC = () => {
  const [params, setParams] = useState<AttractorParams>(PRESETS[0].params);
  const [attractorType, setAttractorType] = useState<AttractorType>(PRESETS[0].type);
  const [drift, setDrift] = useState(false);
  const [audioReactive, setAudioReactive] = useState(false);
  const [screenshotSignal, setScreenshotSignal] = useState(0);
  const [quality, setQuality] = useState<Quality>('medium');
  const [theme, setTheme] = useState<Theme>('dark');

  const handleRandomize = () => {
    // Randomize within the full -3.0 to 3.0 range
    setParams({
      a: (Math.random() * 6) - 3,
      b: (Math.random() * 6) - 3,
      c: (Math.random() * 6) - 3,
      d: (Math.random() * 6) - 3,
    });
  };

  const handleScreenshot = () => {
    setScreenshotSignal(prev => prev + 1);
  };

  const handleAudioToggle = (active: boolean) => {
    setAudioReactive(active);
    if (active) setDrift(false); 
  };

  return (
    <div className={`relative w-full h-screen overflow-hidden transition-colors duration-500 ${theme === 'dark' ? 'bg-black' : 'bg-gray-50'}`}>
      
      <AttractorCanvas 
        type={attractorType}
        params={params}
        setParams={setParams}
        drift={drift}
        audioReactive={audioReactive}
        onAudioError={() => setAudioReactive(false)}
        screenshotSignal={screenshotSignal}
        quality={quality}
        theme={theme}
      />

      <Controls 
        type={attractorType}
        setType={setAttractorType}
        params={params}
        setParams={setParams}
        drift={drift}
        setDrift={setDrift}
        audioReactive={audioReactive}
        setAudioReactive={handleAudioToggle}
        onRandomize={handleRandomize}
        onScreenshot={handleScreenshot}
        quality={quality}
        setQuality={setQuality}
        theme={theme}
        setTheme={setTheme}
      />

    </div>
  );
};

export default App;
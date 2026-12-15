import { useCallback, useEffect, useState } from 'react';
import { Cursor, Hud, Preloader } from './components/Chrome';
import { Stage } from './components/Stage';
import { director } from './engine/director';
import { About } from './scenes/About';
import { Awards } from './scenes/Awards';
import { Contact } from './scenes/Contact';
import { Hero } from './scenes/Hero';
import { Journey } from './scenes/Journey';
import { Skills } from './scenes/Skills';
import { Work } from './scenes/Work';

export default function App() {
  const [backRoot, setBackRoot] = useState<HTMLDivElement | null>(null);
  const [frontRoot, setFrontRoot] = useState<HTMLDivElement | null>(null);
  const handlePreloadDone = useCallback(() => {}, []);

  useEffect(() => {
    director.init();
  }, []);

  return (
    <div className="app-shell">
      <a href="#hero" className="skip-link mono">
        Skip to main content
      </a>
      <div ref={setBackRoot} className="layer-back" aria-hidden="true" />
      <Stage />
      <div ref={setFrontRoot} className="layer-front" aria-hidden="true" />

      <main className="scenes-main">
        <Hero backRoot={backRoot} />
        <About backRoot={backRoot} />
        <Work backRoot={backRoot} />
        <Journey backRoot={backRoot} />
        <Skills backRoot={backRoot} frontRoot={frontRoot} />
        <Awards />
        <Contact backRoot={backRoot} />
      </main>

      <Hud />
      <Cursor />
      <Preloader onComplete={handlePreloadDone} />
    </div>
  );
}

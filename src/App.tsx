import { useCallback, useEffect, useState } from 'react';
import { Loader } from './components/Loader';
import { Hud } from './components/Hud';
import { Cursor } from './components/Cursor';
import { Hero } from './sections/hero/Hero';
import { Identity } from './sections/identity/Identity';
import { Projects } from './sections/projects/Projects';
import { Institutions } from './sections/institutions/Institutions';
import { Saudi } from './sections/saudi/Saudi';
import { Stack } from './sections/stack/Stack';
import { Process } from './sections/process/Process';
import { Experience } from './sections/experience/Experience';
import { Contact } from './sections/contact/Contact';
import { ScrollTrigger, startSmoothScroll } from './lib/motion';
import { initSectionMotion } from './lib/sectionMotion';
import { initScenes } from './lib/scenes';
import { pauseOffscreen } from './lib/offscreen';

export default function App() {
  const [ready, setReady] = useState(false);
  const onLoaded = useCallback(() => {
    document.body.classList.remove('is-loading');
    setReady(true);
  }, []);

  useEffect(() => {
    startSmoothScroll();
    // Recalculate pinned sections once fonts and images have settled.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  // Section entrances run once the sections have set up their own triggers.
  useEffect(() => {
    if (!ready) return;
    const cleanMotion = initSectionMotion();
    const cleanScenes = initScenes();
    const cleanOffscreen = pauseOffscreen();
    ScrollTrigger.refresh();
    return () => {
      cleanOffscreen();
      cleanScenes();
      cleanMotion();
    };
  }, [ready]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Loader onDone={onLoaded} />
      <Cursor />
      <Hud />
      <main id="main">
        <Hero ready={ready} />
        <Identity />
        <Projects />
        <Saudi />
        <Institutions />
        <Stack />
        <Process />
        <Experience />
        <Contact />
      </main>
      <div className="grain" aria-hidden="true" />
    </>
  );
}

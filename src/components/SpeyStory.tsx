import { useEffect, useRef, useState } from "react";
import { useT } from "@/i18n";
import { STORY_SCENES, StoryDefs } from "./story/scenes";

/** How long each scene stays on screen while the story plays. */
const SCENE_MS = 5000;

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The SPEY paper-cut story. Plays once through when it scrolls into view and stops on the last
 * scene; visitors can pause, step through scenes, or replay. No autoplay with reduced motion.
 */
export default function SpeyStory() {
  const s = useT().home.story;
  const total = s.scenes.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  // null until hydrated, so the server HTML (and no-JS visitors) show the first scene.
  // false: waiting to scroll into view, so the first scene's layers can rise in on cue.
  const [started, setStarted] = useState<boolean | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      setStarted(true);
    } else {
      setStarted(false);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setStarted(true);
      },
      { threshold: 0.4 },
    );
    observer.observe(stageRef.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = window.setTimeout(() => {
      if (scene === total - 1) setPlaying(false);
      else setScene(scene + 1);
    }, SCENE_MS);
    return () => window.clearTimeout(timer);
  }, [scene, playing, inView, total]);

  const goTo = (i: number) => {
    setScene((i + total) % total);
    setPlaying(false);
  };

  const atEnd = scene === total - 1;
  const toggle = () => {
    if (playing) return setPlaying(false);
    if (atEnd) setScene(0);
    setPlaying(true);
  };
  const toggleLabel = playing ? s.pause : atEnd ? s.replay : s.play;
  const active = started === false ? -1 : scene;
  const current = s.scenes[scene];

  return (
    <div className="story" data-paused={!playing || !inView ? "" : undefined}>
      <div
        ref={stageRef}
        className="paper-grain relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#1d1712] ring-1 ring-cream/10 sm:aspect-video"
      >
        <svg
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          focusable="false"
          className="absolute inset-0 h-full w-full"
        >
          <StoryDefs />
          {STORY_SCENES.map((Scene, i) => (
            <g key={i} data-scene={i + 1} className={i === active ? "story-scene is-active" : "story-scene"}>
              <Scene />
            </g>
          ))}
        </svg>
        {playing && inView && <span key={scene} aria-hidden className="story-progress" style={{ animationDuration: `${SCENE_MS}ms` }} />}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-start">
        <div aria-live={playing ? "off" : "polite"} className="min-h-[9.5rem] sm:min-h-[8rem] lg:col-span-8">
          <p className="text-sm text-amber tabular-nums">
            {pad(scene + 1)} / {pad(total)}
          </p>
          <h3 key={scene} className="font-display animate-fade-up mt-2 text-2xl sm:text-3xl">
            {current.title}
          </h3>
          <p className="mt-3 max-w-xl leading-relaxed text-cream/75">{current.text}</p>
        </div>
        <div className="flex items-center gap-3 lg:col-span-4 lg:justify-end">
          <button type="button" aria-label={s.previous} onClick={() => goTo(scene - 1)} className="story-btn">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" aria-label={toggleLabel} onClick={toggle} className="story-btn story-btn-main">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
              {playing ? (
                <path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              ) : atEnd ? (
                <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <path d="M8 5l11 7-11 7z" fill="currentColor" />
              )}
            </svg>
          </button>
          <button type="button" aria-label={s.next} onClick={() => goTo(scene + 1)} className="story-btn">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
              <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <ol aria-label={s.steps} className="mt-8 grid grid-cols-6 gap-2 sm:gap-4">
        {s.scenes.map((step, i) => (
          <li key={step.title}>
            <button
              type="button"
              aria-current={i === scene ? "step" : undefined}
              onClick={() => goTo(i)}
              className="w-full border-t-2 border-cream/15 pt-3 text-left text-cream/55 transition-colors hover:text-cream aria-[current=step]:border-amber aria-[current=step]:text-cream"
            >
              <span className="block text-xs tabular-nums">{pad(i + 1)}</span>
              <span className="sr-only mt-1 text-sm md:not-sr-only md:block">{step.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

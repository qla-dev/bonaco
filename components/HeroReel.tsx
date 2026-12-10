import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { asset } from '../lib/asset';
import { useLang } from '../lib/i18n';
import { HERO_MEDIA } from '../data/heroMedia';

// The latest finished film, with separate desktop and portrait compositions.
export default function HeroReel() {
  const { t } = useLang();
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [mobile, setMobile] = useState(() => matchMedia('(max-width: 960px) and (orientation: portrait)').matches);
  const ref = useRef<HTMLVideoElement>(null);
  const section = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);
  // Keep the approved V25 poster visible while the rest of the page loads.
  const [ready, setReady] = useState(() => document.readyState === 'complete');
  useEffect(() => {
    if (document.readyState === 'complete') { setReady(true); return; }
    const onLoad = () => setReady(true);
    window.addEventListener('load', onLoad);
    return () => window.removeEventListener('load', onLoad);
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (section.current) observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const query = matchMedia('(max-width: 960px) and (orientation: portrait)');
    const update = () => setMobile(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const format = mobile ? 'mobile' : 'desktop';
  const film = HERO_MEDIA[format];
  useEffect(() => {
    if (ready) ref.current?.load();
  }, [ready, format]);
  useEffect(() => {
    if (!ready) return;
    const video = ref.current;
    if (!video) return;
    if (paused || !visible) video.pause();
    else void video.play().catch(error => { if (error.name !== 'AbortError') setPaused(true); });
  }, [ready, mobile, paused, visible]);
  return <section ref={section} className="hv creative-reel" aria-label={t('Bonaco video', 'Bonaco film')}>
    <video key={format} ref={ref} className="reel-picture" muted={muted} loop playsInline preload={ready ? 'metadata' : 'none'}
      poster={asset(film.poster)}
      aria-label="Bonaco · Craft">
      {ready && mobile && <source media="(max-width: 480px) and (max-resolution: 2dppx)"
        src={asset(HERO_MEDIA.mobile.compactMp4)} type="video/mp4" />}
      {ready && <source src={asset(film.mp4)} type="video/mp4" />}
      {ready && <source src={asset(film.webm)} type="video/webm" />}
    </video>
    <div className="reel-controls">
      <button className="reel-sound" type="button" aria-pressed={!muted} onClick={() => {
        const next = !muted;
        if (ref.current) { ref.current.muted = next; if (ready && !paused) void ref.current.play().catch(() => setPaused(true)); }
        setMuted(next);
      }} aria-label={muted ? t('Uključi muziku', 'Enable music') : t('Isključi muziku', 'Mute music')}>
        {muted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
      </button>
      <button className="reel-pause" type="button" onClick={() => setPaused(p => !p)}
        aria-label={paused ? t('Pokreni video', 'Play film') : t('Pauziraj video', 'Pause film')}>
        {paused ? <Play size={16} /> : <Pause size={16} />}
      </button>
    </div>
  </section>;
}

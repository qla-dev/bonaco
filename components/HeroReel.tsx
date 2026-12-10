import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { asset } from '../lib/asset';
import { useLang } from '../lib/i18n';
import { COMPACT_POSTER, HERO_COMPACT, HERO_MEDIA, HERO_PORTRAIT } from '../data/heroMedia';

function heroSize() {
  if (matchMedia(HERO_COMPACT).matches) return 'compact';
  return matchMedia(HERO_PORTRAIT).matches ? 'mobile' : 'desktop';
}

// The latest finished film, with separate desktop and portrait compositions.
export default function HeroReel() {
  const { t } = useLang();
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [size, setSize] = useState(heroSize);
  const ref = useRef<HTMLVideoElement>(null);
  const section = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [readyPoster, setReadyPoster] = useState('');
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (section.current) observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const queries = [matchMedia(HERO_COMPACT), matchMedia(HERO_PORTRAIT)];
    const update = () => setSize(heroSize());
    queries.forEach(query => query.addEventListener('change', update));
    return () => queries.forEach(query => query.removeEventListener('change', update));
  }, []);
  const mobile = size !== 'desktop';
  const format = mobile ? 'mobile' : 'desktop';
  const film = HERO_MEDIA[format];
  const poster = asset(size === 'compact' ? COMPACT_POSTER : film.poster);
  const ready = readyPoster === poster;
  useEffect(() => {
    if (!visible || ready) return;
    let active = true;
    let frame = 0;
    const image = new Image();
    image.src = poster;
    // Give the poster a paint before the movie competes for bandwidth. An image
    // failure must still allow the film to play.
    const startAfterPaint = () => {
      if (!active) return;
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setReadyPoster(poster));
      });
    };
    image.decode().then(startAfterPaint, startAfterPaint);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
    };
  }, [poster, visible, ready]);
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
    <video key={size} ref={ref} className="reel-picture" muted={muted} loop playsInline preload={ready ? 'metadata' : 'none'}
      poster={poster}
      aria-label="Bonaco · Craft">
      {ready && mobile && <source media={HERO_COMPACT}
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

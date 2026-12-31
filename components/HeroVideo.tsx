"use client";

import { useEffect, useRef, useState } from "react";

/** Gameplay on a loop, without sound: in a glowing portal on wide screens, behind the words on phones. */
export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  // People who ask their device for less motion get the still picture, and can press play.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    videoRef.current?.play().catch(() => {
      // Some phones block autoplay to save battery. The still picture and the play button stay.
    });
  }, []);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  return (
    <>
      <div className="portal">
        <video
          ref={videoRef}
          src="/hero.mp4"
          poster="/hero-poster.jpg"
          preload="none"
          width={720}
          height={1280}
          muted
          loop
          playsInline
          aria-label="Zippy running across different planets in StarStomp"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      </div>
      <button className="pause" type="button" onClick={toggle} aria-label={playing ? "Pause video" : "Play video"}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d={playing ? "M2 0h4v16H2zM10 0h4v16h-4z" : "M3 0v16L15 8z"} />
        </svg>
      </button>
    </>
  );
}

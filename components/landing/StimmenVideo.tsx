"use client";

import { useRef, useState } from "react";

/** Click to play: nothing of the video is loaded before, and it never starts by itself. */
export function StimmenVideo({ file, label }: { file: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  function play() {
    const video = ref.current;
    if (!video) return;
    setStarted(true);
    video.controls = true;
    // Safari leaves a default track switched off; show the captions explicitly.
    if (video.textTracks[0]) video.textTracks[0].mode = "showing";
    video.focus();
    video.play().catch(() => {});
  }

  return (
    <div className="relative mx-auto aspect-[5/8] w-full max-w-[18rem] overflow-hidden rounded-xl bg-black">
      <video
        ref={ref}
        preload="none"
        playsInline
        poster={`/videos/${file}-poster.jpg`}
        className="h-full w-full object-contain"
        onPlay={(e) => {
          // Never two voices at once.
          document.querySelectorAll("video").forEach((other) => other !== e.currentTarget && other.pause());
        }}
      >
        <source src={`/videos/${file}.mp4`} type="video/mp4" />
        <track kind="captions" src={`/videos/${file}.de.vtt`} srcLang="de" label="Deutsch" default />
      </video>
      {!started && (
        <button type="button" onClick={play} aria-label={label} className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-ink-brand-deep shadow-card">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-1 h-8 w-8" fill="currentColor">
              <path d="M7 4.5v15l13-7.5z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}

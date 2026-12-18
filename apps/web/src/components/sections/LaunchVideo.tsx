"use client";

import Image from "next/image";
import { useState } from "react";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Reveal } from "@/components/site/Reveal";

const VIDEO_ID = "Yg49TKp4JcU";

/**
 * The launch video. The thumbnail is ours and nothing loads from YouTube until it is clicked;
 * then the privacy-enhanced (no-cookie) player takes its place and starts playing.
 */
export function LaunchVideo() {
  const [playing, setPlaying] = useState(false);
  return (
    <section id="video" className="relative scroll-mt-24 pt-12 pb-8 sm:pt-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading eyebrow="Watch" title="spidder in four minutes." align="center">
          What spidder is, how it compares with Streamlit, Reflex and PyScript, and how the compiler turns your Python
          into a page that updates one node at a time.
        </SectionHeading>
        <Reveal className="mx-auto mt-12 max-w-4xl">
          <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-900 shadow-[0_40px_120px_-40px_rgba(228,12,28,0.35)]">
            {playing ? (
              <iframe
                className="absolute inset-0 size-full"
                src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`}
                title="spidder in four minutes"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className="group absolute inset-0 size-full cursor-pointer"
                aria-label="Play the video: spidder in four minutes"
              >
                <Image
                  src="/launch/video-thumb.jpg"
                  alt=""
                  fill
                  sizes="(min-width: 896px) 896px, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.015]"
                />
              </button>
            )}
          </div>
          <p className="mt-4 text-center text-[13.5px] text-silk-3">
            Prefer YouTube?{" "}
            <a href={`https://youtu.be/${VIDEO_ID}`} className="text-silk-2 underline-offset-4 hover:text-silk hover:underline">
              Watch it there
            </a>
            .
          </p>
        </Reveal>
      </div>
    </section>
  );
}

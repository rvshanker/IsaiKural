import React, { useState, useEffect } from 'react';
import { KuralCouplet } from './KuralCouplet';
import { ChevronLeft, ChevronRight, RefreshCw, Volume2, Square, Loader2, Play } from 'lucide-react';
import { Kural } from '../types/kural';
import { HERO_IMAGE } from '../assets/heroImage';
import { kuralAudio } from '../utils/audioPlayer';
import { AUDIO_ENABLED } from '../config';

interface HeroKuralOfTheDayProps {
  kural: Kural;
  onPrev: () => void;
  onNext: () => void;
  onShuffle: () => void;
  onOpenDetails: (kural: Kural) => void;
  onOpenVideo?: (kural: Kural) => void;
  isDark: boolean;
}

/** Open-book glyph in the mockup's filled green style. */
const BookGlyph: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 32 28" className={className} aria-hidden="true">
    <path d="M2 4.5C6.5 3 11 3.4 15 6v19c-4-2.4-8.5-2.8-13-1.5z" fill="currentColor" />
    <path d="M30 4.5C25.5 3 21 3.4 17 6v19c4-2.4 8.5-2.8 13-1.5z" fill="currentColor" />
    <path d="M5 9c2.5-.6 5-.4 7 .6M5 13c2.5-.6 5-.4 7 .6M20 9.6c2-1 4.5-1.2 7-.6M20 13.6c2-1 4.5-1.2 7-.6" stroke="#fff" strokeWidth="1.1" fill="none" opacity=".85" />
    <path d="M1 26c5-1.6 10-1.4 15 .6 5-2 10-2.2 15-.6" stroke="currentColor" strokeWidth="1.6" fill="none" />
  </svg>
);

export const HeroKuralOfTheDay: React.FC<HeroKuralOfTheDayProps> = ({
  kural,
  onPrev,
  onNext,
  onShuffle,
  onOpenDetails,
  onOpenVideo,
  isDark,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);

  useEffect(() => {
    const unsubscribe = kuralAudio.subscribe((state) => {
      const isThis = state.kuralNumber === kural.number;
      setIsPlayingAudio(isThis && state.isPlaying);
      setIsLoadingAudio(isThis && state.isLoading);
    });
    return unsubscribe;
  }, [kural.number]);

  const handlePlayAudio = () => {
    kuralAudio.playKural(kural.number, kural.line1, kural.line2);
  };

  const iconBtn = `p-2 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4234] ${
    isDark ? 'text-[#E9E3D6] hover:bg-white/10' : 'text-[#1D4234] hover:bg-[#1D4234]/8'
  }`;

  return (
    <section id="daily-kural" className="relative w-full overflow-hidden">
      {/* Photograph — statue on the left; the card sits to its right on wider screens */}
      {/* Wide screens are much wider than the photo (about 2:1), so instead of stretching it across and cutting off
          the bottom, show the whole photo at the banner's height on the left (the statue always appears in full,
          at any zoom) and fill the rest with a soft, blurred copy of the same sunset sky. */}
      <img
        src={HERO_IMAGE}
        alt=""
        aria-hidden="true"
        className="hidden md:block absolute inset-0 w-full h-full object-cover select-none scale-110 blur-xl saturate-125"
        style={{ objectPosition: '70% 30%' }}
        draggable={false}
      />
      <img
        src={HERO_IMAGE}
        alt=""
        className="hidden md:block absolute left-0 top-0 h-full w-auto max-w-none select-none"
        style={{
          maskImage: 'linear-gradient(to right, #000 72%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, #000 72%, transparent 100%)',
        }}
        draggable={false}
      />
      {/* Phones: a short photo strip with Thiruvalluvar above the card (the card overlaps its lower edge) */}
      <img
        src={HERO_IMAGE}
        alt=""
        aria-hidden="true"
        className="md:hidden absolute left-0 top-0 h-[300px] w-auto max-w-none select-none"
        style={{ transform: 'translateX(-4%)' }}
        draggable={false}
      />
      <div
        aria-hidden="true"
        className={`md:hidden absolute inset-x-0 top-[150px] h-[150px] bg-gradient-to-b from-transparent ${isDark ? 'via-[#101311]/70 to-[#101311]' : 'via-[#F7F6F2]/70 to-[#F7F6F2]'}`}
      />

      <div className="relative w-full px-3 sm:px-8 pt-[118px] pb-1 md:pt-6 md:pb-6 md:min-h-[max(330px,23vw)] flex justify-center md:pl-[42%] md:pr-6 lg:pr-10 xl:pr-16">
        <div
          className={`w-full max-w-[640px] self-center rounded-[18px] px-4 sm:px-8 pt-4 sm:pt-5 pb-2 sm:pb-3 text-center shadow-[0_10px_30px_-14px_rgba(20,40,30,0.35)] md:shadow-[0_18px_50px_-18px_rgba(20,40,30,0.45)] border md:border-0 backdrop-blur-sm ${
            isDark ? 'bg-[#16211C]/92 text-[#EEE8DC] border-[#2A302C]' : 'bg-[#FBFAF6]/95 text-[#16392E] border-[#E4E1D6]'
          }`}
        >
          {/* Title row */}
          <div className="flex items-center justify-center gap-4 sm:gap-5">
            <span className={`hidden sm:block h-px w-14 ${isDark ? 'bg-[#EEE8DC]/50' : 'bg-[#16392E]/60'}`} />
            <BookGlyph className={`w-8 h-7 ${isDark ? 'text-[#7FB39A]' : 'text-[#1D5A43]'}`} />
            <h2 className="leading-tight"><span className="block font-tamil-sans font-bold text-[18px] sm:text-[20px]">இன்றைய குறள்</span><span className="block font-heading text-[12.5px] sm:text-[13px] opacity-70 tracking-[0.02em]">Kural of the Day</span></h2>
            <span className={`hidden sm:block h-px w-14 ${isDark ? 'bg-[#EEE8DC]/50' : 'bg-[#16392E]/60'}`} />
          </div>

          {/* The whole middle of the card (Kural, number, meaning) opens the full details;
              the song button inside it opens the video instead */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => onOpenDetails(kural)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenDetails(kural);
              }
            }}
            title="முழு விளக்கம் & உரைகள்"
            className={`group block w-full mt-2 sm:mt-3 px-2 py-1.5 -mx-0 cursor-pointer rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-[#1D4234] ${
              isDark ? 'hover:bg-white/[0.04]' : 'hover:bg-[#1D4234]/[0.04]'
            }`}
          >
            {/* Couplet — line 1 (4 words) and line 2 (3 words), each kept on its own row */}
            <KuralCouplet
              line1={kural.line1}
              line2={kural.line2}
              maxPx={24}
              align="center"
              className="font-tamil-sans font-bold leading-[1.6]"
            />

            <div className={`mt-1.5 text-[14px] flex items-center justify-center gap-2 ${isDark ? 'text-[#C9C2B3]' : 'text-[#4E5E56]'}`}>
              <span>— குறள் {kural.number} —</span>
              {kural.media?.youtubeUrl && onOpenVideo && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenVideo(kural);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-600 hover:bg-red-700 text-white shadow-2xs transition-transform active:scale-95 cursor-pointer"
                  title="இக்குறளுக்குரிய காணொளியைக் காண்க"
                >
                  <Play className="w-2.5 h-2.5 fill-current" />
                  <span>காணொளி</span>
                </button>
              )}
            </div>

            <p
              className={`font-tamil-sans mt-1.5 text-[14.5px] sm:text-[15.5px] leading-[1.7] max-w-[520px] mx-auto line-clamp-2 sm:line-clamp-3 ${
                isDark ? 'text-[#DCD5C7]' : 'text-[#2E3B35]'
              }`}
            >
              {kural.commentaries.muVa}
            </p>

            <span className={`mt-1 inline-flex items-center gap-0.5 font-tamil-sans text-[13.5px] font-semibold underline-offset-4 group-hover:underline ${isDark ? 'text-[#7FB39A]' : 'text-[#1D5A43]'}`}>
              முழு விளக்கம் காண்க <ChevronRight className="w-4 h-4" />
            </span>
          </div>

          {/* Controls */}
          <div className="mt-1 flex items-center justify-between">
            <button onClick={onPrev} aria-label="முந்தைய குறள்" className={iconBtn}>
              <ChevronLeft className="w-6 h-6" strokeWidth={1.8} />
            </button>
            <div className="flex items-center gap-2">
              {AUDIO_ENABLED && <button
                onClick={handlePlayAudio}
                aria-label={isPlayingAudio ? 'நிறுத்துக' : 'குறள் ஓசை கேட்க'}
                title={isPlayingAudio ? 'நிறுத்துக (Stop Audio)' : 'குரல் வழியே கேட்க (Play Natural Voice)'}
                className={`${iconBtn} ${isPlayingAudio ? '!text-amber-500' : ''}`}
              >
                {isLoadingAudio ? (
                  <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
                ) : isPlayingAudio ? (
                  <Square className="w-6 h-6 fill-current text-amber-500" />
                ) : (
                  <Volume2 className="w-6 h-6" strokeWidth={1.8} />
                )}
              </button>}
              <button onClick={onShuffle} aria-label="வேறு குறள்" title="வேறு குறள்" className={iconBtn}>
                <RefreshCw className="w-7 h-7" strokeWidth={2} />
              </button>
            </div>
            <button onClick={onNext} aria-label="அடுத்த குறள்" className={iconBtn}>
              <ChevronRight className="w-6 h-6" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

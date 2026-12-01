import React, { useState } from 'react';
import { Music2, Play, ArrowRight } from 'lucide-react';
import { Kural } from '../types/kural';
import { getYouTubeThumbnail, getYouTubeEmbedUrl, getYouTubeVerticalThumbnail } from '../utils/youtube';

interface IsaiPayanamProps {
  dailyKural: Kural;
  videoKurals: Kural[];
  go: (hash: string) => void;
}

/** A song for today: today's kural if it has one, otherwise one that changes each day. */
export function songOfTheDay(daily: Kural, songs: Kural[]): Kural | null {
  if (daily.media?.youtubeUrl) return daily;
  if (!songs.length) return null;
  return songs[Math.floor(Date.now() / 86400000) % songs.length];
}


const isShort = (url?: string) => !!url && /\/shorts\//.test(url);

/** Upright cover picture for a Short (falls back to the normal one, zoomed, when YouTube has no upright picture). */
function Cover({ url }: { url?: string }) {
  const [standard, setStandard] = useState(false);
  const src = standard ? getYouTubeThumbnail(url) : getYouTubeVerticalThumbnail(url);
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onLoad={(e) => !standard && e.currentTarget.naturalWidth <= 120 && setStandard(true)}
      onError={(e) => (standard ? (e.currentTarget.style.display = 'none') : setStandard(true))}
      className={`absolute inset-0 w-full h-full object-cover ${standard ? 'scale-[1.35]' : ''}`}
    />
  );
}

/** Wide screens: the song plays right here — player in the left third, words and more songs on the right. */
const WidePlayer: React.FC<{ first: Kural; more: Kural[]; go: (hash: string) => void }> = ({ first, more, go }) => {
  const [current, setCurrent] = useState<Kural>(first);
  const [playing, setPlaying] = useState(false);
  const url = current.media?.youtubeUrl;
  const embed = getYouTubeEmbedUrl(url);
  const upright = isShort(url);
  const list = [first, ...more.filter((k) => k.number !== first.number)];
  const choose = (k: Kural) => {
    setCurrent(k);
    setPlaying(true);
  };

  return (
    <div className="mt-5 grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-6 items-start">
      {/* Player (left third). YouTube loads only after a tap, so the home page stays quick. */}
      <div
        className={`relative mx-auto w-full rounded-[14px] overflow-hidden bg-black border border-[#E3B866]/30 shadow-[0_10px_30px_rgba(0,0,0,0.35)] ${
          upright ? 'aspect-[9/16] max-w-[300px]' : 'aspect-video'
        }`}
      >
        {playing && embed ? (
          <iframe
            key={current.number}
            className="absolute inset-0 w-full h-full"
            src={`${embed}&autoplay=1`}
            title={current.media?.youtubeTitle || `குறள் ${current.number}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button onClick={() => setPlaying(true)} aria-label={`குறள் ${current.number} பாடலை இயக்கு · Play`} className="group absolute inset-0 cursor-pointer">
            <Cover url={url} />
            <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
            <span className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-[#16392E]/80 border-2 border-[#F3D58E] flex items-center justify-center transition-transform group-hover:scale-110">
              <Play className="w-7 h-7 ml-1 text-[#F3D58E] fill-[#F3D58E]" />
            </span>
            <span className="absolute bottom-3 inset-x-0 text-center text-[13px] font-semibold text-white/90">இங்கேயே கேளுங்கள் · Play here</span>
          </button>
        )}
      </div>

      {/* Words + more songs (right two-thirds) */}
      <div className="min-w-0">
        <span className="block text-[13px] font-semibold text-[#E3B866]">
          {current.number === first.number ? 'இன்றைய பாடல்' : 'இப்போது'} · {current.paal}
        </span>
        <p className="font-tamil-serif text-[21px] xl:text-[23px] font-semibold leading-[1.55] text-[#FBF6EA] mt-1">
          {current.line1}
          <br />
          {current.line2}
        </p>
        <span className="block mt-1 text-[14px] text-[#B9CFC2]">
          குறள் {current.number} — {current.athikaramTamil}
        </span>
        {current.commentaries.muVa && <p className="mt-3 text-[15px] leading-relaxed text-[#D9E4DD] line-clamp-3">{current.commentaries.muVa}</p>}
        <button onClick={() => go(`#/video/${current.number}`)} className="mt-2 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#F3D58E] hover:text-white cursor-pointer">
          முழு விளக்கம் · Full meaning <ArrowRight className="w-4 h-4" />
        </button>

        <div className="mt-5 text-[13px] font-semibold text-[#B9CFC2]">மேலும் பாடல்கள் · More songs</div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {list.map((k) => {
            const on = k.number === current.number;
            return (
              <button
                key={k.number}
                onClick={() => choose(k)}
                className={`flex items-center gap-3 text-left rounded-[12px] p-2 border transition-colors cursor-pointer min-w-0 ${
                  on ? 'bg-[#E3B866]/15 border-[#E3B866]/80' : 'bg-black/15 border-[#E3B866]/20 hover:border-[#E3B866]/60'
                }`}
              >
                <span className="relative w-10 h-14 shrink-0 rounded-md overflow-hidden bg-[#10261F]">
                  <Cover url={k.media?.youtubeUrl} />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <Play className="w-4 h-4 text-[#F3D58E] fill-[#F3D58E]" />
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block text-[14.5px] font-bold text-[#FBF6EA]">குறள் {k.number}</span>
                  <span className="block text-[12.5px] text-[#B9CFC2] truncate">{k.athikaramTamil}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** Home page "இசைப் பயணம்": today's song plus three more, in the site's green and gold. */
export const IsaiPayanam: React.FC<IsaiPayanamProps> = ({ dailyKural, videoKurals, go }) => {
  const song = songOfTheDay(dailyKural, videoKurals);
  const rest = videoKurals.filter(k => k.number !== song?.number);
  const day = Math.floor(Date.now() / 86400000);
  const more = rest.length ? [0, 1, 2].map(i => rest[(day * 7 + i * 31) % rest.length]) : [];
  const wideMore = rest.length ? [...new Set([0, 1, 2, 3, 4].map(i => rest[(day * 7 + i * 31) % rest.length]))] : [];
  const thumb = song ? getYouTubeThumbnail(song.media?.youtubeUrl) : null;

  return (
    <section
      aria-labelledby="isai-payanam"
      className="relative overflow-hidden rounded-[18px] p-4 sm:p-6 lg:p-7 text-[#F4EEDF] bg-[radial-gradient(120%_140%_at_100%_0%,rgba(227,184,102,0.18),transparent_55%),linear-gradient(160deg,#1D4234,#14302A)] shadow-[0_12px_32px_rgba(22,57,46,0.25)]"
    >
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <Music2 className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 text-[#E3B866]" strokeWidth={1.7} />
          <div className="min-w-0">
            <h2 id="isai-payanam" className="font-tamil-sans text-[21px] sm:text-[28px] font-bold tracking-tight text-[#F3D58E] leading-tight">இசைப் பயணம்</h2>
            <p className="text-[13.5px] text-[#B9CFC2]">குறள்களை இசையில் அனுபவியுங்கள் · {videoKurals.length} பாடல்கள்</p>
          </div>
        </div>
        <button onClick={() => go('#/videos')} className="hidden sm:inline-flex items-center gap-2 text-[15px] font-semibold text-[#F3D58E] hover:text-white cursor-pointer">
          அனைத்துப் பாடல்களும் <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {song && (
        <div className="hidden lg:block">
          <WidePlayer first={song} more={wideMore} go={go} />
        </div>
      )}

      {song && (
        <button
          onClick={() => go(`#/video/${song.number}`)}
          className="lg:hidden mt-4 sm:mt-5 w-full grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-3 sm:gap-5 items-center text-left rounded-[14px] p-2.5 bg-black/20 border border-[#E3B866]/25 hover:border-[#E3B866]/70 transition-colors cursor-pointer"
        >
          <span className="relative block aspect-video rounded-[10px] overflow-hidden bg-gradient-to-br from-[#2F5E4B] to-[#10261F]">
            {thumb && <img src={thumb} alt="" loading="lazy" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
            <span className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-[#16392E]/75 border-[1.5px] border-[#F3D58E] flex items-center justify-center">
              <Play className="w-5 h-5 ml-0.5 text-[#F3D58E] fill-[#F3D58E]" />
            </span>
          </span>
          <span className="min-w-0 px-1 sm:px-0">
            <span className="block text-[13px] font-semibold text-[#E3B866]">இன்றைய பாடல் · {song.paal}</span>
            <span className="block font-tamil-serif text-[16.5px] sm:text-[19px] font-semibold leading-[1.55] text-[#FBF6EA] my-1">{song.line1}<br />{song.line2}</span>
            <span className="block text-[13.5px] text-[#B9CFC2]">குறள் {song.number} — {song.athikaramTamil}</span>
          </span>
        </button>
      )}

      {more.length > 0 && (
        <div className="lg:hidden mt-3 grid grid-cols-3 gap-2">
          {more.map(k => (
            <button
              key={k.number}
              onClick={() => go(`#/video/${k.number}`)}
              className="flex flex-col items-start gap-0.5 text-left rounded-[12px] px-3 py-2.5 bg-black/15 border border-[#E3B866]/20 hover:border-[#E3B866]/60 transition-colors cursor-pointer min-w-0"
            >
              <Play className="w-3.5 h-3.5 text-[#E3B866] fill-[#E3B866]" />
              <span className="text-[13.5px] sm:text-[14.5px] font-bold text-[#FBF6EA] whitespace-nowrap">குறள் {k.number}</span>
              <span className="hidden sm:block text-[12.5px] text-[#B9CFC2] truncate max-w-full">{k.athikaramTamil}</span>
            </button>
          ))}
        </div>
      )}

      <button onClick={() => go('#/videos')} className="sm:hidden mt-3 inline-flex items-center gap-2 text-[15px] font-semibold text-[#F3D58E] cursor-pointer">
        அனைத்துப் பாடல்களும் <ArrowRight className="w-4 h-4" />
      </button>
    </section>
  );
};

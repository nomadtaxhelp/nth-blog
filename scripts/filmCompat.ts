/* What a film file must be to play in every browser and phone the site meets (15 Dec 2026).

   Why: the booked-call page's top film (booked-blend-v3.mp4, 9 Dec) failed with media error 4 on 3 of 10 iPhones,
   every time, while the same iPhones played the 1080p answer films from the same store on the same page. It was the
   only film on that page encoded at H.264 level 5.0 (x264 preset "slow": 5 reference frames at 1080p), with a
   variable frame rate. Apple documents iPhone H.264 playback up to High profile level 4.2; the films that play
   everywhere are level 3.1 to 4.0, constant frame rate, 8-bit 4:2:0, AAC stereo, index ("moov") before the data.
   Client folder: reports/2026-12-15-thank-you-video/IPHONE-FILM-FAULT.md. Copied from the main site repo
   (FranSprenger/nomad-zero-tax, shared/filmCompat.ts, where scripts/check-film-compat.mjs runs it on a file or address);
   here scripts/check-film-tracks.mjs runs it on every film in public/videos. */

export type FilmProbe = {
  streams: Array<Record<string, unknown>>;
  /** True when the file's index ("moov") comes before its media data ("mdat"), so a phone can start before the end. */
  moovFirst: boolean;
};

const PROFILES = new Set(["High", "Main", "Constrained Baseline", "Baseline"]);
const MAX_LEVEL = 42;

const rate = (value: unknown) => {
  if (typeof value !== "string") return NaN;
  const [n, d] = value.split("/").map(Number);
  return d ? n / d : NaN;
};

/** Every reason this film may not play everywhere; an empty list when it meets the bar. */
export function filmCompatProblems(probe: FilmProbe): string[] {
  const problems: string[] = [];
  const video = probe.streams.find(s => s.codec_type === "video");
  const audio = probe.streams.find(s => s.codec_type === "audio");
  if (!video) problems.push("no video stream");
  else {
    if (video.codec_name !== "h264") problems.push(`video codec ${String(video.codec_name)}, not H.264`);
    if (!PROFILES.has(String(video.profile))) problems.push(`H.264 profile ${String(video.profile)}`);
    const level = Number(video.level);
    if (!Number.isFinite(level) || level > MAX_LEVEL) problems.push(`H.264 level ${level / 10} is above ${MAX_LEVEL / 10}`);
    if (video.pix_fmt !== "yuv420p") problems.push(`pixel format ${String(video.pix_fmt)}, not yuv420p`);
    const width = Number(video.width), height = Number(video.height);
    if (width * height > 1920 * 1088) problems.push(`picture ${width}x${height} is larger than 1080p`);
    const real = rate(video.r_frame_rate), average = rate(video.avg_frame_rate);
    if (!(average > 0) || average > 60.5) problems.push(`frame rate ${String(video.avg_frame_rate)}`);
    else if (Math.abs(real - average) / real > 0.001) problems.push(`variable frame rate (${String(video.avg_frame_rate)} against ${String(video.r_frame_rate)})`);
  }
  if (audio) {
    if (audio.codec_name !== "aac") problems.push(`audio codec ${String(audio.codec_name)}, not AAC`);
    if (Number(audio.channels) > 2) problems.push(`${Number(audio.channels)} audio channels`);
  }
  if (!probe.moovFirst) problems.push("index (moov) after the media data: no fast start");
  // Round two (15 Dec 2026): classroom lesson 1 failed with error 4 on some iPhones (or started and never moved) though it
  // is level 4.0. It and lesson 3 were the only lessons with an embedded subtitle track; every lesson without one played
  // on iPhones. Not a proven cause, so new films keep subtitles in a separate WebVTT file. (Their other odd trait, an empty
  // edit at the start, is not checked: the setup film has one and played on 18 iPhones from 12 to 15 Dec.)
  const textTracks = probe.streams.filter(s => s.codec_type === "subtitle" || s.codec_type === "data");
  if (textTracks.length) problems.push(`embedded ${textTracks.map(s => String(s.codec_name)).join(", ")} track: put subtitles in a separate WebVTT file`);
  return problems;
}

/** The top-level boxes of an MP4's first bytes: whether moov comes before mdat. */
export function moovBeforeMdat(bytes: Uint8Array): boolean {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let pos = 0;
  while (pos + 8 <= bytes.byteLength) {
    let size = view.getUint32(pos);
    const type = String.fromCharCode(bytes[pos + 4], bytes[pos + 5], bytes[pos + 6], bytes[pos + 7]);
    if (type === "moov") return true;
    if (type === "mdat" || type === "moof") return false;
    if (size === 1) {
      if (pos + 16 > bytes.byteLength) return false;
      size = Number(view.getBigUint64(pos + 8));
    }
    if (size < 8) return false;
    pos += size;
  }
  return false;
}

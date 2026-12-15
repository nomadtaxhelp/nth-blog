/* A WebVTT file's cues (15 Dec 2026, round three of "every film plays on every device"; client folder
   reports/2026-12-15-thank-you-video/IPHONE-FILM-FAULT.md, Round three).

   Why films no longer carry a <track src> for subtitles or captions: WebKit hands every <track> element with a src and
   kind subtitles, captions, descriptions or forced to the phone's own player when it opens the film
   (HTMLMediaElement::outOfBandTrackSources, passed as AVURLAssetOutOfBandAlternateTracksKey), and on some iPhones on
   iOS 27 that player then refuses the whole film: error 4 ("not supported") at once, nothing played. Chapters and
   metadata tracks are not handed over, and a track added by script (video.addTextTrack) is not a <track> element, so
   it never is. The players read the cues with this parser and add them by script (src/lib/scriptTextTrack.ts). Copied from the main site repo (FranSprenger/nomad-zero-tax, shared/webVttCues.ts). */

export type VttCue = { start: number; end: number; text: string };

// 00:01:02.500 or 01:02.500 (hours optional, three decimals).
const TIME = /^(?:(\d+):)?(\d{2}):(\d{2})\.(\d{3})$/;
export const vttSeconds = (value: string): number | null => {
  const match = TIME.exec(value.trim());
  if (!match) return null;
  const [, hours = "0", minutes, seconds, millis] = match;
  // In whole milliseconds first, so 00:00:04.940 is 4.94 and not 4.9399999.
  return (Number(hours) * 3600000 + Number(minutes) * 60000 + Number(seconds) * 1000 + Number(millis)) / 1000;
};

/** Every cue of a WebVTT text, in order; an empty list for anything that is not WebVTT. */
export const parseWebVtt = (text: string): VttCue[] => {
  if (!/^\uFEFF?WEBVTT(?:[ \t][^\r\n]*)?(?:\r?\n|$)/.test(text)) return [];
  const cues: VttCue[] = [];
  // Blocks are separated by blank lines; the header, NOTE, STYLE and REGION blocks carry no "-->" timing line.
  for (const block of text.replace(/\r\n?/g, "\n").split(/\n{2,}/)) {
    const lines = block.split("\n");
    const at = lines.findIndex((line) => line.includes("-->"));
    if (at < 0 || at > 1) continue;
    if (/^(NOTE|STYLE|REGION)\b/.test(lines[0])) continue;
    const [from, rest = ""] = lines[at].split("-->");
    const start = vttSeconds(from);
    const end = vttSeconds(rest.trim().split(/\s+/)[0] || "");
    const body = lines.slice(at + 1).join("\n").trim();
    if (start === null || end === null || end <= start || !body) continue;
    cues.push({ start, end, text: body });
  }
  return cues;
};

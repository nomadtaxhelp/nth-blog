import { parseWebVtt, type VttCue } from './webVttCues.ts';

/* Captions added by script, never as a <track src> (15 Dec 2026; the main site's src/lib/scriptTextTrack.ts in
   FranSprenger/nomad-zero-tax, without its React hook; src/lib/webVttCues.ts says why: a <track src> of kind subtitles
   or captions makes some iPhones on iOS 27 refuse the whole film with error 4).

   One text track per film element and label, made with video.addTextTrack (a text track cannot be removed, so it is
   reused). Its cues go on only once the film has its metadata, and while a new film is being opened on the same
   element the track is switched off, so no subtitle track of any kind is active when the phone's player opens a film
   (the cure WebKit bug 328772 and the t-kigi repro confirmed). */

export type ScriptTrackKind = 'subtitles' | 'captions';
type TrackOptions = { kind: ScriptTrackKind; label: string; language: string; show: boolean };
const made = new WeakMap<HTMLMediaElement, Map<string, TextTrack>>();

/** Puts these cues on the film's one script track of this kind and label; null when the browser has no text tracks. */
export const setScriptTrack = (video: HTMLMediaElement, { kind, label, language, cues, show }: TrackOptions & { cues: readonly VttCue[] }): TextTrack | null => {
  const Cue = typeof window === 'undefined' ? undefined : (window as Window & { VTTCue?: typeof VTTCue }).VTTCue;
  if (typeof video.addTextTrack !== 'function' || !Cue) return null;
  let tracks = made.get(video);
  if (!tracks) made.set(video, (tracks = new Map()));
  const key = `${kind}|${label}|${language}`;
  let track = tracks.get(key);
  if (!track) tracks.set(key, (track = video.addTextTrack(kind, label, language)));
  // Cues can be read and changed only while the track is not disabled.
  track.mode = 'hidden';
  for (const cue of Array.from(track.cues ?? [])) track.removeCue(cue);
  for (const cue of cues) track.addCue(new Cue(cue.start, cue.end, cue.text));
  track.mode = cues.length ? (show ? 'showing' : 'hidden') : 'disabled';
  return track;
};

/** Takes the film's script track of this kind and label off: no cues, disabled. */
export const clearScriptTrack = (video: HTMLMediaElement, kind: ScriptTrackKind, label: string, language: string) => {
  const track = made.get(video)?.get(`${kind}|${label}|${language}`);
  if (!track) return;
  track.mode = 'hidden';
  for (const cue of Array.from(track.cues ?? [])) track.removeCue(cue);
  track.mode = 'disabled';
};

/** Keeps a film's script track in step with its element: load(text) gives it the WebVTT cues. */
export const followScriptTrack = (video: HTMLMediaElement, { kind, label, language, show }: TrackOptions) => {
  let live = true;
  let cues: VttCue[] = [];
  const put = () => {
    if (!live) return;
    if (cues.length) setScriptTrack(video, { kind, label, language, cues, show });
    else clearScriptTrack(video, kind, label, language);
  };
  const opening = () => clearScriptTrack(video, kind, label, language);
  video.addEventListener('loadstart', opening);
  video.addEventListener('loadedmetadata', put);
  return {
    load: (text: string) => {
      if (!live) return;
      cues = parseWebVtt(text);
      // HAVE_METADATA (1) or more: the film is open, the track can go on now; otherwise at loadedmetadata.
      if (!cues.length) clearScriptTrack(video, kind, label, language);
      else if (video.readyState >= 1) put();
    },
    stop: () => {
      live = false;
      video.removeEventListener('loadstart', opening);
      video.removeEventListener('loadedmetadata', put);
    },
  };
};

/** A film's captions from the WebVTT file at `url`, added by script once the film is open (offered, not shown). The file
 *  is fetched when the film starts opening or is asked to play, so a page whose film is never played does not fetch it.
 *  (A preload="none" film fires its loadstart while the page is parsed, before this script runs, and none when played.) */
export const captionsByScript = (video: HTMLMediaElement, url: string, { kind = 'captions', label = 'English', language = 'en', show = false }: Partial<TrackOptions> = {}) => {
  const track = followScriptTrack(video, { kind, label, language, show });
  let asked = false;
  const ask = () => {
    if (asked) return;
    asked = true;
    void fetch(url, { credentials: 'same-origin' })
      .then((response) => (response.ok ? response.text() : ''))
      .then(track.load, () => track.load(''));
  };
  if (video.readyState >= 1 || video.networkState === 2) ask();
  else for (const type of ['loadstart', 'play', 'loadedmetadata']) video.addEventListener(type, ask, { once: true });
  return track;
};

import {PRESETS, validateManifest, compileTimeline, exportDimensions} from '../video-studio/model.js?v=2026120607';
import {createPresentationRenderer} from './renderer.js?v=2026121201';
import {createPresentationAudio} from './audio.js?v=2026121201';
import {createPresentationController} from './controller.js?v=2026121201';
import {boundedFileCache} from './model.js?v=2026121201';

export function readPresentationDraft(draft) {
 if (!draft?.manifest || !Number.isSafeInteger(draft.revision)) throw Error('This project has no saved presentation yet. Save its Motion Studio draft first.');
 const manifest = validateManifest(draft.manifest);
 if (!manifest.scenes.length) throw Error('The saved presentation has no scenes.');
 const brand = draft.brands?.find(item => item.id === manifest.brandPresetId) || PRESETS.find(item => item.id === manifest.brandPresetId);
 if (!brand) throw Error('The saved brand profile is missing.');
 return {manifest, brand, timeline: compileTimeline(manifest, brand), revision: draft.revision};
}
export function mountPresentation({canvas, draft, media, onState}) {
 const data = readPresentationDraft(draft);
 const cache = boundedFileCache(id => media.file(id));
 const dimensions = exportDimensions(data.manifest.aspectRatio);
 // Native map zoom is tied to viewport pixels. Keep the authored Full HD frame
 // and scale its display with CSS, so preview cannot change the map's extent.
 Object.assign(canvas, dimensions);
 const renderer = createPresentationRenderer(canvas, data.manifest, data.timeline, data.brand, {getFile: id => cache.get(id)});
 const audio = createPresentationAudio(data.timeline, clip => clip.fileId ? media.read(clip.fileId) : clip.url);
 const controller = createPresentationController({renderer, audio, duration: data.timeline.duration, onState});
 return {...data, controller, renderer, cache, async destroy() { await controller.destroy(); cache.destroy(); }};
}
export async function exportPresentation({draft, media, startSeconds = 0, endSeconds, signal, onProgress = () => {}}) {
 const {manifest, brand, timeline} = readPresentationDraft(draft);
 const end = endSeconds ?? timeline.duration;
 if (!Number.isFinite(startSeconds) || !Number.isFinite(end) || startSeconds < 0 || end <= startSeconds || end > timeline.duration) throw Error('Choose a valid presentation export window.');
 const [{loadAudioTracks}, {encodeStudioVideo}] = await Promise.all([import('../video-studio/audio.js?v=2026112201'), import('../video-studio/export.js?v=2026120605')]);
 signal?.throwIfAborted();
 const clips = timeline.audioClips.filter(clip => clip.startSeconds < end && clip.startSeconds + clip.durationSeconds > startSeconds);
 // Export alone decodes the referenced originals; web playback stays streaming.
 const tracks = await loadAudioTracks({...manifest, scenes: [], audioClips: clips}, id => media.file(id));
 signal?.throwIfAborted();
 const canvas = document.createElement('canvas'); Object.assign(canvas, exportDimensions(manifest.aspectRatio));
 const cache = boundedFileCache(id => media.file(id));
 const renderer = createPresentationRenderer(canvas, manifest, timeline, brand, {getFile: id => cache.get(id)});
 try {
  return await encodeStudioVideo({canvas, timeline: {...timeline, duration: end - startSeconds}, audioTracks: tracks.map(track => ({...track, startSeconds: track.startSeconds - startSeconds})), signal, onProgress, drawFrame: (time, frameSignal) => renderer.draw(time + startSeconds, {exporting: true, signal: frameSignal})});
 } finally { await renderer.destroy(); cache.destroy(); canvas.width = canvas.height = 1; }
}

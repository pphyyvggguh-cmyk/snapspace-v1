import { GIFEncoder, applyPalette, quantize } from 'gifenc';

/**
 * Encodes an array of ImageData frames into an animated GIF Blob using gifenc.
 */
export function encodeFramesToGif(
  frames: ImageData[],
  delayMs = 120
): Blob {
  if (frames.length === 0) {
    throw new Error('No frames available for GIF export.');
  }

  const gif = GIFEncoder();
  const { width, height } = frames[0];

  for (const frame of frames) {
    const palette = quantize(frame.data, 256);
    const index = applyPalette(frame.data, palette);
    gif.writeFrame(index, width, height, {
      palette,
      delay: delayMs,
    });
  }

  gif.finish();
  const bytes = gif.bytes();
  return new Blob([new Uint8Array(bytes)], { type: 'image/gif' });
}

/**
 * Samples frames from a recorded video Blob URL for GIF export.
 */
export async function videoBlobToGif(
  videoUrl: string,
  durationSec: number,
  fps = 8,
  targetWidth = 360
): Promise<Blob> {
  const video = document.createElement('video');
  video.src = videoUrl;
  video.muted = true;
  video.playsInline = true;

  await new Promise<void>((resolve, reject) => {
    video.onloadeddata = () => resolve();
    video.onerror = () => reject(new Error('Could not decode recorded clip for GIF.'));
  });

  const vw = video.videoWidth || 480;
  const vh = video.videoHeight || 640;
  const aspect = vh / vw;
  const w = targetWidth;
  const h = Math.max(1, Math.round(targetWidth * aspect));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D unavailable.');

  const totalFrames = Math.max(6, Math.min(32, Math.round(durationSec * fps)));
  const effectiveDuration =
    Number.isFinite(video.duration) && video.duration > 0.2 ? video.duration : durationSec;

  const frames: ImageData[] = [];
  for (let i = 0; i < totalFrames; i++) {
    const t = Math.min(effectiveDuration - 0.05, (i / totalFrames) * effectiveDuration);
    video.currentTime = Math.max(0, t);
    await new Promise<void>((resolve) => {
      const onSeeked = () => {
        video.removeEventListener('seeked', onSeeked);
        resolve();
      };
      video.addEventListener('seeked', onSeeked);
      setTimeout(resolve, 180);
    });
    ctx.drawImage(video, 0, 0, w, h);
    frames.push(ctx.getImageData(0, 0, w, h));
  }

  return encodeFramesToGif(frames, Math.round(1000 / fps));
}

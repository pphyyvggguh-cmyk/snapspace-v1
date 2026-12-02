import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Download,
  Film,
  Image as ImageIcon,
  RefreshCw,
  SwitchCamera,
  Video,
} from 'lucide-react';
import { AppSettings, PhotoAsset, RouteId } from '../types/snapspace';
import { triggerBlobDownload } from '../utils/canvasRenderer';
import { videoBlobToGif } from '../utils/gifEncoder';
import { uid } from '../utils/projectFactory';

interface LiveBoothViewProps {
  settings: AppSettings;
  onSaveStillPhoto: (photo: PhotoAsset, openStudio: boolean) => void;
  onSwitchMode: (route: RouteId) => void;
}

function getSupportedRecorderMimeType(): string | null {
  if (typeof MediaRecorder === 'undefined') return null;
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4;codecs=h264',
    'video/mp4',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

export const LiveBoothView: React.FC<LiveBoothViewProps> = ({
  settings,
  onSaveStillPhoto,
  onSwitchMode,
}) => {
  const liveVideoRef = useRef<HTMLVideoElement>(null);
  const playbackVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);

  const [cameraStatus, setCameraStatus] = useState<
    'idle' | 'requesting' | 'active' | 'denied' | 'unsupported'
  >('idle');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>(
    settings.preferredFacing
  );
  const [durationSec, setDurationSec] = useState<2 | 3 | 5>(
    settings.defaultLiveDuration
  );
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordedMime, setRecordedMime] = useState<string>('video/webm');
  const [coverDataUrl, setCoverDataUrl] = useState<string | null>(null);
  const [coverProgress, setCoverProgress] = useState<number>(50);
  const [gifExporting, setGifExporting] = useState(false);
  const [gifError, setGifError] = useState<string | null>(null);

  const supportedMime = getSupportedRecorderMimeType();
  const recorderSupported = supportedMime !== null;

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);
      }
    };
  }, [recordedUrl]);

  const startCamera = async (targetFacing: 'user' | 'environment' = facingMode) => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('unsupported');
      setErrorMsg('Camera access is not supported in this browser.');
      return;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }

    setCameraStatus('requesting');
    setErrorMsg('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: targetFacing, width: { ideal: 1080 }, height: { ideal: 1440 } },
        audio: false,
      });
      streamRef.current = stream;
      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = stream;
        await liveVideoRef.current.play().catch(() => {});
      }
      setCameraStatus('active');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Camera access blocked';
      setCameraStatus(msg.toLowerCase().includes('denied') ? 'denied' : 'unsupported');
      setErrorMsg(
        'Camera permission is required for Live Booth motion capture. Check browser permissions or switch to Classic Booth for gallery upload.'
      );
    }
  };

  const captureStillFromElement = (
    videoEl: HTMLVideoElement | null,
    mirror = false
  ): string | null => {
    if (!videoEl || videoEl.videoWidth === 0) return null;
    const canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth;
    canvas.height = videoEl.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    if (mirror) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.92);
  };

  const startRecordingFlow = () => {
    if (cameraStatus !== 'active' || isRecording || countdown !== null) return;
    if (!recorderSupported || !streamRef.current) {
      // Fallback: still snapshot
      const still = captureStillFromElement(
        liveVideoRef.current,
        settings.mirrorFrontCamera && facingMode === 'user'
      );
      if (still) setCoverDataUrl(still);
      return;
    }

    let c = 3;
    setCountdown(c);
    const timer = window.setInterval(() => {
      c -= 1;
      if (c > 0) {
        setCountdown(c);
      } else {
        window.clearInterval(timer);
        setCountdown(null);
        beginMediaRecorder();
      }
    }, 1000);
  };

  const beginMediaRecorder = () => {
    if (!streamRef.current) return;
    const chunks: BlobPart[] = [];
    const options: MediaRecorderOptions =
      supportedMime && supportedMime.length > 0 ? { mimeType: supportedMime } : {};

    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(streamRef.current, options);
    } catch {
      recorder = new MediaRecorder(streamRef.current);
    }

    recorderRef.current = recorder;
    setRecordedMime(recorder.mimeType || 'video/webm');
    setIsRecording(true);
    setGifError(null);

    // Grab mid-clip still frame halfway through
    const stillTimer = window.setTimeout(() => {
      const still = captureStillFromElement(
        liveVideoRef.current,
        settings.mirrorFrontCamera && facingMode === 'user'
      );
      if (still) setCoverDataUrl(still);
    }, Math.round(durationSec * 500));

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = () => {
      window.clearTimeout(stillTimer);
      setIsRecording(false);
      const blob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
      const url = URL.createObjectURL(blob);
      setRecordedBlob(blob);
      setRecordedUrl(url);
    };

    recorder.start(200);
    window.setTimeout(() => {
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
    }, durationSec * 1000);
  };

  const handleScrubCoverFrame = async (pct: number) => {
    setCoverProgress(pct);
    const video = playbackVideoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    video.pause();
    video.currentTime = (pct / 100) * video.duration;
    await new Promise<void>((resolve) => {
      const onSeeked = () => {
        video.removeEventListener('seeked', onSeeked);
        resolve();
      };
      video.addEventListener('seeked', onSeeked);
      setTimeout(resolve, 200);
    });
    const frameUrl = captureStillFromElement(video, false);
    if (frameUrl) setCoverDataUrl(frameUrl);
  };

  const handleRetake = () => {
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedBlob(null);
    setRecordedUrl(null);
    setCoverDataUrl(null);
    setGifError(null);
  };

  const handleDownloadVideo = () => {
    if (!recordedBlob) return;
    const ext = recordedMime.includes('mp4') ? 'mp4' : 'webm';
    triggerBlobDownload(recordedBlob, `snapspace-live-${Date.now()}.${ext}`);
  };

  const handleDownloadGif = async () => {
    if (!recordedUrl) return;
    setGifExporting(true);
    setGifError(null);
    try {
      const gifBlob = await videoBlobToGif(recordedUrl, durationSec, 8, 360);
      triggerBlobDownload(gifBlob, `snapspace-live-${Date.now()}.gif`);
    } catch (err) {
      setGifError(
        err instanceof Error
          ? err.message
          : 'GIF export failed in this browser. Try downloading the video clip directly.'
      );
    } finally {
      setGifExporting(false);
    }
  };

  const handleDownloadStill = () => {
    if (!coverDataUrl) return;
    const a = document.createElement('a');
    a.href = coverDataUrl;
    a.download = `snapspace-still-${Date.now()}.jpg`;
    a.click();
  };

  const handleSendCoverToStudio = () => {
    if (!coverDataUrl) return;
    const img = new Image();
    img.onload = () => {
      onSaveStillPhoto(
        {
          id: uid('live'),
          dataUrl: coverDataUrl,
          width: img.naturalWidth || 900,
          height: img.naturalHeight || 1200,
          source: 'live-frame',
          createdAt: Date.now(),
          label: 'Live Booth Cover',
        },
        true
      );
    };
    img.src = coverDataUrl;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-24 md:pb-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E1DB] pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#202020]">
            Live Booth
          </h1>
          <p className="text-sm text-[#737373]">
            Record a short motion clip, pick your favorite cover frame, and export video, GIF, or still.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSwitchMode('classic-booth')}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E5E1DB] text-xs font-semibold text-[#202020] hover:bg-[#FAF8F5] transition-colors whitespace-nowrap"
        >
          Switch to Classic Booth
        </button>
      </div>

      {!recorderSupported && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          Your current browser does not expose MediaRecorder video encoding. You can still capture high-resolution still snapshots here or use Classic Booth.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live / Replay Stage */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-[#18181A] border border-[#E5E1DB] aspect-[3/4] sm:aspect-[4/3] flex items-center justify-center">
            {recordedUrl ? (
              <video
                ref={playbackVideoRef}
                src={recordedUrl}
                controls
                loop
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <video
                ref={liveVideoRef}
                autoPlay
                playsInline
                muted
                style={{
                  transform:
                    settings.mirrorFrontCamera && facingMode === 'user'
                      ? 'scaleX(-1)'
                      : undefined,
                }}
                className={`w-full h-full object-cover ${
                  cameraStatus === 'active' ? 'block' : 'hidden'
                }`}
              />
            )}

            {/* Real Live Recording Indicator (strictly during active recording) */}
            {isRecording && (
              <div className="absolute top-3 left-3 px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold flex items-center gap-2 z-20">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                <span>Recording {durationSec}s</span>
              </div>
            )}

            {countdown !== null && (
              <div className="absolute inset-0 bg-black/35 flex items-center justify-center z-20">
                <span className="font-display text-7xl font-bold text-white tabular-nums">
                  {countdown}
                </span>
              </div>
            )}

            {cameraStatus !== 'active' && !recordedUrl && (
              <div className="p-6 text-center max-w-md space-y-4 text-white">
                <div className="w-12 h-12 rounded-2xl bg-white/10 mx-auto flex items-center justify-center">
                  <Video className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display text-lg font-semibold">
                    Live Motion Camera
                  </h2>
                  <p className="text-xs text-white/75 leading-relaxed">
                    {errorMsg ||
                      'Live Booth only starts your camera and records when you tap Record. Nothing is saved unless you export or save.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startCamera(facingMode)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#202020] text-xs font-semibold hover:bg-[#F6F4F0]"
                >
                  Enable Live Camera
                </button>
              </div>
            )}

            {cameraStatus === 'active' && !recordedUrl && !isRecording && (
              <button
                type="button"
                onClick={() => {
                  const next = facingMode === 'user' ? 'environment' : 'user';
                  setFacingMode(next);
                  startCamera(next);
                }}
                aria-label="Switch front and rear camera"
                className="absolute top-3 right-3 min-h-[44px] min-w-[44px] rounded-xl bg-black/50 text-white flex items-center justify-center z-20"
              >
                <SwitchCamera className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Controls */}
          <div className="p-4 rounded-2xl bg-white border border-[#E5E1DB] space-y-4">
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-[#737373]">
                Motion Clip Duration
              </span>
              <div className="grid grid-cols-3 gap-2 p-1 bg-[#F6F4F0] rounded-xl">
                {([2, 3, 5] as const).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    disabled={isRecording}
                    onClick={() => setDurationSec(sec)}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                      durationSec === sec
                        ? 'bg-white text-[#202020] shadow-sm'
                        : 'text-[#737373]'
                    }`}
                  >
                    {sec} seconds
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {!recordedUrl ? (
                <button
                  type="button"
                  onClick={startRecordingFlow}
                  disabled={cameraStatus !== 'active' || isRecording || countdown !== null}
                  className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#202020] text-white text-sm font-semibold disabled:opacity-40 hover:bg-[#333333] inline-flex items-center justify-center gap-2"
                >
                  <Video className="w-4 h-4" />
                  {isRecording
                    ? 'Recording Motion...'
                    : `Capture ${durationSec}s Live Clip`}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRetake}
                  className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#F6F4F0] border border-[#E5E1DB] text-[#202020] text-sm font-semibold hover:bg-[#EAE6DF] inline-flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Retake Live Clip
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Cover Frame & Export Panel */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-[#E5E1DB] space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#202020]">
              Cover Frame &amp; Motion Export
            </h2>
            <p className="text-xs text-[#737373]">
              Extract a cover still and export motion or photo separately.
            </p>
          </div>

          {coverDataUrl ? (
            <div className="space-y-3">
              <div className="aspect-[3/4] max-h-64 mx-auto rounded-xl overflow-hidden border border-[#E5E1DB] bg-[#FAF8F5]">
                <img
                  src={coverDataUrl}
                  alt="Selected Live Booth cover frame"
                  className="w-full h-full object-cover"
                />
              </div>

              {recordedUrl && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-[#737373]">
                    <span>Scrub Cover Frame</span>
                    <span className="tabular-nums">{coverProgress}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={coverProgress}
                    onChange={(e) => handleScrubCoverFrame(Number(e.target.value))}
                    className="w-full accent-[#202020]"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="py-10 px-4 rounded-xl bg-[#FAF8F5] border border-dashed border-[#E5E1DB] text-center text-xs text-[#737373]">
              Capture a Live Clip to preview your cover frame and unlock Video, Animated GIF, and Still Image exports.
            </div>
          )}

          {gifError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {gifError}
            </div>
          )}

          <div className="space-y-2.5 pt-2 border-t border-[#E5E1DB]">
            <button
              type="button"
              onClick={handleSendCoverToStudio}
              disabled={!coverDataUrl}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#202020] text-white text-sm font-semibold disabled:opacity-40 hover:bg-[#333333] inline-flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" />
              Use Cover Frame in Studio
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleDownloadStill}
                disabled={!coverDataUrl}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F6F4F0] border border-[#E5E1DB] text-xs font-semibold text-[#202020] disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Still JPG
              </button>
              <button
                type="button"
                onClick={handleDownloadVideo}
                disabled={!recordedBlob}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F6F4F0] border border-[#E5E1DB] text-xs font-semibold text-[#202020] disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Video Clip
              </button>
              <button
                type="button"
                onClick={handleDownloadGif}
                disabled={!recordedUrl || gifExporting}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F6F4F0] border border-[#E5E1DB] text-xs font-semibold text-[#202020] disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
              >
                <Film className="w-3.5 h-3.5" />
                {gifExporting ? 'Encoding...' : 'Export GIF'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

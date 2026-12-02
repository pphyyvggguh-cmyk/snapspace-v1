import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  FlipHorizontal2,
  ImagePlus,
  RefreshCw,
  Sparkles,
  SwitchCamera,
  Trash2,
  Upload,
} from 'lucide-react';
import { SAMPLE_PHOTOS } from '../data/themes';
import { AppSettings, PhotoAsset, RouteId } from '../types/snapspace';
import { uid } from '../utils/projectFactory';

interface ClassicBoothViewProps {
  photos: PhotoAsset[];
  settings: AppSettings;
  onAddPhotos: (newPhotos: PhotoAsset[]) => void;
  onReplacePhotoAt: (index: number, photo: PhotoAsset) => void;
  onReorderPhotos: (fromIdx: number, toIdx: number) => void;
  onRemovePhoto: (id: string) => void;
  onProceedToStudio: () => void;
  onSwitchMode: (route: RouteId) => void;
}

export const ClassicBoothView: React.FC<ClassicBoothViewProps> = ({
  photos,
  settings,
  onAddPhotos,
  onReplacePhotoAt,
  onReorderPhotos,
  onRemovePhoto,
  onProceedToStudio,
  onSwitchMode,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [cameraStatus, setCameraStatus] = useState<
    'idle' | 'requesting' | 'active' | 'denied' | 'unsupported'
  >('idle');
  const [cameraError, setCameraError] = useState<string>('');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>(
    settings.preferredFacing
  );
  const [mirrored, setMirrored] = useState<boolean>(settings.mirrorFrontCamera);
  const [timerSec, setTimerSec] = useState<3 | 5 | 10>(settings.defaultTimer);
  const [poseCount, setPoseCount] = useState<1 | 2 | 3 | 4 | 6>(4);

  const [sessionActive, setSessionActive] = useState(false);
  const [currentPoseIndex, setCurrentPoseIndex] = useState(0);
  const [retakeTargetIndex, setRetakeTargetIndex] = useState<number | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashVisible, setFlashVisible] = useState(false);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopStream();
    };
  }, []);

  const startCamera = async (targetFacing: 'user' | 'environment' = facingMode) => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('unsupported');
      setCameraError(
        'This browser does not support live camera capture. You can upload photos from your gallery below.'
      );
      return;
    }

    stopStream();
    setCameraStatus('requesting');
    setCameraError('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: targetFacing,
          width: { ideal: 1440 },
          height: { ideal: 1920 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraStatus('active');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Camera permission denied.';
      if (
        msg.toLowerCase().includes('denied') ||
        msg.toLowerCase().includes('permission') ||
        msg.toLowerCase().includes('notallowed')
      ) {
        setCameraStatus('denied');
        setCameraError(
          'Camera access was blocked. Allow camera permission in your browser bar or upload photos from your device.'
        );
      } else {
        setCameraStatus('unsupported');
        setCameraError(
          `No accessible camera detected (${msg}). You can upload photos or try the sample pack.`
        );
      }
    }
  };

  const handleToggleFacing = () => {
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    if (cameraStatus === 'active') {
      startCamera(next);
    }
  };

  const captureFrameFromVideo = (): PhotoAsset | null => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return null;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (mirrored && facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    setFlashVisible(true);
    setTimeout(() => setFlashVisible(false), 180);

    return {
      id: uid('cam'),
      dataUrl: canvas.toDataURL('image/jpeg', 0.92),
      width: canvas.width,
      height: canvas.height,
      source: 'camera',
      createdAt: Date.now(),
      label: `Shot ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
    };
  };

  const runCountdownAndCapture = (
    poseIdx: number,
    totalPoses: number,
    isSingleRetake: boolean,
    replaceIdx: number | null
  ) => {
    let remaining = timerSec;
    setCountdown(remaining);

    const interval = window.setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        setCountdown(remaining);
      } else {
        window.clearInterval(interval);
        setCountdown(null);
        const shot = captureFrameFromVideo();
        if (shot) {
          if (isSingleRetake && replaceIdx !== null) {
            onReplacePhotoAt(replaceIdx, shot);
            setSessionActive(false);
            setRetakeTargetIndex(null);
            return;
          }
          onAddPhotos([shot]);
        }

        if (!isSingleRetake && poseIdx + 1 < totalPoses) {
          setCurrentPoseIndex(poseIdx + 1);
          setTimeout(() => {
            runCountdownAndCapture(poseIdx + 1, totalPoses, false, null);
          }, 700);
        } else {
          setSessionActive(false);
          setRetakeTargetIndex(null);
        }
      }
    }, 1000);
  };

  const handleStartCaptureSession = () => {
    if (cameraStatus !== 'active' || sessionActive) return;
    setSessionActive(true);
    setCurrentPoseIndex(0);
    setRetakeTargetIndex(null);
    runCountdownAndCapture(0, poseCount, false, null);
  };

  const handleInstantShutter = () => {
    if (cameraStatus !== 'active' || sessionActive) return;
    const shot = captureFrameFromVideo();
    if (shot) {
      if (retakeTargetIndex !== null) {
        onReplacePhotoAt(retakeTargetIndex, shot);
        setRetakeTargetIndex(null);
      } else {
        onAddPhotos([shot]);
      }
    }
  };

  const handleRetakeSingle = (index: number) => {
    if (cameraStatus !== 'active') {
      setRetakeTargetIndex(index);
      startCamera(facingMode);
      return;
    }
    setRetakeTargetIndex(index);
    setSessionActive(true);
    runCountdownAndCapture(0, 1, true, index);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const loaded: PhotoAsset[] = [];
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(file);
      });
      if (!dataUrl) continue;

      const dims = await new Promise<{ w: number; h: number }>((resolve) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => resolve({ w: 900, h: 1200 });
        img.src = dataUrl;
      });

      loaded.push({
        id: uid('upl'),
        dataUrl,
        width: dims.w,
        height: dims.h,
        source: 'upload',
        createdAt: Date.now(),
        label: file.name.replace(/\.[^.]+$/, ''),
      });
    }

    if (loaded.length > 0) {
      onAddPhotos(loaded);
    }
    e.target.value = '';
  };

  const handleLoadSamples = () => {
    onAddPhotos(SAMPLE_PHOTOS);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-24 md:pb-12 space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E1DB] pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#202020]">
            Classic Booth
          </h1>
          <p className="text-sm text-[#737373]">
            Capture timed multi-pose strips or upload photos directly from your gallery.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSwitchMode('live-booth')}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E5E1DB] text-xs font-semibold text-[#202020] hover:bg-[#FAF8F5] transition-colors whitespace-nowrap"
          >
            Switch to Live Booth
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Camera Stage */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-[#18181A] border border-[#E5E1DB] aspect-[3/4] sm:aspect-[4/3] flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                transform:
                  mirrored && facingMode === 'user' ? 'scaleX(-1)' : undefined,
              }}
              className={`w-full h-full object-cover ${
                cameraStatus === 'active' ? 'block' : 'hidden'
              }`}
            />

            {/* Flash overlay */}
            {flashVisible && (
              <div className="absolute inset-0 bg-white z-30 pointer-events-none" />
            )}

            {/* Countdown overlay */}
            {countdown !== null && (
              <div className="absolute inset-0 bg-black/35 flex flex-col items-center justify-center z-20 pointer-events-none">
                <span className="font-display text-7xl md:text-8xl font-bold text-white tabular-nums">
                  {countdown}
                </span>
                <span className="mt-2 text-sm font-medium text-white/90">
                  {retakeTargetIndex !== null
                    ? `Retaking Pose ${retakeTargetIndex + 1}`
                    : `Pose ${currentPoseIndex + 1} of ${poseCount}`}
                </span>
              </div>
            )}

            {/* Camera Idle / Permission / Error States */}
            {cameraStatus !== 'active' && (
              <div className="p-6 md:p-8 text-center max-w-md space-y-4 text-white">
                <div className="w-12 h-12 rounded-2xl bg-white/10 mx-auto flex items-center justify-center">
                  <Camera className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display text-lg font-semibold">
                    {cameraStatus === 'requesting'
                      ? 'Connecting Camera...'
                      : cameraStatus === 'denied'
                        ? 'Camera Permission Needed'
                        : cameraStatus === 'unsupported'
                          ? 'Camera Unavailable'
                          : 'Ready When You Are'}
                  </h2>
                  <p className="text-xs text-white/75 leading-relaxed">
                    {cameraError ||
                      'SNAPSPACE only requests camera access when you start the booth. Photos stay private on your device.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => startCamera(facingMode)}
                    disabled={cameraStatus === 'requesting'}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#202020] text-xs font-semibold hover:bg-[#F6F4F0] transition-colors"
                  >
                    {cameraStatus === 'denied' ? 'Retry Camera' : 'Enable Camera'}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/15 text-white text-xs font-semibold hover:bg-white/25 transition-colors inline-flex items-center gap-1.5"
                  >
                    <Upload className="w-4 h-4" />
                    Upload Photos
                  </button>
                </div>
              </div>
            )}

            {/* Active Camera Quick Controls Overlay */}
            {cameraStatus === 'active' && (
              <div className="absolute top-3 right-3 flex items-center gap-2 z-20">
                <button
                  type="button"
                  onClick={() => setMirrored((m) => !m)}
                  aria-label="Mirror camera preview"
                  className={`min-h-[44px] min-w-[44px] rounded-xl backdrop-blur-md flex items-center justify-center transition-colors ${
                    mirrored
                      ? 'bg-white text-[#202020]'
                      : 'bg-black/50 text-white'
                  }`}
                >
                  <FlipHorizontal2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleToggleFacing}
                  aria-label="Switch front and rear camera"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-black/50 text-white backdrop-blur-md flex items-center justify-center hover:bg-black/70 transition-colors"
                >
                  <SwitchCamera className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Booth Settings & Shutter Bar */}
          <div className="p-4 rounded-2xl bg-white border border-[#E5E1DB] space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Countdown Timer */}
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-[#737373]">
                  Countdown Timer
                </span>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F6F4F0] rounded-xl">
                  {([3, 5, 10] as const).map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setTimerSec(sec)}
                      className={`min-h-[40px] rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                        timerSec === sec
                          ? 'bg-white text-[#202020] shadow-sm'
                          : 'text-[#737373] hover:text-[#202020]'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              {/* Poses Selector */}
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-[#737373]">
                  Poses per Session
                </span>
                <div className="grid grid-cols-5 gap-1 p-1 bg-[#F6F4F0] rounded-xl">
                  {([1, 2, 3, 4, 6] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setPoseCount(cnt)}
                      className={`min-h-[40px] rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                        poseCount === cnt
                          ? 'bg-white text-[#202020] shadow-sm'
                          : 'text-[#737373] hover:text-[#202020]'
                      }`}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleStartCaptureSession}
                disabled={cameraStatus !== 'active' || sessionActive}
                className="flex-1 min-w-[180px] min-h-[48px] px-5 py-3 rounded-xl bg-[#202020] text-white text-sm font-semibold disabled:opacity-40 hover:bg-[#333333] transition-colors inline-flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4" />
                {sessionActive
                  ? 'Capturing Session...'
                  : `Start ${poseCount}-Pose Session`}
              </button>

              <button
                type="button"
                onClick={handleInstantShutter}
                disabled={cameraStatus !== 'active' || sessionActive}
                className="min-h-[48px] px-4 py-3 rounded-xl bg-[#F6F4F0] border border-[#E5E1DB] text-[#202020] text-xs font-semibold disabled:opacity-40 hover:bg-[#EAE6DF] transition-colors whitespace-nowrap"
              >
                Instant Snap
              </button>
            </div>
          </div>
        </div>

        {/* Captured & Uploaded Photo Tray */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-[#E5E1DB] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#202020]">
                Session Tray ({photos.length})
              </h2>
              <p className="text-xs text-[#737373]">
                Reorder, retake individual shots, or add from gallery.
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F4F0] border border-[#E5E1DB] text-xs font-semibold text-[#202020] hover:bg-[#EAE6DF] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ImagePlus className="w-4 h-4" />
              Add Photos
            </button>
          </div>

          {photos.length === 0 ? (
            <div className="py-10 px-4 rounded-xl bg-[#FAF8F5] border border-dashed border-[#E5E1DB] text-center space-y-3">
              <p className="text-sm font-medium text-[#202020]">
                No photos captured yet
              </p>
              <p className="text-xs text-[#737373] max-w-xs mx-auto">
                Take photos with your camera, upload from your device gallery, or load our studio sample pack to test layouts.
              </p>
              <button
                type="button"
                onClick={handleLoadSamples}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E5E1DB] text-xs font-semibold text-[#202020] hover:border-[#C4A574] inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C4A574]" />
                Load 4 Sample Photos
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 max-h-[460px] overflow-y-auto pr-1">
              {photos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="rounded-xl border border-[#E5E1DB] bg-[#FAF8F5] overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[3/4] bg-[#EAE6DF]">
                    <img
                      src={photo.dataUrl}
                      alt={photo.label || `Captured photo ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/65 text-white text-[10px] font-semibold tabular-nums">
                      #{idx + 1}
                    </span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-1 bg-white border-t border-[#E5E1DB]">
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() => idx > 0 && onReorderPhotos(idx, idx - 1)}
                        disabled={idx === 0}
                        aria-label={`Move photo ${idx + 1} earlier`}
                        className="min-h-[36px] min-w-[32px] flex items-center justify-center rounded text-[#737373] hover:text-[#202020] disabled:opacity-30"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          idx < photos.length - 1 && onReorderPhotos(idx, idx + 1)
                        }
                        disabled={idx === photos.length - 1}
                        aria-label={`Move photo ${idx + 1} later`}
                        className="min-h-[36px] min-w-[32px] flex items-center justify-center rounded text-[#737373] hover:text-[#202020] disabled:opacity-30"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() => handleRetakeSingle(idx)}
                        aria-label={`Retake photo ${idx + 1}`}
                        title="Retake this pose"
                        className="min-h-[36px] min-w-[32px] flex items-center justify-center rounded text-[#737373] hover:text-[#202020]"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemovePhoto(photo.id)}
                        aria-label={`Remove photo ${idx + 1}`}
                        className="min-h-[36px] min-w-[32px] flex items-center justify-center rounded text-[#737373] hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-[#E5E1DB] flex flex-col sm:flex-row gap-2.5">
            {photos.length > 0 && photos.length < 4 && (
              <button
                type="button"
                onClick={handleLoadSamples}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F6F4F0] text-xs font-semibold text-[#202020] hover:bg-[#EAE6DF]"
              >
                + Sample Fill
              </button>
            )}
            <button
              type="button"
              onClick={onProceedToStudio}
              disabled={photos.length === 0}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#202020] text-white text-sm font-semibold disabled:opacity-40 hover:bg-[#333333] transition-colors inline-flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              Open in Photo Editor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

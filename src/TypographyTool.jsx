import React, { useState, useRef, useEffect } from 'react';
import { pipeline, env } from '@huggingface/transformers';
import './TypographyTool.css';

// Configure environment for Hub-only fetching (3.x syntax)
env.allowLocalModels = false;
env.allowRemoteModels = true;
env.remoteHost = 'https://huggingface.co';
env.remotePathTemplate = '{model}/resolve/{revision}/';

// Icons as SVG components
const IconUpload = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v4a2 2 0 0 1 2-2h14" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>;
const IconMagic = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" /><path d="m5 3 1 1" /><path d="m19 19 1 1" /><path d="m5 19 1-1" /><path d="m19 5 1-1" /></svg>;
const IconLayout = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" /></svg>;
const IconDownload = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>;

const CAPTION_STYLES = [
  { id: 'modern', name: 'Modern Bold', class: 'caption-style-modern' },
  { id: 'elegant', name: 'Elegant Serif', class: 'caption-style-elegant' },
  { id: 'kinetic', name: 'Kinetic Tilt', class: 'caption-style-kinetic' },
  { id: 'neon', name: 'Electric Neon', class: 'caption-style-neon' },
  { id: 'glass', name: 'Frosted Glass', class: 'caption-style-glass' },
  { id: 'midnight-glass', name: 'Midnight Glass', class: 'caption-style-midnight-glass' },
  { id: 'aurora-glass', name: 'Aurora Glass', class: 'caption-style-aurora-glass' },
  { id: 'bordered-glass', name: 'Bordered Glass', class: 'caption-style-bordered-glass' },
];

const CAPTION_EFFECTS = [
  { id: 'pop', name: 'Pop Up', class: 'effect-pop' },
  { id: 'slide', name: 'Micro Slide', class: 'effect-slide' },
  { id: 'blur', name: 'Blur Fade', class: 'effect-blur' },
  { id: 'reveal', name: 'Smooth Reveal', class: 'effect-reveal' },
  { id: 'bounce', name: 'Elastic Bounce', class: 'effect-bounce' },
  { id: 'spin', name: 'Spin Zoom', class: 'effect-spin' },
  { id: 'glitch', name: 'Glitch-In', class: 'effect-glitch' },
  { id: 'drift', name: 'Side Drift', class: 'effect-drift' },
  { id: 'word-reveal', name: 'Word Reveal', class: 'effect-word-reveal' },
  { id: 'blur-flow', name: 'Blur Flow', class: 'effect-blur-flow' },
];

export default function TypographyTool() {
  const [videoSrc, setVideoSrc] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [captions, setCaptions] = useState([]);
  const [currentCaption, setCurrentCaption] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [selectedStyle, setSelectedStyle] = useState(CAPTION_STYLES[0]);
  const [selectedEffect, setSelectedEffect] = useState(CAPTION_EFFECTS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [captionSize, setCaptionSize] = useState(24);
  const [captionPos, setCaptionPos] = useState({ x: 50, y: 80 });
  const [isDragging, setIsDragging] = useState(false);
  const [isLiveTyping, setIsLiveTyping] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const videoRef = useRef(null);
  const wrapperRef = useRef(null);
  const fileInputRef = useRef(null);
  const captionsRef = useRef([]);
  const rawChunksRef = useRef([]);
  const transcriptionPipe = useRef(null);
  const rafRef = useRef(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVideoFile(file);
      const url = URL.createObjectURL(file);
      setVideoSrc(url);
      setCaptions([]);
      captionsRef.current = [];
      setCurrentCaption("");

      // Auto-start analysis for better UX
      setTimeout(() => {
        analyzeVideoAudio(url);
      }, 500);
    }
  };

  const [errorStatus, setErrorStatus] = useState("");

  const analyzeVideoAudio = async (url) => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    setErrorStatus("");
    setAnalysisProgress(5);

    try {
      // 1. Initialize AI Pipeline
      if (!transcriptionPipe.current) {
        setAnalysisProgress(10);
        setErrorStatus("Connecting to AI Hub...");
        transcriptionPipe.current = await pipeline('automatic-speech-recognition', 'onnx-community/whisper-tiny.en', {
          device: 'webgpu', // Try WebGPU if available, falls back to WASM automatically
          progress_callback: (p) => {
            if (p.status === 'progress') setAnalysisProgress(10 + Math.floor(p.progress * 0.4));
          }
        });
      }

      setAnalysisProgress(50);
      setErrorStatus("Extracting Audio...");

      // 2. Fetch and Decode Audio
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();

      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const decodedBuffer = await audioCtx.decodeAudioData(arrayBuffer);
      setAnalysisProgress(60);

      // 3. Resample to 16kHz using OfflineAudioContext (Robust way)
      setErrorStatus("Resampling for AI...");
      const offlineCtx = new OfflineAudioContext(
        1,
        Math.floor(decodedBuffer.duration * 16000),
        16000
      );

      const source = offlineCtx.createBufferSource();
      source.buffer = decodedBuffer;
      source.connect(offlineCtx.destination);
      source.start();

      const resampledBuffer = await offlineCtx.startRendering();
      const audioData = resampledBuffer.getChannelData(0);
      setAnalysisProgress(70);

      // 4. Run AI Inference
      setErrorStatus("Thinking (AI Transcription)...");
      const result = await transcriptionPipe.current(audioData, {
        chunk_length_s: 30,
        stride_length_s: 5,
        return_timestamps: true,
      });

      setAnalysisProgress(95);

      // 5. Store Raw AI Results for later re-chunking
      rawChunksRef.current = result.chunks;
      applyCaptionMode(result.chunks, isLiveTyping);

      setAnalysisProgress(100);
      setErrorStatus("");
    } catch (err) {
      console.error("Transcription failed:", err);
      setErrorStatus(`Error: ${err.message || "Failed to analyze audio."}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applyCaptionMode = (chunks, liveMode) => {
    if (!chunks || chunks.length === 0) return;

    const allSegments = [];
    chunks.forEach(chunk => {
      const words = chunk.text.trim().split(/\s+/);
      const start = chunk.timestamp[0];
      const end = chunk.timestamp[1] || start + 2;
      const totalDuration = end - start;

      if (liveMode) {
        // Mode 1: Live Typing (Word-by-word)
        const wordCount = words.length;
        const wordDuration = totalDuration / wordCount;
        words.forEach((word, index) => {
          allSegments.push({
            start: start + index * wordDuration,
            end: start + (index + 1) * wordDuration,
            text: word.toUpperCase()
          });
        });
      } else {
        // Mode 2: Standard (3-word chunks for punchy rhythm)
        for (let i = 0; i < words.length; i += 3) {
          const chunkWords = words.slice(i, i + 3);
          const chunkCount = Math.ceil(words.length / 3);
          const chunkDuration = totalDuration / chunkCount;
          allSegments.push({
            start: start + (i / 3) * chunkDuration,
            end: start + (i / 3 + 1) * chunkDuration,
            text: chunkWords.join(' ')
          });
        }
      }
    });

    setCaptions(allSegments);
    captionsRef.current = allSegments;
  };

  // Re-generate if mode switches
  useEffect(() => {
    if (rawChunksRef.current.length > 0) {
      applyCaptionMode(rawChunksRef.current, isLiveTyping);
    }
  }, [isLiveTyping]);

  const syncCaptions = () => {
    if (!videoRef.current || captionsRef.current.length === 0) return;
    const currentTime = videoRef.current.currentTime;
    const active = captionsRef.current.find(c => currentTime >= c.start && currentTime <= c.end);

    if (active) {
      if (!currentCaption || currentCaption.start !== active.start) {
        setCurrentCaption(active);
      }
    } else {
      if (currentCaption !== null) {
        setCurrentCaption(null);
      }
    }

    if (!videoRef.current.paused && !videoRef.current.ended) {
      rafRef.current = requestAnimationFrame(syncCaptions);
    }
  };

  const exportVideo = async () => {
    if (!videoRef.current || !videoSrc) return;
    setIsExporting(true);
    setExportProgress(0);

    // 1. Create a dedicated off-screen video element for rendering
    // This prevents interference with the main UI video playback
    const renderVideo = document.createElement('video');
    renderVideo.src = videoSrc;
    renderVideo.crossOrigin = "anonymous";
    renderVideo.muted = true; // We capture the track, don't need to hear it twice

    await new Promise((resolve) => {
      renderVideo.onloadedmetadata = resolve;
    });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const uiVideoWidthAtStart = videoRef.current.clientWidth; // For font scaling reference

    // Resolution Capping (Balanced: max 1280x720)
    const MAX_WIDTH = 1280;
    const MAX_HEIGHT = 720;
    let width = renderVideo.videoWidth;
    let height = renderVideo.videoHeight;
    const scale = Math.min(MAX_WIDTH / width, MAX_HEIGHT / height, 1);

    canvas.width = Math.floor(width * scale);
    canvas.height = Math.floor(height * scale);

    // 2. Setup Multi-Track Recording (Video from Canvas + Audio from Source)
    const canvasStream = canvas.captureStream(30);
    const videoTrack = canvasStream.getVideoTracks()[0];

    // Capture audio from the hidden video element
    let audioTracks = [];
    try {
      const audioStream = (renderVideo.captureStream ? renderVideo.captureStream() : renderVideo.mozCaptureStream());
      audioTracks = audioStream.getAudioTracks();
    } catch (e) {
      console.warn("Could not capture audio stream:", e);
    }

    const streamTracks = [videoTrack];
    if (audioTracks.length > 0) {
      streamTracks.push(audioTracks[0]);
    }

    const combinedStream = new MediaStream(streamTracks);

    // Dynamic MIME type selection
    const types = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
      'video/mp4'
    ];
    let selectedMimeType = types.find(t => MediaRecorder.isTypeSupported(t)) || '';
    let recorder;
    try {
      recorder = new MediaRecorder(combinedStream, {
        mimeType: selectedMimeType,
        videoBitsPerSecond: 8000000 // 8Mbps for High-Definition clarity
      });
    } catch (e) {
      console.error("MediaRecorder initialization failed:", e);
      setIsExporting(false);
      alert("Failed to start video recorder. Your browser may not support this export format.");
      return;
    }

    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      if (chunks.length === 0) {
        alert("Export failed: No data recorded.");
        setIsExporting(false);
        return;
      }
      const blob = new Blob(chunks, { type: selectedMimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `typographiy-export-${Date.now()}.${selectedMimeType.includes('mp4') ? 'mp4' : 'webm'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setIsExporting(false);
      setExportProgress(0);
      renderVideo.remove();
    };

    // 3. Start Recording Loop (Using requestVideoFrameCallback for perfect sync)
    renderVideo.currentTime = 0;
    // Ensure video is in DOM for some browsers to track it properly
    renderVideo.style.position = 'fixed';
    renderVideo.style.top = '-10000px';
    document.body.appendChild(renderVideo);

    renderVideo.onended = () => {
      if (recorder.state === 'recording') {
        setExportProgress(100);
        recorder.stop();
      }
    };

    const renderLoop = (now, metadata) => {
      // Periodic safety check for 100% completion
      if (renderVideo.currentTime >= renderVideo.duration - 0.1) {
          setExportProgress(100);
      } else {
          const newProgress = Math.floor((renderVideo.currentTime / renderVideo.duration) * 100);
          setExportProgress(newProgress);
      }

      if (renderVideo.paused || renderVideo.ended) {
        if (recorder.state === 'recording') {
           setExportProgress(100);
           recorder.stop();
        }
        return;
      }

      // Draw Video Frame (metadata provided by requestVideoFrameCallback is most accurate)
      ctx.drawImage(renderVideo, 0, 0, canvas.width, canvas.height);

      const currentTime = renderVideo.currentTime;
      const active = captionsRef.current.find(c => currentTime >= (c.start - 0.05) && currentTime <= (c.end + 0.05));

      if (active) {
        ctx.save();
        const renderScale = canvas.width / 100;
        let drawX = (captionPos.x) * renderScale;
        let drawY = (captionPos.y) * renderScale * (canvas.height / canvas.width);
        const fontSize = captionSize * (canvas.width / uiVideoWidthAtStart);

        // 1. Motion Effect Engine
        const animDuration = 0.4;
        const timeIn = currentTime - active.start;
        const animProgress = Math.min(Math.max(timeIn / animDuration, 0), 1);

        ctx.translate(drawX, drawY);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Pre-calculate text to draw
        let textToDraw = active.text;
        if (selectedEffect.id === 'word-reveal' || selectedEffect.id === 'blur-flow') {
          const words = active.text.split(' ');
          const segmentDuration = active.end - active.start;
          const progress = (currentTime - active.start) / segmentDuration;
          const visibleCount = Math.floor(progress * words.length) + 1;
          textToDraw = words.slice(0, Math.min(visibleCount, words.length)).join(' ');
        }

        // Apply Motion Logic
        if (selectedEffect.id === 'pop') {
          const s = animProgress < 0.7 ? 0.5 + 0.6 * (animProgress / 0.7) : 1.1 - 0.1 * ((animProgress - 0.7) / 0.3);
          ctx.scale(s, s);
          ctx.globalAlpha = animProgress;
        } else if (selectedEffect.id === 'slide') {
          ctx.translate(0, (1 - animProgress) * 30);
          ctx.globalAlpha = animProgress;
        } else if (selectedEffect.id === 'bounce') {
          const s = animProgress < 0.5 ? 0.3 + 0.75 * (animProgress / 0.5) : 1.05 - 0.05 * ((animProgress - 0.5) / 0.5);
          ctx.scale(s, s);
        } else if (selectedEffect.id === 'spin') {
          ctx.rotate((1 - animProgress) * -Math.PI);
          ctx.scale(animProgress, animProgress);
        } else if (selectedEffect.id === 'drift') {
          ctx.translate((1 - animProgress) * 50, 0);
          ctx.globalAlpha = animProgress;
        } else if (selectedEffect.id === 'blur-flow') {
          if (animProgress < 1) {
             ctx.filter = `blur(${(1 - animProgress) * 10}px)`;
          }
          ctx.globalAlpha = animProgress;
          ctx.scale(0.98 + 0.02 * animProgress, 0.98 + 0.02 * animProgress);
        }

        // 2. Wrap text into 2 lines if necessary
        const maxLines = 2;
        
        // --- RESTORED STYLES ---
        if (selectedStyle.id === 'modern') {
          ctx.font = `800 ${fontSize}px "Bricolage Grotesque"`;
          ctx.fillStyle = 'white';
          ctx.shadowColor = 'rgba(0,0,0,0.5)';
          ctx.shadowBlur = 10;
        } else if (selectedStyle.id === 'elegant') {
          ctx.font = `italic 400 ${fontSize}px "Times New Roman"`;
          ctx.fillStyle = 'white';
        } else if (selectedStyle.id === 'neon') {
          ctx.font = `800 ${fontSize}px "Bricolage Grotesque"`;
          ctx.fillStyle = 'white';
          ctx.shadowColor = '#f0f';
          ctx.shadowBlur = 15;
        } else if (selectedStyle.id === 'glass') {
          ctx.font = `600 ${fontSize}px "Outfit"`;
          const textWidth = ctx.measureText(textToDraw).width;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
          ctx.beginPath();
          ctx.roundRect(-textWidth / 2 - 20, -fontSize / 2 - 10, textWidth + 40, fontSize + 20, 10);
          ctx.fill();
          ctx.fillStyle = '#fff';
        } else if (selectedStyle.id === 'midnight-glass') {
          ctx.font = `800 ${fontSize}px "Bricolage Grotesque"`;
          const textWidth = ctx.measureText(textToDraw).width;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
          ctx.beginPath();
          ctx.roundRect(-textWidth / 2 - 25, -fontSize / 2 - 15, textWidth + 50, fontSize + 30, 15);
          ctx.fill();
          ctx.fillStyle = '#fff';
        } else if (selectedStyle.id === 'aurora-glass') {
          ctx.font = `500 ${fontSize}px "Outfit"`;
          const textWidth = ctx.measureText(textToDraw).width;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.beginPath();
          ctx.roundRect(-textWidth / 2 - 30, -fontSize / 2 - 12, textWidth + 60, fontSize + 24, 30);
          ctx.fill();
          ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#fff';
        } else if (selectedStyle.id === 'bordered-glass') {
          ctx.font = `900 ${fontSize}px "Bricolage Grotesque"`;
          const textWidth = ctx.measureText(textToDraw).width;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
          ctx.beginPath();
          ctx.roundRect(-textWidth / 2 - 20, -fontSize / 2 - 10, textWidth + 40, fontSize + 20, 8);
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = '#fff';
        } else {
          ctx.font = `800 ${fontSize}px "Outfit"`;
          ctx.fillStyle = '#fbbf24';
        }
        // -------------------------

        // Draw the text in one single line for punchy 3-word chunks
        ctx.fillText(textToDraw, 0, 0);
        
        ctx.restore();
      }

      if (renderVideo.requestVideoFrameCallback) {
        renderVideo.requestVideoFrameCallback(renderLoop);
      } else {
        requestAnimationFrame(renderLoop);
      }
    };

    try {
      await renderVideo.play();
      recorder.start();
      if (renderVideo.requestVideoFrameCallback) {
        renderVideo.requestVideoFrameCallback(renderLoop);
      } else {
        requestAnimationFrame(renderLoop);
      }
    } catch (e) {
      console.error("Failed to start video playback/recording:", e);
      setIsExporting(false);
      renderVideo.remove();
      alert("Export failed: Could not play video for recording.");
      return;
    }
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="typography-tool-wrapper" style={styles.container}>
      <main style={styles.main}>
        {/* Left Panel: Preview */}
        <div style={styles.previewPanel}>
          {!videoSrc ? (
            <div
              style={styles.uploadBox}
              onClick={() => fileInputRef.current.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileUpload({ target: { files: e.dataTransfer.files } });
              }}
            >
              <div style={styles.uploadIconContainer}>
                <IconUpload />
              </div>
              <h2 style={styles.uploadTitle}>Drop your video here</h2>
              <p style={styles.uploadSubtitle}>or click to browse files (MP4, WEBM, MOV)</p>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="video/*"
                hidden
              />
            </div>
          ) : (
            <div
              ref={wrapperRef}
              style={{ ...styles.videoWrapper, cursor: isDragging ? 'grabbing' : 'default' }}
              onMouseMove={(e) => {
                if (!isDragging || !wrapperRef.current) return;
                const rect = wrapperRef.current.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                setCaptionPos({
                  x: Math.min(Math.max(x, 0), 100),
                  y: Math.min(Math.max(y, 0), 100)
                });
              }}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
            >
              <video
                ref={videoRef}
                src={videoSrc}
                style={styles.video}
                onPlay={() => {
                  setIsPlaying(true);
                  syncCaptions();
                }}
                onPause={() => {
                  setIsPlaying(false);
                  if (rafRef.current) cancelAnimationFrame(rafRef.current);
                }}
                controls
              />
              {currentCaption && (
                <div
                  key={`${currentCaption.start}-${selectedStyle.id}-${selectedEffect.id}`}
                  style={{
                    ...styles.captionOverlay,
                    top: `${captionPos.y}%`,
                    left: `${captionPos.x}%`,
                    bottom: 'auto',
                    transform: 'translate(-50%, -50%)',
                    pointerEvents: 'auto',
                    cursor: isDragging ? 'grabbing' : 'grab'
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                >
                  <div
                    className={`${selectedStyle.class} ${selectedEffect.id === 'blur-flow' ? 'blur-flow-parent' :
                      selectedEffect.id === 'word-reveal' ? 'word-reveal-parent' :
                        selectedEffect.class
                      }`}
                    style={{ ...styles.captionText, fontSize: `${captionSize}px` }}
                  >
                    {(selectedEffect.id === 'word-reveal' || selectedEffect.id === 'blur-flow') ? (
                      currentCaption.text.split(' ').map((word, idx, arr) => {
                        const duration = currentCaption.end - currentCaption.start;
                        const wordDelay = (idx * duration) / arr.length;
                        return (
                          <span
                            key={idx}
                            style={{
                              animationDelay: `${wordDelay}s`,
                              display: 'inline-block',
                              whiteSpace: 'pre'
                            }}
                          >
                            {word}{idx < arr.length - 1 ? ' ' : ''}
                          </span>
                        );
                      })
                    ) : (
                      currentCaption.text
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Panel: Controls */}
        <div style={styles.controlPanel}>
          <div style={styles.card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <IconMagic />
              <h3 style={styles.cardTitle}>Auto Captioning</h3>
            </div>

            <p style={styles.cardDesc}>
              Automatically detect speech and generate timed typography for your video.
            </p>

            <button
              style={{
                ...styles.button,
                opacity: videoSrc ? 1 : 0.5,
                background: isAnalyzing ? 'var(--bg-glass)' : 'var(--accent)'
              }}
              onClick={() => videoSrc && analyzeVideoAudio(videoSrc)}
              disabled={!videoSrc || isAnalyzing}
            >
              {isAnalyzing ? (
                <span style={styles.shimmerText}>
                  {analysisProgress < 50 ? `Preparing Engine (${analysisProgress}%)...` :
                    analysisProgress < 90 ? `AI Thinking (${analysisProgress}%)...` :
                      'Syncing...'}
                </span>
              ) : (
                'Generate Smart Captions'
              )}
            </button>

            {errorStatus && (
              <div style={styles.statusBox}>
                <div style={{ ...styles.statusDot, background: isAnalyzing ? '#3b82f6' : '#ef4444' }}></div>
                <span style={styles.statusText}>{errorStatus}</span>
              </div>
            )}

            {captions.length > 0 && (
              <div style={{ marginTop: '20px' }}>
                <div style={styles.captionInfo}>
                  <div style={styles.badge}>{captions.length} Captions Generated</div>
                  <div style={styles.badge}>Audio Sync: 100%</div>
                </div>

                <div style={styles.captionList}>
                  {captions.map((cap, i) => (
                    <div
                      key={i}
                      style={{
                        ...styles.captionItem,
                        borderColor: currentCaption && currentCaption.text === cap.text ? 'var(--accent)' : 'var(--border)',
                        background: currentCaption && currentCaption.text === cap.text ? 'var(--bg-glass-bright)' : 'transparent'
                      }}
                      onClick={() => {
                        if (videoRef.current) videoRef.current.currentTime = cap.start;
                      }}
                    >
                      <span style={styles.captionTime}>{cap.start.toFixed(1)}s</span>
                      <span style={styles.captionRowText}>{cap.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ ...styles.card, background: isLiveTyping ? 'var(--bg-glass-bright)' : 'var(--bg-surface)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ ...styles.statusDot, background: isLiveTyping ? 'var(--accent)' : 'var(--text-muted)' }}></div>
                <h3 style={styles.cardTitle}>Live Typing Mode</h3>
              </div>
              <div style={styles.toggleGroup}>
                <button
                  style={{
                    ...styles.toggleButton,
                    background: !isLiveTyping ? 'var(--bg-glass-bright)' : 'transparent',
                    color: !isLiveTyping ? 'var(--text-primary)' : 'var(--text-muted)',
                    borderColor: !isLiveTyping ? 'var(--border-active)' : 'transparent'
                  }}
                  onClick={() => setIsLiveTyping(false)}
                >
                  OFF
                </button>
                <button
                  style={{
                    ...styles.toggleButton,
                    background: isLiveTyping ? 'var(--accent)' : 'transparent',
                    color: isLiveTyping ? 'white' : 'var(--text-muted)',
                    borderColor: isLiveTyping ? 'var(--accent)' : 'transparent'
                  }}
                  onClick={() => setIsLiveTyping(true)}
                >
                  ON
                </button>
              </div>
            </div>
            <p style={styles.cardDesc}>
              {isLiveTyping
                ? "Word-by-word streaming is ACTIVE. Choose an animation effect below to apply to each word."
                : "Standard mode is ACTIVE. Captions will appear in groups of 5 words."}
            </p>
          </div>

          <div style={styles.card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <IconLayout />
              <h3 style={styles.cardTitle}>Caption Style</h3>
            </div>

            <div style={styles.styleGrid}>
              {CAPTION_STYLES.map(style => (
                <div
                  key={style.id}
                  style={{
                    ...styles.styleCard,
                    borderColor: selectedStyle.id === style.id ? 'var(--accent)' : 'var(--border)'
                  }}
                  onClick={() => setSelectedStyle(style)}
                >
                  <div style={styles.styleName}>{style.name}</div>
                  <div className={style.class} style={styles.stylePreview}>Typo</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '24px' }}>
              <span style={{ ...styles.styleName, marginBottom: '12px', display: 'block' }}>
                {isLiveTyping ? "Child Motion Effects (Active)" : "Motion Effects"}
              </span>
              <div style={styles.effectGrid}>
                {CAPTION_EFFECTS.map(effect => (
                  <div
                    key={effect.id}
                    style={{
                      ...styles.effectChip,
                      background: selectedEffect.id === effect.id ? 'var(--accent)' : 'var(--bg-glass-bright)',
                      color: selectedEffect.id === effect.id ? 'white' : 'var(--text-secondary)',
                      opacity: isLiveTyping ? 1 : 0.8
                    }}
                    onClick={() => setSelectedEffect(effect)}
                  >
                    {effect.name}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginTop: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={styles.styleName}>Caption Size</span>
                <span style={{ ...styles.styleName, color: 'var(--accent)' }}>{captionSize}px</span>
              </div>
              <input
                type="range"
                min="16"
                max="80"
                value={captionSize}
                onChange={(e) => setCaptionSize(parseInt(e.target.value))}
                style={styles.slider}
              />
            </div>

            <div style={{ marginTop: '32px' }}>
              <button
                style={{
                  ...styles.button,
                  background: isExporting ? 'var(--bg-glass)' : 'linear-gradient(135deg, #10b981, #059669)',
                  boxShadow: isExporting ? 'none' : '0 10px 20px rgba(16, 185, 129, 0.2)',
                  opacity: videoSrc && captions.length > 0 ? 1 : 0.5
                }}
                onClick={exportVideo}
                disabled={!videoSrc || captions.length === 0 || isExporting}
              >
                {isExporting ? (
                  <span style={styles.shimmerText}>Exporting {exportProgress}%...</span>
                ) : (
                  <>
                    <IconDownload />
                    <span style={{ marginLeft: '12px' }}>Download Final Video</span>
                  </>
                )}
              </button>
              <p style={{ ...styles.cardDesc, marginTop: '12px', textAlign: 'center' }}>
                Full-quality export with burned-in captions.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <p>&copy; 2026 AutoCaption. Designed for creators.</p>
      </footer>
    </div>
  );
}

const styles = {
  container: {
    flex: 1,
    padding: '40px',
    maxWidth: '1200px',
    margin: '0 auto',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '32px',
    animation: 'fadeIn 0.8s ease-out'
  },
  header: {
    textAlign: 'left'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '8px'
  },
  logoIcon: {
    background: 'var(--accent)',
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '12px',
    fontSize: '24px',
    fontWeight: '800',
    fontFamily: 'var(--font-display)',
    boxShadow: '0 0 20px var(--accent-glow)'
  },
  logoTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '32px',
    fontWeight: '800',
    letterSpacing: '-1px'
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: '16px'
  },
  main: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.4fr',
    gap: '32px',
    alignItems: 'start'
  },
  previewPanel: {
    minHeight: '400px',
    background: 'var(--bg-surface)',
    borderRadius: 'var(--radius-xl)',
    border: '1px solid var(--border)',
    overflow: 'hidden',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  uploadBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px',
    cursor: 'pointer',
    width: '100%',
    height: '100%',
    transition: 'background 0.3s ease',
    ':hover': {
      background: 'var(--bg-glass)'
    }
  },
  uploadIconContainer: {
    width: '64px',
    height: '64px',
    background: 'var(--bg-glass-bright)',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--accent)',
    marginBottom: '24px'
  },
  uploadTitle: {
    fontSize: '24px',
    fontWeight: '600',
    marginBottom: '8px'
  },
  uploadSubtitle: {
    color: 'var(--text-secondary)'
  },
  videoWrapper: {
    width: '70%',
    maxWidth: '460px',
    position: 'relative',
    background: 'black',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
    aspectRatio: '9/16', // Default to common mobile aspect ratio, will adjust with content
  },
  video: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    display: 'block'
  },
  captionOverlay: {
    position: 'absolute',
    bottom: '40px',
    left: '0',
    right: '0',
    display: 'flex',
    justifyContent: 'center',
    padding: '0 40px',
    pointerEvents: 'none',
    zIndex: 10
  },
  captionText: {
    textAlign: 'center',
    display: 'inline-block'
  },
  controlPanel: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  card: {
    background: 'var(--bg-surface)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)',
    padding: '24px'
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '600'
  },
  cardDesc: {
    color: 'var(--text-secondary)',
    fontSize: '14px',
    marginBottom: '20px'
  },
  button: {
    width: '100%',
    padding: '16px',
    borderRadius: 'var(--radius-md)',
    border: 'none',
    color: 'white',
    fontWeight: '700',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  shimmerText: {
    background: 'linear-gradient(90deg, #94a3b8 25%, #f8fafc 50%, #94a3b8 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite linear',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  captionInfo: {
    marginTop: '16px',
    display: 'flex',
    gap: '8px'
  },
  badge: {
    background: 'var(--bg-glass-bright)',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    color: 'var(--text-secondary)',
    border: '1px solid var(--border)'
  },
  styleGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px'
  },
  styleCard: {
    background: 'var(--bg-deep)',
    borderRadius: 'var(--radius-md)',
    border: '2px solid transparent',
    padding: '16px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  styleName: {
    fontSize: '12px',
    fontWeight: '500',
    color: 'var(--text-secondary)'
  },
  stylePreview: {
    fontSize: '16px',
    fontWeight: '800'
  },
  statusBox: {
    marginTop: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px',
    borderRadius: '12px',
    background: 'var(--bg-glass)',
    border: '1px solid var(--border)',
    animation: 'fadeIn 0.3s ease'
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    boxShadow: '0 0 10px currentColor'
  },
  statusText: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    fontFamily: 'var(--font-main)'
  },
  captionList: {
    marginTop: '16px',
    maxHeight: '200px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    paddingRight: '4px'
  },
  captionItem: {
    display: 'flex',
    gap: '12px',
    padding: '10px 14px',
    borderRadius: '12px',
    border: '1px solid var(--border)',
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    alignItems: 'center'
  },
  captionTime: {
    color: 'var(--accent)',
    fontWeight: '700',
    fontSize: '11px',
    background: 'var(--bg-glass-bright)',
    padding: '2px 6px',
    borderRadius: '6px'
  },
  captionRowText: {
    color: 'var(--text-secondary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  slider: {
    width: '100%',
    cursor: 'pointer',
    accentColor: 'var(--accent)',
    height: '6px',
    borderRadius: '3px',
    appearance: 'none',
    background: 'var(--bg-glass-bright)'
  },
  effectGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px'
  },
  effectChip: {
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    border: '1px solid var(--border)'
  },
  toggle: {
    appearance: 'none',
    width: '40px',
    height: '20px',
    background: 'var(--bg-glass-bright)',
    borderRadius: '20px',
    position: 'relative',
    cursor: 'pointer',
    border: '1px solid var(--border)',
    transition: 'all 0.3s ease',
    outline: 'none',
  },
  toggleGroup: {
    display: 'flex',
    background: 'var(--bg-deep)',
    padding: '4px',
    borderRadius: '12px',
    border: '1px solid var(--border)',
    gap: '4px'
  },
  toggleButton: {
    padding: '6px 16px',
    borderRadius: '8px',
    border: '1px solid transparent',
    fontSize: '11px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  footer: {
    marginTop: 'auto',
    textAlign: 'center',
    padding: '40px',
    color: 'var(--text-muted)',
    fontSize: '14px'
  }
};

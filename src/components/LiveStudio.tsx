import React, { useRef, useState } from 'react';

const ENV_API = import.meta.env.VITE_API_URL || 'https://facevision-ai-17wp.onrender.com';
const API_BASE =
  window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? '/api'
    : ENV_API;

type TabMode = 'image' | 'webcam' | 'video';

interface PredictionResult {
  face_detected?: boolean;
  predictions?: {
    age?: number;
    gender?: { label: string; confidence: number };
    ethnicity?: { label: string; confidence: number };
  };
  age?: number;
  gender?: { label: string; confidence: number } | string;
  ethnicity?: { label: string; confidence: number } | string;
}

interface VideoFrameResult {
  frame?: number;
  timestamp?: number | string;
  predictions?: PredictionResult['predictions'];
  age?: number;
  gender?: { label: string } | string;
  ethnicity?: { label: string } | string;
}

export const LiveStudio: React.FC = () => {
  const [tab, setTab] = useState<TabMode>('image');
  const [statusLabel, setStatusLabel] = useState('Ready');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [videoFrames, setVideoFrames] = useState<VideoFrameResult[] | null>(null);

  // Image state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Webcam state
  const [webcamActive, setWebcamActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Video state
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (file: File) => {
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError(null);
  };

  const runImagePredict = async () => {
    if (!imageFile) return;
    setLoading(true);
    setStatusLabel('Predicting…');
    setError(null);
    setVideoFrames(null);
    try {
      const formData = new FormData();
      formData.append('file', imageFile);
      const res = await fetch(`${API_BASE}/predict`, { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || `API error (${res.status})`);
      setResult(data);
      setStatusLabel('Complete');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach FaceVision AI backend.');
      setStatusLabel('Error');
    } finally {
      setLoading(false);
    }
  };

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setWebcamActive(true);
      setError(null);
    } catch {
      setError('Camera access denied or unavailable.');
    }
  };

  const stopWebcam = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setWebcamActive(false);
  };

  const captureWebcam = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      setLoading(true);
      setStatusLabel('Predicting frame…');
      setError(null);
      setVideoFrames(null);
      try {
        const formData = new FormData();
        formData.append('file', blob, 'frame.jpg');
        const res = await fetch(`${API_BASE}/predict-live`, { method: 'POST', body: formData });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || `API error (${res.status})`);
        setResult(data);
        setStatusLabel('Complete');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Webcam prediction failed.');
        setStatusLabel('Error');
      } finally {
        setLoading(false);
      }
    }, 'image/jpeg');
  };

  const runVideoPredict = async () => {
    if (!videoFile) return;
    setLoading(true);
    setStatusLabel('Analyzing video…');
    setError(null);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append('file', videoFile);
      const res = await fetch(`${API_BASE}/predict-video`, { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || `API error (${res.status})`);
      setVideoFrames(data.frames || data.results || []);
      setStatusLabel('Complete');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video analysis failed.');
      setStatusLabel('Error');
    } finally {
      setLoading(false);
    }
  };

  const preds = result?.predictions || result;
  const ageVal = preds?.age;
  const genderLabel =
    typeof preds?.gender === 'object' ? preds.gender?.label : preds?.gender ?? '—';
  const genderConf =
    typeof preds?.gender === 'object' && preds.gender?.confidence != null
      ? Math.round(preds.gender.confidence * 100)
      : null;
  const ethLabel =
    typeof preds?.ethnicity === 'object' ? preds.ethnicity?.label : preds?.ethnicity ?? '—';
  const ethConf =
    typeof preds?.ethnicity === 'object' && preds.ethnicity?.confidence != null
      ? Math.round(preds.ethnicity.confidence * 100)
      : null;

  return (
    <div className="showcase-frame" id="studio">
      <div className="showcase-chrome">
        <div className="chrome-dots">
          <span />
          <span />
          <span />
        </div>
        <div className="chrome-url">facevision-ai-17wp.onrender.com/predict</div>
        <div className="studio-tabs">
          {(['image', 'webcam', 'video'] as TabMode[]).map((m) => (
            <button
              key={m}
              className={`tab-btn ${tab === m ? 'active' : ''}`}
              onClick={() => setTab(m)}
            >
              {m === 'image' ? 'Image' : m === 'webcam' ? 'Webcam' : 'Video'}
            </button>
          ))}
        </div>
      </div>

      <div className="studio-grid">
        <div className="studio-input-panel">
          {tab === 'image' && (
            <>
              <div
                className="dropzone"
                onClick={() => imageInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files[0]) handleImageSelect(e.dataTransfer.files[0]);
                }}
              >
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={(e) => e.target.files?.[0] && handleImageSelect(e.target.files[0])}
                />
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="preview-media" />
                ) : (
                  <div className="dropzone-empty">
                    <div className="dropzone-icon">↑</div>
                    <p className="dropzone-title">Drop a facial image, or click to browse</p>
                    <p className="dropzone-hint">JPEG, PNG, WEBP · Max 10 MB</p>
                  </div>
                )}
              </div>
              <div className="studio-controls">
                <button
                  className="btn btn-primary"
                  disabled={!imageFile || loading}
                  onClick={runImagePredict}
                >
                  {loading ? 'Predicting…' : 'Run Prediction'}
                </button>
                {imageFile && (
                  <button
                    className="btn btn-secondary"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>
            </>
          )}

          {tab === 'webcam' && (
            <>
              <div className="webcam-box">
                <video
                  ref={videoRef}
                  className={`preview-media ${webcamActive ? '' : 'hidden'}`}
                  autoPlay
                  playsInline
                  muted
                />
                <canvas ref={canvasRef} hidden />
                {!webcamActive && (
                  <div className="dropzone-empty">
                    <div className="dropzone-icon">◉</div>
                    <p className="dropzone-title">Camera is off</p>
                    <p className="dropzone-hint">Capture live frames for /predict-live</p>
                  </div>
                )}
              </div>
              <div className="studio-controls">
                {!webcamActive ? (
                  <button className="btn btn-primary" onClick={startWebcam}>
                    Start Camera
                  </button>
                ) : (
                  <>
                    <button className="btn btn-primary" disabled={loading} onClick={captureWebcam}>
                      Capture &amp; Predict
                    </button>
                    <button className="btn btn-secondary" onClick={stopWebcam}>
                      Stop
                    </button>
                  </>
                )}
              </div>
            </>
          )}

          {tab === 'video' && (
            <>
              <div className="dropzone" onClick={() => videoInputRef.current?.click()}>
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setVideoFile(f);
                      setVideoPreview(URL.createObjectURL(f));
                    }
                  }}
                />
                {videoPreview ? (
                  <video src={videoPreview} className="preview-media" controls muted />
                ) : (
                  <div className="dropzone-empty">
                    <div className="dropzone-icon">▶</div>
                    <p className="dropzone-title">Drop a video file, or click to browse</p>
                    <p className="dropzone-hint">MP4, WEBM, MOV · Sampled at 1 FPS</p>
                  </div>
                )}
              </div>
              <div className="studio-controls">
                <button
                  className="btn btn-primary"
                  disabled={!videoFile || loading}
                  onClick={runVideoPredict}
                >
                  {loading ? 'Analyzing…' : 'Analyze Video'}
                </button>
              </div>
            </>
          )}
        </div>

        <div className="studio-output-panel">
          <div className="output-header">
            <span className="label-md">Model Estimates</span>
            <span className="chip">{statusLabel}</span>
          </div>

          {error && <div className="output-error">{error}</div>}

          {!result && !videoFrames && !error && (
            <div className="output-placeholder">
              <p>Upload an image, capture a webcam frame, or analyze a video to inspect live predictions.</p>
              <p className="caption-sm">Render Free tier may take about a minute to wake on the first request.</p>
            </div>
          )}

          {result && (
            <div className="output-results">
              <div className="result-card">
                <span className="result-label">Estimated Age</span>
                <span className="result-value">
                  {typeof ageVal === 'number' ? `${Math.round(ageVal)} yrs` : '—'}
                </span>
                <span className="result-sub">Regression head · Linear</span>
              </div>

              <div className="result-card">
                <div className="result-row">
                  <span className="result-label">Gender</span>
                  <span className="result-conf">{genderConf != null ? `${genderConf}%` : '—'}</span>
                </div>
                <span className="result-value">{genderLabel}</span>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${genderConf ?? 0}%` }} />
                </div>
              </div>

              <div className="result-card">
                <div className="result-row">
                  <span className="result-label">Ethnicity</span>
                  <span className="result-conf">{ethConf != null ? `${ethConf}%` : '—'}</span>
                </div>
                <span className="result-value">{ethLabel}</span>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${ethConf ?? 0}%` }} />
                </div>
              </div>
            </div>
          )}

          {videoFrames && (
            <div className="output-video-results">
              {videoFrames.length === 0 ? (
                <p className="caption-sm">Video processed with no frames returned.</p>
              ) : (
                videoFrames.map((f, i) => (
                  <div key={i} className="video-frame-item">
                    <span>
                      Frame {f.frame ?? i + 1} ({f.timestamp ?? '—'}s)
                    </span>
                    <strong>
                      Age {Math.round(f.predictions?.age ?? f.age ?? 0)} ·{' '}
                      {typeof f.predictions?.gender === 'object'
                        ? f.predictions.gender.label
                        : typeof f.gender === 'object'
                        ? f.gender.label
                        : f.gender ?? '—'}
                    </strong>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { LiveStudio } from './components/LiveStudio';
import { TECHNICAL_DOCS, LEGAL_DOCS, DocSection } from './data/docs';

const ENV_API = import.meta.env.VITE_API_URL || 'https://facevision-ai-17wp.onrender.com';
const API_BASE =
  window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? '/api'
    : ENV_API;

const FAQS = [
  {
    q: 'How accurate is FaceVision AI?',
    a: 'On the UTKFace test set (2,371 images), V2 achieves 6.46 years Age MAE, 86% Gender accuracy, and 72% Ethnicity accuracy. Predictions are statistical estimates, not verified facts.',
  },
  {
    q: 'Why does the first API request take ~30 seconds?',
    a: 'The backend is hosted on Render Free tier, which spins down after inactivity. The first request can take about a minute while it wakes; once awake, inference via LiteRT (~24 MiB) responds in under a second.',
  },
  {
    q: 'Are my uploaded photos or webcam frames stored?',
    a: 'No. Images and video frames are processed in memory to return JSON predictions and are never permanently stored.',
  },
  {
    q: 'Can I self-host the model and FastAPI backend?',
    a: 'Yes! The entire project is MIT-licensed. Clone the GitHub repo, run Docker Compose, or deploy directly to Render using render.yaml.',
  },
];

export default function App() {
  const [apiStatus, setApiStatus] = useState<'waking' | 'online' | 'offline'>('waking');
  const [activeDoc, setActiveDoc] = useState<DocSection | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    category: 'General Question',
    message: '',
  });
  const [pageView, setPageView] = useState<'home' | 'studio'>(() =>
    window.location.hash === '#/studio' ? 'studio' : 'home'
  );

  useEffect(() => {
    let cancelled = false;
    let controller: AbortController | undefined;
    let requestTimeout: number | undefined;

    const checkAPI = async () => {
      for (let attempt = 0; attempt < 7; attempt += 1) {
        if (cancelled) return;

        controller = new AbortController();
        requestTimeout = window.setTimeout(() => controller?.abort(), 10_000);
        try {
          const res = await fetch(`${API_BASE}/health`, { signal: controller.signal });
          if (!res.ok) throw new Error(`API health check failed (${res.status})`);
          if (!cancelled) setApiStatus('online');
          return;
        } catch {
          if (attempt === 6) break;
          await new Promise((resolve) => window.setTimeout(resolve, 5_000));
        } finally {
          if (requestTimeout !== undefined) window.clearTimeout(requestTimeout);
        }
      }

      if (!cancelled) setApiStatus('offline');
    };

    void checkAPI();
    return () => {
      cancelled = true;
      controller?.abort();
      if (requestTimeout !== undefined) window.clearTimeout(requestTimeout);
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setPageView(window.location.hash === '#/studio' ? 'studio' : 'home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pageView]);

  const openStudio = () => {
    window.location.hash = '#/studio';
    setPageView('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openHome = (sectionId?: string) => {
    window.location.hash = sectionId ? `#${sectionId}` : '#';
    setPageView('home');
    if (sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="page">
      {/* Clean Top Header */}
      <header className={`navbar ${pageView === 'studio' ? 'navbar-dark-text' : ''}`}>
        <div className="container navbar-inner">
          <button className="brand btn-reset" onClick={() => openHome('hero')}>
            <span className="brand-dot" />
            <span>FaceVision AI</span>
          </button>

          <div className="nav-actions">
            <div className="api-pill" title="Backend API status">
              <span className={`status-dot ${apiStatus}`} />
              <span>
                {apiStatus === 'online'
                  ? 'API Online'
                  : apiStatus === 'waking'
                  ? 'Waking API…'
                  : 'API Sleeping'}
              </span>
            </div>
            {pageView === 'studio' ? (
              <button className="btn btn-secondary btn-sm" onClick={() => openHome()}>
                ← Back to Home
              </button>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={openStudio}>
                Launch Studio
              </button>
            )}
          </div>
        </div>
      </header>

      {pageView === 'studio' ? (
        <main className="studio-page-wrap">
          <video className="hero-bg-video" autoPlay muted loop playsInline preload="auto">
            <source src="/assets/motionsites-bg.mp4" type="video/mp4" />
          </video>
          <div className="studio-bg-scrim" />
          <div className="container studio-page-inner">
            <div className="studio-page-header center-text">
              <h1 className="hero-title" style={{ fontSize: 'clamp(36px, 5vw, 56px)', marginTop: 8, color: '#141414' }}>
                FaceVision Live Studio
              </h1>
            </div>
            <LiveStudio />
          </div>
        </main>
      ) : (
        <>
          {/* Top Hero Section with Background Video on Top */}
          <section className="hero-wrapper" id="hero">
            <video className="hero-bg-video" autoPlay muted loop playsInline preload="auto">
              <source src="/assets/hero-bg.mp4" type="video/mp4" />
            </video>
            <div className="hero-scrim" />

            <div className="container hero-inner">
              <h1 className="hero-title reveal">
                One <span className="inline-badge">FV</span> face.
                <br />
                Three <span className="inline-badge dark">AI</span> model
                <br />
                estimates <span className="inline-badge accent">3×</span> that work.
              </h1>
              <p className="hero-subtitle reveal">
                ResNet50 Multi-Task Learning for Age Estimation, Gender Classification, and
                Ethnicity Prediction — served via FastAPI &amp; LiteRT.
              </p>
              <div className="hero-cta reveal">
                <button className="btn btn-primary" onClick={openStudio}>
                  Launch Live Studio →
                </button>
                <a
                  href="https://github.com/vinaysingh-05/FaceVision-AI"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  View on GitHub ↗
                </a>
              </div>

              <div className="logo-strip reveal">
                <p className="logo-strip-label">Powered by industry-standard AI</p>
                <div className="logo-marquee">
                  <div className="logo-marquee-track">
                    {[0, 1].map((dup) => (
                      <div key={dup} className="logo-row" aria-hidden={dup === 1}>
                        <span className="tech-logo tf">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="#FF6F00"><path d="M12 2L3 7v10l9 5 9-5V7l-9-5zm0 2.3L18.6 8 12 11.7 5.4 8 12 4.3z"/></svg>
                          TensorFlow
                        </span>
                        <span className="tech-logo rn">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366F1" strokeWidth="2.2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
                          ResNet50
                        </span>
                        <span className="tech-logo fa">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="#009688"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>
                          FastAPI
                        </span>
                        <span className="tech-logo cv">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="2.2"><circle cx="12" cy="7" r="3.5" stroke="#EF4444"/><circle cx="7" cy="16" r="3.5" stroke="#22C55E"/><circle cx="17" cy="16" r="3.5" stroke="#3B82F6"/></svg>
                          OpenCV
                        </span>
                        <span className="tech-logo lt">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4285F4" strokeWidth="2.2"><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/></svg>
                          LiteRT
                        </span>
                        <span className="tech-logo hf">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFD21E" stroke="#141414" strokeWidth="1.5"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8 14s1.5 2 4 2 4-2 4-2"/></svg>
                          Hugging Face
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Whole-screen background video after upper hero */}
          <div className="landing-body-wrap">
            <video className="body-fixed-video" autoPlay muted loop playsInline preload="auto">
              <source src="/assets/motionsites-bg.mp4" type="video/mp4" />
            </video>
            <div className="body-fixed-scrim" />
            <div className="landing-body-inner">

          {/* Clean Original AI Scan Video Section */}
          <section className="section" id="features">
            <div className="container split-grid">
              <div className="reveal">
                <span className="chip">Real-Time Detection</span>
                <h2 className="section-title-left" style={{ marginTop: 14 }}>
                  Stand in frame.
                  <br />
                  AI scans &amp; predicts.
                </h2>
                <p className="section-desc">
                  OpenCV Haar Cascade locates the largest face, applies 15% bounding-box padding,
                  and feeds a <code>224×224</code> crop into the shared ResNet50 backbone.
                </p>
                <div className="scan-stats">
                  <div className="scan-stat-pill">Age: Regression (MAE 6.46 yrs)</div>
                  <div className="scan-stat-pill">Gender: Binary Sigmoid</div>
                  <div className="scan-stat-pill">Ethnicity: 5-Class Softmax</div>
                </div>
                <div style={{ marginTop: 24 }}>
                  <button className="btn btn-primary" onClick={openStudio}>
                    Test With Your Camera →
                  </button>
                </div>
              </div>

              <div className="scan-video-card reveal">
                <video className="scan-video" autoPlay muted loop playsInline preload="auto">
                  <source src="/assets/ai-scan.mp4" type="video/mp4" />
                </video>
              </div>
            </div>
          </section>

          {/* Expanded 4-Step Architecture Pipeline */}
          <section className="section section-alt" id="architecture">
            <div className="container">
              <div className="center-text reveal" style={{ marginBottom: 48 }}>
                <span className="chip">System Architecture</span>
                <h2 className="section-title-center" style={{ marginTop: 14, marginBottom: 12 }}>
                  From raw pixels
                  <br />
                  to three predictions.
                </h2>
                <p className="section-desc" style={{ maxWidth: 620, margin: '0 auto' }}>
                  One shared ResNet50 backbone extracts facial features and branches into three
                  specialized output heads — served via LiteRT &amp; FastAPI.
                </p>
              </div>

              <div className="arch-grid">
                <div className="arch-card reveal">
                  <div className="arch-card-top">
                    <span className="step-num">01 / INGEST &amp; CROP</span>
                    <span className="arch-tool-tag">OpenCV · Pillow</span>
                  </div>
                  <h3>Face Detection</h3>
                  <p>EXIF orientation fix, RGB conversion, and Haar Cascade largest-face crop with 15% bounding-box padding.</p>
                  <div className="arch-spec">Input → Cropped Face ROI</div>
                </div>

                <div className="arch-card reveal">
                  <div className="arch-card-top">
                    <span className="step-num">02 / NORMALIZE</span>
                    <span className="arch-tool-tag">NumPy · Keras</span>
                  </div>
                  <h3>Preprocessing</h3>
                  <p>Resized to 224×224×3 and normalized with Caffe-style ResNet50 <code>preprocess_input</code> (no /255.0).</p>
                  <div className="arch-spec">Tensor: (None, 224, 224, 3)</div>
                </div>

                <div className="arch-card reveal">
                  <div className="arch-card-top">
                    <span className="step-num">03 / BACKBONE</span>
                    <span className="arch-tool-tag">ResNet50 · TensorFlow</span>
                  </div>
                  <h3>Shared Feature Extractor</h3>
                  <p>ImageNet-pretrained 50-layer CNN with Global Average Pooling, Dense(512), BatchNorm, and Dropout(0.35).</p>
                  <div className="arch-spec">7×7×2048 → 2048 → 512</div>
                </div>

                <div className="arch-card reveal">
                  <div className="arch-card-top">
                    <span className="step-num">04 / SERVING</span>
                    <span className="arch-tool-tag">LiteRT · FastAPI · HF</span>
                  </div>
                  <h3>Multi-Task Heads</h3>
                  <p>Three parallel Dense(128) branches predict Age (Linear), Gender (Sigmoid), and 5 Ethnicity classes (Softmax).</p>
                  <div className="arch-spec">~24 MiB TFLite · &lt;1s</div>
                </div>
              </div>

              <div className="arch-heads-bar reveal">
                <div className="arch-head-pill">
                  <strong>Age Head</strong>
                  <span>Dense(1) · Linear · Huber Loss</span>
                </div>
                <div className="arch-head-pill">
                  <strong>Gender Head</strong>
                  <span>Dense(1) · Sigmoid · Binary CE</span>
                </div>
                <div className="arch-head-pill">
                  <strong>Ethnicity Head</strong>
                  <span>Dense(5) · Softmax · Sparse CE</span>
                </div>
              </div>
            </div>
          </section>

          {/* 6-Card Bento Grid */}
          <section className="section">
            <div className="container">
              <h2 className="section-title-center reveal">
                One pipeline
                <br />
                for all your needs.
              </h2>
              <div className="bento-grid">
                <div className="bento-card reveal">
                  <span className="chip">Regression</span>
                  <h3>Age Estimation</h3>
                  <p>Dense(1) linear head trained with Huber loss. V2 achieves 6.46 years MAE.</p>
                </div>
                <div className="bento-card reveal">
                  <span className="chip">Binary</span>
                  <h3>Gender Classification</h3>
                  <p>Dense(1) sigmoid head predicting Male / Female with confidence score.</p>
                </div>
                <div className="bento-card reveal">
                  <span className="chip">5-Class</span>
                  <h3>Ethnicity Prediction</h3>
                  <p>Dense(5) softmax head across White, Black, Asian, Indian, and Others.</p>
                </div>
                <div className="bento-card reveal">
                  <span className="chip">OpenCV</span>
                  <h3>Haar Face Crop</h3>
                  <p>EXIF orientation fix, largest-face detection, and 15% bounding-box padding.</p>
                </div>
                <div className="bento-card reveal">
                  <span className="chip">1 FPS</span>
                  <h3>Video Analysis</h3>
                  <p>Samples uploaded MP4/WEBM videos frame-by-frame via /predict-video.</p>
                </div>
                <div className="bento-card reveal">
                  <span className="chip">Real-time</span>
                  <h3>Live Webcam</h3>
                  <p>Supports instant snapshot (/predict-live) and WebSocket (/ws/live) streaming.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Developers / API Section */}
          <section className="section section-alt" id="developers">
            <div className="container split-grid">
              <div className="reveal">
                <h2 className="section-title-left">
                  Give your apps
                  <br />
                  access to FaceVision.
                </h2>
                <p className="section-desc">
                  Lightweight LiteRT inference (~24 MiB) hosted on Render, downloading weights from
                  Hugging Face Hub at startup.
                </p>
                <div className="hero-cta" style={{ justifyContent: 'flex-start', marginTop: 24 }}>
                  <a
                    href="https://facevision-ai-17wp.onrender.com/docs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                  >
                    Explore Swagger Docs ↗
                  </a>
                </div>
              </div>
              <div className="api-code-card reveal">
                <div className="api-endpoint-row"><code>GET /health</code><span>Model &amp; API status</span></div>
                <div className="api-endpoint-row"><code>POST /predict</code><span>Single image inference</span></div>
                <div className="api-endpoint-row"><code>POST /predict-video</code><span>Sampled video frames</span></div>
                <div className="api-endpoint-row"><code>POST /predict-live</code><span>Webcam frame snapshot</span></div>
                <div className="api-endpoint-row"><code>WS /ws/live</code><span>Continuous stream</span></div>
              </div>
            </div>
          </section>

          {/* Packages / Deployment Tiers */}
          <section className="section" id="packages">
            <div className="container">
              <h2 className="section-title-center reveal">Packages &amp; Deployment</h2>
              <div className="bento-grid">
                <div className="bento-card reveal">
                  <span className="chip">Open Source</span>
                  <h3>MIT Repository</h3>
                  <p>Full training notebooks, FastAPI backend, and React frontend on GitHub.</p>
                  <div style={{ marginTop: 16 }}>
                    <a href="https://github.com/vinaysingh-05/FaceVision-AI" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      Clone Repo ↗
                    </a>
                  </div>
                </div>
                <div className="bento-card reveal" style={{ borderColor: 'var(--primary)' }}>
                  <span className="chip">Live API</span>
                  <h3>Render + LiteRT</h3>
                  <p>Hosted 24 MiB TFLite model with /predict, /predict-video, and /ws/live.</p>
                  <div style={{ marginTop: 16 }}>
                    <button className="btn btn-primary btn-sm" onClick={openStudio}>Try Live Studio →</button>
                  </div>
                </div>
                <div className="bento-card reveal">
                  <span className="chip">Weights</span>
                  <h3>Hugging Face Hub</h3>
                  <p>Download both facevision_v2_final.keras and facevision_v2_lite.tflite.</p>
                  <div style={{ marginTop: 16 }}>
                    <a href="https://huggingface.co/vinayk2005/FaceVision-AI" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      View Model ↗
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Help / FAQ Accordion */}
          <section className="section section-alt" id="help">
            <div className="container" style={{ maxWidth: 800 }}>
              <h2 className="section-title-center reveal">Help &amp; FAQ</h2>
              <div className="faq-list">
                {FAQS.map((item, idx) => (
                  <div key={idx} className="faq-item reveal">
                    <button
                      className="faq-question"
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    >
                      <span>{item.q}</span>
                      <span>{openFaq === idx ? '−' : '+'}</span>
                    </button>
                    {openFaq === idx && <p className="faq-answer">{item.a}</p>}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Project Details & Benchmarks */}
          <section className="section" id="project-details">
            <div className="container">
              <h2 className="section-title-center reveal">
                Project Details &amp;
                <br />
                Model Benchmarks
              </h2>
              <div className="details-grid">
                <div className="bento-card reveal">
                  <span className="chip">Dataset</span>
                  <h3>UTKFace (~23,708)</h3>
                  <p>Cleaned single-folder split (~18,966 train / ~2,371 val / ~2,371 test) preventing duplicate leakage.</p>
                </div>
                <div className="bento-card reveal">
                  <span className="chip">Backbone</span>
                  <h3>ResNet50 MTL</h3>
                  <p>ImageNet-pretrained CNN with Global Average Pooling, Dense(512), and 3 specialized output heads.</p>
                </div>
                <div className="bento-card reveal">
                  <span className="chip">V2 Metrics</span>
                  <h3>6.46 yrs Age MAE</h3>
                  <p>Two-stage fine-tuning with Huber loss achieves 0.7788 R², 86% Gender, and 72% Ethnicity accuracy.</p>
                </div>
              </div>

              <div className="pred-gallery">
                <div className="pred-card reveal">
                  <img src="/assets/pred-1.jpg" alt="Prediction example 1: Age ~67, Male, White" />
                  <div className="pred-caption">Age: ~67 yrs · Male (99.9%) · White (98.9%)</div>
                </div>
                <div className="pred-card reveal">
                  <img src="/assets/pred-2.jpg" alt="Prediction example 2: Age ~32, Female, Asian" />
                  <div className="pred-caption">Age: ~32 yrs · Female (99.5%) · Asian (98.8%)</div>
                </div>
                <div className="pred-card reveal">
                  <img src="/assets/pred-3.jpg" alt="Prediction example 3: Age ~17, Male, Indian" />
                  <div className="pred-caption">Age: ~17 yrs · Male (99.6%) · Indian (27.1%)</div>
                </div>
              </div>
            </div>
          </section>

          {/* About Section */}
          <section className="section" id="about">
            <div className="container narrow-left reveal">
              <span className="chip">About the Project</span>
              <h2 className="editorial-heading" style={{ marginTop: 14 }}>
                Built to bridge research notebooks and real-world products.
              </h2>
              <p className="editorial-sub">
                Created by <strong>Vinay Kumar</strong> using the UTKFace dataset (~23,708 images),
                ResNet50 Multi-Task Learning, FastAPI, and LiteRT.
              </p>
              <div className="callout" style={{ marginTop: 28 }}>
                <strong>Responsible AI:</strong> Age, gender, and ethnicity outputs are statistical
                estimates, not verified facts. Do not use for identity verification, hiring, or
                high-impact decisions.
              </div>
            </div>
          </section>

          {/* Contact / Help Center Section */}
          <section className="section contact-section" id="contact">
            <div className="container split-grid">
              <div className="reveal">
                <span className="contact-eyebrow">05 / HELP CENTER</span>
                <h2 className="contact-title">
                  Let’s solve it
                  <br />
                  together.
                </h2>
                <p className="contact-desc">
                  Tell us what you’re building or where you’re stuck. This form opens your email
                  client with the message prefilled.
                </p>
                <a href="mailto:vk8964210@gmail.com" className="contact-mail-link">
                  vk8964210@gmail.com ↗
                </a>
              </div>

              <form
                className="contact-form-card reveal"
                onSubmit={(e) => {
                  e.preventDefault();
                  const sub = encodeURIComponent(`[${contactForm.category}] ${contactForm.subject || 'FaceVision AI Inquiry'}`);
                  const body = encodeURIComponent(
                    `Name: ${contactForm.name}\nEmail: ${contactForm.email}\n\n${contactForm.message}`
                  );
                  window.location.href = `mailto:vk8964210@gmail.com?subject=${sub}&body=${body}`;
                }}
              >
                <div className="form-row-2">
                  <label className="form-field">
                    <span>Name</span>
                    <input
                      type="text"
                      placeholder="Your name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    />
                  </label>
                  <label className="form-field">
                    <span>Email</span>
                    <input
                      type="email"
                      placeholder="you@company.com"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    />
                  </label>
                </div>
                <label className="form-field">
                  <span>Subject</span>
                  <input
                    type="text"
                    placeholder="How can we help?"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  />
                </label>
                <label className="form-field">
                  <span>Issue category</span>
                  <select
                    value={contactForm.category}
                    onChange={(e) => setContactForm({ ...contactForm, category: e.target.value })}
                  >
                    <option>General Question</option>
                    <option>API / LiteRT Integration</option>
                    <option>Model / Dataset Feedback</option>
                    <option>Bug Report</option>
                  </select>
                </label>
                <label className="form-field">
                  <span>Message</span>
                  <textarea
                    rows={4}
                    placeholder="Share the details…"
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  />
                </label>
                <button type="submit" className="btn btn-light-solid">
                  Prepare support email ↗
                </button>
              </form>
            </div>
          </section>

            </div>
          </div>

          {/* Bottom macOS Dock Navbar */}
          <nav className="mac-dock-bottom" aria-label="Floating navigation">
            <button className="mac-dock-item" onClick={() => openHome('hero')}>Home</button>
            <button className="mac-dock-item" onClick={() => openHome('features')}>Features</button>
            <button className="mac-dock-item" onClick={() => openHome('architecture')}>Architecture</button>
            <button className="mac-dock-item" onClick={() => openHome('packages')}>Packages</button>
            <button className="mac-dock-item" onClick={() => openHome('contact')}>Contact</button>
            <button className="mac-dock-cta" onClick={openStudio}>Live Studio →</button>
          </nav>
        </>
      )}

      {/* Footer: Minimal white bar on Live Studio, Full dark footer on Landing Page */}
      {pageView === 'studio' ? (
        <footer className="footer-minimal">
          <div className="container footer-minimal-inner">
            <span>© 2026 FaceVision AI · Vinay Kumar</span>
          </div>
        </footer>
      ) : (
        <footer className="footer-dark">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="brand" style={{ color: '#FFFFFF' }}>
                <span className="brand-dot" style={{ background: '#FFFFFF' }} />
                <span>FaceVision AI</span>
              </div>
              <p className="footer-tagline">
                One face. Three model estimates. Built with ResNet50, LiteRT, OpenCV, and FastAPI.
              </p>
            </div>

            <div>
              <h4 className="footer-heading">Technical Deep-Dives</h4>
              <ul className="footer-links">
                {Object.entries(TECHNICAL_DOCS).map(([key, doc]) => (
                  <li key={key}>
                    <button className="doc-link" onClick={() => setActiveDoc(doc)}>
                      {doc.title.split(' — ')[0]}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="footer-heading">Project &amp; Legal</h4>
              <ul className="footer-links">
                <li><a href="https://github.com/vinaysingh-05/FaceVision-AI" target="_blank" rel="noopener noreferrer">GitHub Repository ↗</a></li>
                <li><a href="https://facevision-ai-17wp.onrender.com/docs" target="_blank" rel="noopener noreferrer">Live FastAPI Docs ↗</a></li>
                <li><a href="https://huggingface.co/vinayk2005/FaceVision-AI" target="_blank" rel="noopener noreferrer">Hugging Face Model ↗</a></li>
                <li><button className="doc-link" onClick={() => setActiveDoc(LEGAL_DOCS.terms)}>Terms &amp; Conditions</button></li>
                <li><button className="doc-link" onClick={() => setActiveDoc(LEGAL_DOCS.privacy)}>Privacy Policy</button></li>
              </ul>
            </div>

            <div>
              <h4 className="footer-heading">Developer</h4>
              <ul className="footer-links">
                <li><a href="mailto:vk8964210@gmail.com">vk8964210@gmail.com</a></li>
                <li><a href="https://www.linkedin.com/in/vinay-kumar0805/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></li>
                <li><a href="https://github.com/vinaysingh-05" target="_blank" rel="noopener noreferrer">GitHub Profile ↗</a></li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 FaceVision AI · Vinay Kumar</span>
          </div>
        </div>
      </footer>
      )}

      {/* Documentation / Legal Modal */}
      {activeDoc && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setActiveDoc(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{activeDoc.title}</h3>
              <button className="modal-close" onClick={() => setActiveDoc(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p>{activeDoc.summary}</p>
              <ul>
                {activeDoc.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
              {activeDoc.code && <pre>{activeDoc.code}</pre>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

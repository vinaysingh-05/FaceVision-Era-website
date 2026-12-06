const API_BASE = "https://facevision-ai-17wp.onrender.com";

// Elements
const statusDot = document.getElementById("api-status-dot");
const statusText = document.getElementById("api-status-text");
const inferenceBadge = document.getElementById("inference-badge");
const outputPlaceholder = document.getElementById("output-placeholder");
const outputResults = document.getElementById("output-results");
const outputVideoResults = document.getElementById("output-video-results");
const outputError = document.getElementById("output-error");

// Check API Health
async function checkHealth() {
  statusDot.className = "status-dot waking";
  statusText.textContent = "Waking API…";
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (res.ok) {
      statusDot.className = "status-dot online";
      statusText.textContent = "API Online";
    } else {
      throw new Error(`HTTP ${res.status}`);
    }
  } catch {
    statusDot.className = "status-dot offline";
    statusText.textContent = "API Sleeping / Offline";
  }
}
checkHealth();

// Scroll Reveal & Counter Animation
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        const counter = entry.target.querySelector("[data-count]");
        if (counter && !counter.dataset.animated) {
          counter.dataset.animated = "true";
          animateCount(counter, parseInt(counter.dataset.count, 10));
        }
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

function animateCount(el, target) {
  const duration = 1200;
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    el.textContent = Math.floor(progress * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Tabs
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    document.querySelectorAll(".tab-pane").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    document.getElementById(`pane-${btn.dataset.tab}`).classList.add("active");
  });
});

// Output Helpers
function setLoading(isLoading, label = "Running…") {
  inferenceBadge.textContent = isLoading ? label : "Ready";
  if (isLoading) {
    outputError.classList.add("hidden");
  }
}

function showError(msg) {
  outputPlaceholder.classList.add("hidden");
  outputResults.classList.add("hidden");
  outputVideoResults.classList.add("hidden");
  outputError.textContent = msg;
  outputError.classList.remove("hidden");
  inferenceBadge.textContent = "Error";
}

function renderPrediction(data) {
  const preds = data.predictions || data;
  outputPlaceholder.classList.add("hidden");
  outputVideoResults.classList.add("hidden");
  outputError.classList.add("hidden");
  outputResults.classList.remove("hidden");

  const age = preds.age ?? "—";
  document.getElementById("res-age").textContent = typeof age === "number" ? `${Math.round(age)} yrs` : age;

  const genderLabel = preds.gender?.label ?? preds.gender ?? "—";
  const genderConf = preds.gender?.confidence != null ? Math.round(preds.gender.confidence * 100) : null;
  document.getElementById("res-gender").textContent = genderLabel;
  document.getElementById("res-gender-conf").textContent = genderConf != null ? `${genderConf}%` : "—";
  document.getElementById("res-gender-bar").style.width = genderConf != null ? `${genderConf}%` : "0%";

  const ethLabel = preds.ethnicity?.label ?? preds.ethnicity ?? "—";
  const ethConf = preds.ethnicity?.confidence != null ? Math.round(preds.ethnicity.confidence * 100) : null;
  document.getElementById("res-eth").textContent = ethLabel;
  document.getElementById("res-eth-conf").textContent = ethConf != null ? `${ethConf}%` : "—";
  document.getElementById("res-eth-bar").style.width = ethConf != null ? `${ethConf}%` : "0%";

  const faceDetected = data.face_detected !== undefined ? `Face detected: ${data.face_detected}` : "";
  document.getElementById("res-meta").textContent = faceDetected;
  inferenceBadge.textContent = "Complete";
}

// 1. Image Upload Mode
const imageDropzone = document.getElementById("image-dropzone");
const imageInput = document.getElementById("image-input");
const imagePreview = document.getElementById("image-preview");
const imageEmpty = document.getElementById("image-empty");
const predictImageBtn = document.getElementById("predict-image-btn");
const clearImageBtn = document.getElementById("clear-image-btn");
let selectedImageFile = null;

imageDropzone.addEventListener("click", () => imageInput.click());
imageDropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  imageDropzone.classList.add("dragover");
});
imageDropzone.addEventListener("dragleave", () => imageDropzone.classList.remove("dragover"));
imageDropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  imageDropzone.classList.remove("dragover");
  if (e.dataTransfer.files[0]) handleImageSelect(e.dataTransfer.files[0]);
});
imageInput.addEventListener("change", (e) => {
  if (e.target.files[0]) handleImageSelect(e.target.files[0]);
});

function handleImageSelect(file) {
  selectedImageFile = file;
  imagePreview.src = URL.createObjectURL(file);
  imagePreview.classList.remove("hidden");
  imageEmpty.classList.add("hidden");
  predictImageBtn.disabled = false;
  clearImageBtn.hidden = false;
}

clearImageBtn.addEventListener("click", () => {
  selectedImageFile = null;
  imageInput.value = "";
  imagePreview.classList.add("hidden");
  imageEmpty.classList.remove("hidden");
  predictImageBtn.disabled = true;
  clearImageBtn.hidden = true;
});

predictImageBtn.addEventListener("click", async () => {
  if (!selectedImageFile) return;
  setLoading(true, "Predicting…");
  predictImageBtn.disabled = true;
  try {
    const formData = new FormData();
    formData.append("file", selectedImageFile);
    const res = await fetch(`${API_BASE}/predict`, { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || `API error (${res.status})`);
    renderPrediction(data);
  } catch (err) {
    showError(err.message || "Failed to reach FaceVision AI backend.");
  } finally {
    predictImageBtn.disabled = false;
  }
});

// 2. Live Webcam Mode
const webcamVideo = document.getElementById("webcam-video");
const webcamCanvas = document.getElementById("webcam-canvas");
const webcamEmpty = document.getElementById("webcam-empty");
const startWebcamBtn = document.getElementById("start-webcam-btn");
const captureWebcamBtn = document.getElementById("capture-webcam-btn");
const stopWebcamBtn = document.getElementById("stop-webcam-btn");
let webcamStream = null;

startWebcamBtn.addEventListener("click", async () => {
  try {
    webcamStream = await navigator.mediaDevices.getUserMedia({ video: true });
    webcamVideo.srcObject = webcamStream;
    webcamVideo.classList.remove("hidden");
    webcamEmpty.classList.add("hidden");
    startWebcamBtn.hidden = true;
    captureWebcamBtn.disabled = false;
    stopWebcamBtn.hidden = false;
  } catch {
    showError("Camera access denied or unavailable.");
  }
});

stopWebcamBtn.addEventListener("click", () => {
  if (webcamStream) {
    webcamStream.getTracks().forEach((t) => t.stop());
    webcamStream = null;
  }
  webcamVideo.classList.add("hidden");
  webcamEmpty.classList.remove("hidden");
  startWebcamBtn.hidden = false;
  captureWebcamBtn.disabled = true;
  stopWebcamBtn.hidden = true;
});

captureWebcamBtn.addEventListener("click", () => {
  if (!webcamStream) return;
  webcamCanvas.width = webcamVideo.videoWidth;
  webcamCanvas.height = webcamVideo.videoHeight;
  webcamCanvas.getContext("2d").drawImage(webcamVideo, 0, 0);
  webcamCanvas.toBlob(async (blob) => {
    setLoading(true, "Predicting frame…");
    try {
      const formData = new FormData();
      formData.append("file", blob, "frame.jpg");
      const res = await fetch(`${API_BASE}/predict-live`, { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || `API error (${res.status})`);
      renderPrediction(data);
    } catch (err) {
      showError(err.message || "Webcam prediction failed.");
    }
  }, "image/jpeg");
});

// 3. Video Analysis Mode
const videoDropzone = document.getElementById("video-dropzone");
const videoInput = document.getElementById("video-input");
const videoPreview = document.getElementById("video-preview");
const videoEmpty = document.getElementById("video-empty");
const predictVideoBtn = document.getElementById("predict-video-btn");
const clearVideoBtn = document.getElementById("clear-video-btn");
let selectedVideoFile = null;

videoDropzone.addEventListener("click", () => videoInput.click());
videoInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  selectedVideoFile = file;
  videoPreview.src = URL.createObjectURL(file);
  videoPreview.classList.remove("hidden");
  videoEmpty.classList.add("hidden");
  predictVideoBtn.disabled = false;
  clearVideoBtn.hidden = false;
});

clearVideoBtn.addEventListener("click", () => {
  selectedVideoFile = null;
  videoInput.value = "";
  videoPreview.classList.add("hidden");
  videoEmpty.classList.remove("hidden");
  predictVideoBtn.disabled = true;
  clearVideoBtn.hidden = true;
});

predictVideoBtn.addEventListener("click", async () => {
  if (!selectedVideoFile) return;
  setLoading(true, "Analyzing video…");
  predictVideoBtn.disabled = true;
  try {
    const formData = new FormData();
    formData.append("file", selectedVideoFile);
    const res = await fetch(`${API_BASE}/predict-video`, { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || `API error (${res.status})`);
    outputPlaceholder.classList.add("hidden");
    outputResults.classList.add("hidden");
    outputError.classList.add("hidden");
    outputVideoResults.classList.remove("hidden");

    const frames = data.frames || data.results || [];
    if (!frames.length) {
      outputVideoResults.innerHTML = `<p class="caption-sm">Video processed. Response: <code>${JSON.stringify(data).slice(0, 200)}</code></p>`;
    } else {
      outputVideoResults.innerHTML = frames
        .map(
          (f, i) => `
          <div class="video-frame-item">
            <span>Frame ${f.frame ?? i + 1} (${f.timestamp ?? "—"}s)</span>
            <strong>Age ${Math.round(f.predictions?.age ?? f.age ?? 0)} · ${f.predictions?.gender?.label ?? f.gender ?? "—"} · ${f.predictions?.ethnicity?.label ?? f.ethnicity ?? "—"}</strong>
          </div>`
        )
        .join("");
    }
    inferenceBadge.textContent = "Complete";
  } catch (err) {
    showError(err.message || "Video analysis failed.");
  } finally {
    predictVideoBtn.disabled = false;
  }
});

// Technical Deep-Dive Modal
const DOCS = {
  architecture: {
    title: "Model Architecture — ResNet50 Multi-Task Learning",
    html: `
      <p>FaceVision AI uses an ImageNet-pretrained <strong>ResNet50</strong> backbone (<code>include_top=False</code>) with Global Average Pooling to extract a 2048-dimensional facial representation.</p>
      <h4>Shared &amp; Task-Specific Heads (V2)</h4>
      <ul>
        <li><strong>Shared Layer:</strong> Dense(512) → BatchNormalization → Dropout(0.35)</li>
        <li><strong>Age Head:</strong> Dense(128) → Dense(1, activation='linear') for continuous regression</li>
        <li><strong>Gender Head:</strong> Dense(128) → Dense(1, activation='sigmoid') for binary classification</li>
        <li><strong>Ethnicity Head:</strong> Dense(128) → Dense(5, activation='softmax') for 5-class classification</li>
      </ul>
      <pre>Input (224×224×3) → ResNet50 → GAP → Dense(512) → [Age, Gender, Ethnicity]</pre>
    `,
  },
  dataset: {
    title: "UTKFace Dataset & Splits",
    html: `
      <p>Trained on <strong>UTKFace</strong> (~23,708 unique facial images) with annotations parsed from filenames: <code>[age]_[gender]_[ethnicity]_[timestamp].jpg</code>.</p>
      <h4>Label Mapping</h4>
      <ul>
        <li><strong>Gender:</strong> 0 = Male, 1 = Female</li>
        <li><strong>Ethnicity:</strong> 0 = White, 1 = Black, 2 = Asian, 3 = Indian, 4 = Others</li>
      </ul>
      <h4>Splits</h4>
      <ul>
        <li><strong>V1:</strong> 12,000 images (9,600 train / 1,200 val / 1,200 test)</li>
        <li><strong>V2:</strong> ~23,708 images (~18,966 train / ~2,371 val / ~2,371 test) from the main UTKFace folder to prevent duplicate leakage.</li>
      </ul>
    `,
  },
  training: {
    title: "Training Pipeline (V1 vs V2)",
    html: `
      <p>V2 uses a two-stage training strategy on Kaggle GPU:</p>
      <ul>
        <li><strong>Stage 1 (Feature Extraction):</strong> ResNet50 backbone frozen; only shared layers and task heads trained.</li>
        <li><strong>Stage 2 (Fine-Tuning):</strong> Last 40 ResNet50 layers unfrozen (BatchNorm kept frozen) with <code>Adam(learning_rate=2e-5)</code>.</li>
        <li><strong>Losses &amp; Weights:</strong> Age = Huber(delta=5.0, weight=0.15), Gender = Binary Crossentropy (1.5), Ethnicity = Sparse Categorical Crossentropy (1.5).</li>
        <li><strong>Augmentation:</strong> GPU-side RandomFlip, RandomRotation(0.05), RandomZoom(0.08), RandomContrast(0.1).</li>
      </ul>
    `,
  },
  preprocessing: {
    title: "Preprocessing & Haar Cascade",
    html: `
      <p>Every image or video frame passes through a strict preprocessing pipeline matching training:</p>
      <ul>
        <li>EXIF orientation correction &amp; RGB conversion.</li>
        <li>OpenCV Haar Cascade (<code>haarcascade_frontalface_default.xml</code>) detects faces, selects the largest face, and adds 15% padding.</li>
        <li>Resized to <code>224 × 224</code> and normalized with Caffe-style ResNet50 <code>preprocess_input</code> (no <code>/255.0</code> scaling).</li>
      </ul>
    `,
  },
  backend: {
    title: "FastAPI, LiteRT & Endpoints",
    html: `
      <p>The backend downloads <code>facevision_v2_lite.tflite</code> (~24 MiB) from Hugging Face (<code>vinayk2005/FaceVision-AI</code>) at startup and runs inference via LiteRT without TensorFlow.</p>
      <h4>Endpoints</h4>
      <ul>
        <li><code>GET /health</code> — API &amp; model status</li>
        <li><code>GET /model-info</code> — Architecture metadata</li>
        <li><code>POST /predict</code> — Single image (JPEG/PNG/WEBP, max 10 MB)</li>
        <li><code>POST /predict-video</code> — Sampled video frames (1 FPS, max 50 MB)</li>
        <li><code>POST /predict-live</code> &amp; <code>WS /ws/live</code> — Live webcam frames</li>
      </ul>
    `,
  },
  responsible: {
    title: "Responsible AI & Limitations",
    html: `
      <ul>
        <li>Age, gender, and ethnicity outputs are statistical estimates from UTKFace labels, not verified facts.</li>
        <li>In V2 evaluation, the <code>Others</code> ethnicity class had 7% recall, and gender recall differed (Male 96%, Female 76%).</li>
        <li>Lighting, pose, occlusion, and Haar Cascade crop quality affect predictions.</li>
        <li><strong>Do not use</strong> for identity verification, hiring, access control, or high-impact decisions.</li>
      </ul>
    `,
  },
};

const modal = document.getElementById("doc-modal");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const modalClose = document.getElementById("modal-close");

document.querySelectorAll(".doc-link").forEach((btn) => {
  btn.addEventListener("click", () => {
    const doc = DOCS[btn.dataset.doc];
    if (!doc) return;
    modalTitle.textContent = doc.title;
    modalBody.innerHTML = doc.html;
    modal.classList.remove("hidden");
  });
});

modalClose.addEventListener("click", () => modal.classList.add("hidden"));
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.add("hidden");
});

<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Inter&weight=700&size=34&duration=3000&pause=1000&color=141414&center=true&vCenter=true&width=720&lines=FaceVision+AI+%E2%80%94+Web+Studio;One+Face.+Three+Model+Estimates.;ResNet50+Multi-Task+Learning+%2B+LiteRT" alt="FaceVision AI Typing Banner" />

  <p>
    <strong>End-to-end computer vision web application</strong> predicting <strong>Age</strong>, <strong>Gender</strong>, and <strong>Ethnicity</strong> from images, live webcam frames, and videos.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/FastAPI-LiteRT-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI + LiteRT" />
    <img src="https://img.shields.io/badge/Model-ResNet50_MTL-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white" alt="ResNet50 MTL" />
  </p>

  <p>
    <a href="https://facevision-ai-17wp.onrender.com/docs">Live API Docs</a> ·
    <a href="https://github.com/vinaysingh-05/FaceVision-AI">Backend Repository</a> ·
    <a href="https://huggingface.co/vinayk2005/FaceVision-AI">Hugging Face Model</a>
  </p>
</div>

---

## Live Studio & UI Highlights

- **Hero & Video Backgrounds:** Ambient looping background videos (`hero-bg.mp4`, `motionsites-bg.mp4`, `ai-scan.mp4`) with Mobbin-Minimal editorial typography.
- **Dedicated Live Studio (`#/studio`):** Symmetric two-column workspace supporting:
  - **Image Upload** (`POST /predict`) — Drag & drop JPEG/PNG/WEBP.
  - **Live Webcam** (`POST /predict-live`) — Instant browser camera capture.
  - **Video Analysis** (`POST /predict-video`) — Sampled 1 FPS frame-by-frame predictions.
- **macOS Dock Bottom Navigation:** Smooth spring-hover dock for quick section jumping.
- **Deep-Dive Technical Modals:** Footer links open full architecture, dataset, and legal documentation without leaving the page.

---

## Real Prediction Examples

| Sample 1 | Sample 2 | Sample 3 |
| :---: | :---: | :---: |
| <img src="public/assets/pred-1.jpg" width="230" alt="Age ~67, Male, White" /> | <img src="public/assets/pred-2.jpg" width="230" alt="Age ~32, Female, Asian" /> | <img src="public/assets/pred-3.jpg" width="230" alt="Age ~17, Male, Indian" /> |
| **Age:** ~67 yrs<br />**Gender:** Male (99.9%)<br />**Ethnicity:** White (98.9%) | **Age:** ~32 yrs<br />**Gender:** Female (99.5%)<br />**Ethnicity:** Asian (98.8%) | **Age:** ~17 yrs<br />**Gender:** Male (99.6%)<br />**Ethnicity:** Indian (27.1%) |

---

## System Architecture

```mermaid
flowchart LR
    A[Image / Webcam / Video] --> B[Haar Cascade Face Crop]
    B --> C[224×224 Preprocess]
    C --> D[ResNet50 Backbone]
    D --> E[Age: Dense 1 Linear]
    D --> F[Gender: Dense 1 Sigmoid]
    D --> G[Ethnicity: Dense 5 Softmax]
```

<details>
<summary><strong>1. Model &amp; Training Details (V1 vs V2)</strong></summary>

| Metric | Version 1 (12,000 imgs) | Version 2 (~23,708 imgs) |
| :--- | :---: | :---: |
| **Age MAE** (lower is better) | 6.82 yrs | **6.46 yrs** |
| **Age RMSE** (lower is better) | 9.56 yrs | **9.22 yrs** |
| **Age R²** (higher is better) | 0.7690 | **0.7788** |
| **Gender Accuracy** | **89%** | 86% |
| **Ethnicity Accuracy** | **76%** | 72% |

- **Backbone:** ImageNet-pretrained `ResNet50` (`include_top=False`) → Global Average Pooling → `Dense(512)` → BatchNorm → `Dropout(0.35)`.
- **Serving:** `facevision_v2_lite.tflite` (~24 MiB) via LiteRT on Render.

</details>

<details>
<summary><strong>2. API Endpoints</strong></summary>

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | API &amp; model health status |
| `GET` | `/model-info` | Architecture metadata |
| `POST` | `/predict` | Single image prediction |
| `POST` | `/predict-video` | Sampled video frame predictions (1 FPS) |
| `POST` | `/predict-live` | Live webcam frame prediction |
| `WS` | `/ws/live` | Continuous WebSocket streaming |

</details>

<details>
<summary><strong>3. Responsible AI &amp; Limitations</strong></summary>

- Age, gender, and ethnicity outputs are statistical estimates from UTKFace labels, not verified personal attributes.
- Predictions can be affected by lighting, pose, occlusion, and Haar Cascade crop quality.
- **Do not use** for identity verification, hiring, access control, or high-impact decisions.

</details>

---

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

> **Local CORS Note:** In development, Vite proxies `/api/*` to `https://facevision-ai-17wp.onrender.com` automatically.

---

## Contact

- **Developer:** Vinay Kumar
- **Email:** [vk8964210@gmail.com](mailto:vk8964210@gmail.com)
- **LinkedIn:** [linkedin.com/in/vinay-kumar0805](https://www.linkedin.com/in/vinay-kumar0805/)
- **GitHub:** [github.com/vinaysingh-05](https://github.com/vinaysingh-05)

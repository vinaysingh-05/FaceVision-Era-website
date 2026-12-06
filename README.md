<div align="center">
  <h1>FaceVision AI — Web Studio</h1>
  <p>
    <strong>One face. Three model estimates.</strong><br />
    Interactive React + TypeScript frontend for ResNet50 Multi-Task Learning (Age, Gender &amp; Ethnicity), connected to FastAPI + LiteRT.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/API-FastAPI%20%2B%20LiteRT-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  </p>

  <p>
    <a href="https://facevision-ai-17wp.onrender.com/docs">Live API Docs</a> ·
    <a href="https://github.com/vinaysingh-05/FaceVision-AI">Backend Repository</a> ·
    <a href="https://huggingface.co/vinayk2005/FaceVision-AI">Hugging Face Model</a>
  </p>
</div>

---

## Real Prediction Examples

| Sample 1 | Sample 2 | Sample 3 |
| :---: | :---: | :---: |
| <img src="public/assets/pred-1.jpg" width="220" alt="Age ~67, Male, White" /> | <img src="public/assets/pred-2.jpg" width="220" alt="Age ~32, Female, Asian" /> | <img src="public/assets/pred-3.jpg" width="220" alt="Age ~17, Male, Indian" /> |
| **Age:** ~67 yrs<br />**Gender:** Male (99.9%)<br />**Ethnicity:** White (98.9%) | **Age:** ~32 yrs<br />**Gender:** Female (99.5%)<br />**Ethnicity:** Asian (98.8%) | **Age:** ~17 yrs<br />**Gender:** Male (99.6%)<br />**Ethnicity:** Indian (27.1%) |

---

## Architecture

```mermaid
flowchart LR
    A[Image / Webcam / Video] --> B[Haar Cascade Face Crop]
    B --> C[224×224 Preprocess]
    C --> D[ResNet50 Backbone]
    D --> E[Age: Linear]
    D --> F[Gender: Sigmoid]
    D --> G[Ethnicity: Softmax 5]
```

<details>
<summary>Model &amp; Dataset Details</summary>

- **Dataset:** UTKFace (~23,708 unique images)
- **Backbone:** ImageNet-pretrained ResNet50 + Global Average Pooling + `Dense(512)`
- **V2 Benchmarks:** Age MAE `6.46 yrs`, Age R² `0.7788`, Gender `86%`, Ethnicity `72%`
- **Serving:** `facevision_v2_lite.tflite` (~24 MiB) via LiteRT on Render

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

> **Note:** In local development, Vite proxies `/api/*` to `https://facevision-ai-17wp.onrender.com` to avoid CORS issues.

---

## Contact

- **Developer:** Vinay Kumar
- **Email:** [vk8964210@gmail.com](mailto:vk8964210@gmail.com)
- **LinkedIn:** [linkedin.com/in/vinay-kumar0805](https://www.linkedin.com/in/vinay-kumar0805/)
- **GitHub:** [github.com/vinaysingh-05](https://github.com/vinaysingh-05)

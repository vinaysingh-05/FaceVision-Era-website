import React, { useState } from 'react';

interface Message {
  role: 'user' | 'bot';
  text: string;
}

const PRESET_QA: { q: string; a: string }[] = [
  {
    q: 'How does FaceVision AI work?',
    a: 'FaceVision AI detects and crops the largest face using OpenCV Haar Cascade (with 15% padding), resizes it to 224×224, and runs a shared ResNet50 Multi-Task Learning model to predict Age, Gender, and Ethnicity in one pass.',
  },
  {
    q: 'What is V1 vs V2 accuracy?',
    a: 'V2 (trained on ~23,708 UTKFace images) achieves 6.46 yrs Age MAE (0.7788 R²), 86% Gender accuracy, and 72% Ethnicity accuracy. V1 achieved 6.82 yrs Age MAE, 89% Gender, and 76% Ethnicity.',
  },
  {
    q: 'How do I test it in Live Studio?',
    a: 'Click "Live Studio →" in the top navbar. You can upload an image (/predict), capture a live webcam frame (/predict-live), or analyze a video (/predict-video) via our FastAPI + LiteRT backend.',
  },
  {
    q: 'Is my photo or video stored?',
    a: 'No. Uploaded images and webcam frames are processed in-memory solely to return JSON predictions and are never permanently stored.',
  },
  {
    q: 'Who built FaceVision AI?',
    a: 'FaceVision AI was built by Vinay Kumar (vk8964210@gmail.com). You can explore the code on GitHub (vinaysingh-05/FaceVision-AI) or connect on LinkedIn.',
  },
];

function findAnswer(input: string): string {
  const lower = input.toLowerCase();
  if (lower.includes('work') || lower.includes('resnet') || lower.includes('model')) return PRESET_QA[0].a;
  if (lower.includes('v1') || lower.includes('v2') || lower.includes('accuracy') || lower.includes('mae')) return PRESET_QA[1].a;
  if (lower.includes('studio') || lower.includes('test') || lower.includes('webcam') || lower.includes('video')) return PRESET_QA[2].a;
  if (lower.includes('store') || lower.includes('privacy') || lower.includes('safe')) return PRESET_QA[3].a;
  if (lower.includes('who') || lower.includes('vinay') || lower.includes('contact') || lower.includes('github')) return PRESET_QA[4].a;
  return 'FaceVision AI predicts Age, Gender, and Ethnicity using ResNet50 Multi-Task Learning, FastAPI, and LiteRT. Try one of the quick questions above or email vk8964210@gmail.com!';
}

export const HelpWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', text: 'Hi! Ask anything about FaceVision AI or pick a quick question below.' },
  ]);

  const ask = (question: string, presetAnswer?: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    const answer = presetAnswer ?? findAnswer(trimmed);
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }, { role: 'bot', text: answer }]);
    setInput('');
  };

  return (
    <div className="help-widget-root">
      {open && (
        <div className="help-popover" role="dialog" aria-label="FaceVision AI Help">
          <div className="help-popover-header">
            <div className="brand" style={{ fontSize: 14 }}>
              <span className="brand-dot" />
              <span>FaceVision Assistant</span>
            </div>
            <button className="modal-close" onClick={() => setOpen(false)} aria-label="Close help">
              ✕
            </button>
          </div>

          <div className="help-messages">
            {messages.map((m, i) => (
              <div key={i} className={`help-msg ${m.role}`}>
                {m.text}
              </div>
            ))}
          </div>

          <div className="help-chips">
            {PRESET_QA.map((item) => (
              <button
                key={item.q}
                className="help-chip-btn"
                onClick={() => ask(item.q, item.a)}
              >
                {item.q}
              </button>
            ))}
          </div>

          <form
            className="help-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input
              type="text"
              placeholder="Ask about FaceVision AI…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Send
            </button>
          </form>
        </div>
      )}

      <button
        className="help-fab"
        onClick={() => setOpen((o) => !o)}
        aria-label="Open FaceVision AI Help"
        title="Help & Project Q&A"
      >
        {open ? '✕' : '?'}
      </button>
    </div>
  );
};

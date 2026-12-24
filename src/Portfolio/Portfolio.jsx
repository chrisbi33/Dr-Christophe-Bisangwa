import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import jsPDF from "jspdf";
import api from "../api/api";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  FaGraduationCap, FaTruck, FaChartBar, FaCode, FaGlobe,
  FaArrowRight, FaEnvelope, FaLinkedin, FaOrcid, FaQuoteLeft,
  FaCheckCircle, FaHandsHelping, FaAward, FaFileAlt,
  FaSun, FaMoon, FaPaperPlane, FaSpinner, FaDownload,
  FaLock, FaTimes, FaStar, FaMapMarkerAlt, FaUnlock,
} from "react-icons/fa";

/* Assets */
import CEO1 from "../assets/women/CEO.jpg";
import CEO from "../assets/women/CE1.jpg";
import Signature from "../assets/women/Signature.jpg";

/* ═════════════════════════════════════════════════════════════
   THEME TOKENS — light (paper) & dark (nocturne)
   ═════════════════════════════════════════════════════════════ */
const THEMES = {
  light: {
    "--bg-deep": "#F8F5F0",
    "--bg-surface": "#FDFCFA",
    "--bg-card": "#FFFFFF",
    "--bg-elevated": "#F1EBE0",
    "--text-primary": "#151311",
    "--text-secondary": "#4A423B",
    "--text-muted": "#6B625A",
    "--text-subtle": "#8A8177",
    "--accent-1": "#B04A2F",
    "--accent-2": "#9B7B4A",
    "--accent-3": "#C8955A",
    "--accent-glow": "rgba(176,74,47,0.18)",
    "--border-subtle": "#E5DFD5",
    "--border-strong": "#D9D0C2",
    "--shadow-card": "0 4px 32px rgba(21,19,17,0.08)",
  },
  dark: {
    "--bg-deep": "#0A0806",
    "--bg-surface": "#0F0D0B",
    "--bg-card": "#151210",
    "--bg-elevated": "#1A1613",
    "--text-primary": "#F8F5F0",
    "--text-secondary": "rgba(248,245,240,0.68)",
    "--text-muted": "rgba(248,245,240,0.45)",
    "--text-subtle": "rgba(248,245,240,0.32)",
    "--accent-1": "#B04A2F",
    "--accent-2": "#9B7B4A",
    "--accent-3": "#E8C79A",
    "--accent-glow": "rgba(176,74,47,0.35)",
    "--border-subtle": "rgba(248,245,240,0.10)",
    "--border-strong": "rgba(248,245,240,0.18)",
    "--shadow-card": "0 4px 32px rgba(0,0,0,0.5)",
  },
};

const PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E\")";

/* ═════════════════════════════════════════════════════════════
   CONTACT + CV PASSCODE
   ═════════════════════════════════════════════════════════════ */
const CONTACT_PATH = "/contact";
const CV_PASSCODE = "christophe123";

const CONTACT_BLOCK = {
  emails: ["christophebisangwa@gmail.com", "chris@sicpcharity.org"],
  urls: ["https://dr-christophe-bisangwa.onrender.com", "www.sicpcharity.org"],
  location: "East Africa · Beijing, China",
  orcid: "0000-0003-3842-2961",
  linkedin: "linkedin.com/in/dr-christophe-bisangwa-632613455",
};

const CREDENTIALS_LINE =
  "PhD · Development Studies (Sociology)  |  Master of Rural Development and Management  |  BA · Logistics Management";

const MASTER_NARRATIVE =
  "My path is not linear — and that is the point. A BA in Logistics taught me to see systems; a Master of Rural Development and Management taught me to see institutions; a PhD in Development Studies taught me to see people. Between each degree I spent years teaching myself the next frontier — Stata and NVivo for research, then Java, Node.js, React, SQL, and cloud deployment for digital systems. I do not wait for a curriculum to be handed to me. I diagnose a gap, build a learning plan, and ship.";

const PDF_PROFILES = {
  cv: {
    filename: "Dr_Christophe_Bisangwa_CV",
    heading: "CURRICULUM VITAE",
    tagline: "Scholar · Logistics Leader · Founder",
    sections: ["profile", "whyMe", "experience", "education", "publications", "certifications", "skills", "languages"],
    whyMeLead: "Scholar. Logistician. Founder. And a relentless self-taught technologist.",
    whyMe: MASTER_NARRATIVE,
  },
  logistics: {
    filename: "Dr_Christophe_Bisangwa_Resume_Logistics",
    heading: "LOGISTICS & SUPPLY CHAIN RESUME",
    tagline: "Cold-chain · Inventory · Multi-site operations",
    sections: ["profile", "impact", "whyMe", "experience", "skills", "languages", "education"],
    whyMeLead: "Practitioner first, theorist second — and a self-taught technologist throughout.",
    whyMe: "I came to logistics as a practitioner, not a theorist — then I went back and earned the theory. A BA in Logistics Management taught me the fundamentals of cold-chain, procurement, and inventory. Years in the field taught me what the textbooks leave out. A Master of Rural Development and Management taught me how institutions actually allocate resources, and a PhD in Development Studies taught me to measure impact with the rigour donors now demand.",
  },
  academic: {
    filename: "Dr_Christophe_Bisangwa_Resume_Academic",
    heading: "ACADEMIC & COORDINATION RESUME",
    tagline: "Research · Teaching · Programme Coordination",
    sections: ["profile", "education", "whyMe", "publications", "experience", "certifications", "skills", "languages"],
    whyMeLead: "Rigorous researcher. Programme coordinator. Lifelong learner.",
    whyMe: "A PhD trains you to ask better questions; it does not train you to deliver a programme on time. I have done both. My doctoral work in Development Studies at China Agricultural University sits on top of a Master of Rural Development and Management and a Bachelor's in Logistics Management — three lenses on the same problem: how institutions and communities actually work.",
  },
  it: {
    filename: "Dr_Christophe_Bisangwa_Resume_IT_FullStack",
    heading: "IT & FULL-STACK RESUME",
    tagline: "Full-stack · Personalised portfolio · Digital systems",
    sections: ["profile", "whyMe", "stack", "experience", "projects", "education", "skills", "languages"],
    whyMeLead: "How a sociologist ends up shipping full-stack code — and why it makes him a better builder.",
    whyMe: "You may be asking: how does a sociologist end up writing full-stack code? The honest answer is years of relentless, self-directed training. My formal degrees taught me to see systems, institutions, and people. They did not teach me React. That came from late nights, side projects, and a refusal to be left behind by the era I am living in.",
  },
};

/* ═════════════════════════════════════════════════════════════
   PDF HELPERS (unchanged, working)
   ═════════════════════════════════════════════════════════════ */
const loadImageAsDataUrl = async (url) => {
  if (!url) return null;
  if (typeof url === "string" && url.startsWith("data:")) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
};

const getPdfImageFormat = (dataUrl = "") => {
  if (dataUrl.includes("image/png")) return "PNG";
  if (dataUrl.includes("image/webp")) return "WEBP";
  return "JPEG";
};

const makeCircularImage = (dataUrl, size = 320) =>
  new Promise((resolve) => {
    if (!dataUrl) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = c.height = size;
        const ctx = c.getContext("2d");
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        const ratio = Math.max(size / img.width, size / img.height);
        const dw = img.width * ratio;
        const dh = img.height * ratio;
        ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
        resolve(c.toDataURL("image/png"));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });

const SKY_BLUE = [44, 67, 86];
const BRONZE_RGB = [155, 123, 74];
const BRONZE_LT = [200, 149, 90];
const CREAM_RGB = [244, 239, 230];
const CREAM_SOFT = [250, 247, 241];
const MUTED_RGB = [107, 98, 90];
const SUBTLE_RGB = [138, 129, 119];
const LINE_RGB = [229, 223, 213];
const WHITE_RGB = [255, 255, 255];

const drawPageFrame = (doc, w, h) => {
  doc.setFillColor(...SKY_BLUE);
  doc.rect(0, 0, w, 10, "F");
  doc.setFillColor(...CREAM_RGB);
  doc.rect(0, 10, 8, h - 10, "F");
  doc.rect(w - 8, 10, 8, h - 10, "F");
  const band = [[155, 123, 74], [176, 110, 70], [150, 95, 70], [44, 67, 86]];
  const bh = 3;
  const sw = w / band.length;
  band.forEach((c, i) => {
    doc.setFillColor(c[0], c[1], c[2]);
    doc.rect(i * sw, h - bh, sw, bh, "F");
  });
};

const drawSectionHeader = (doc, margin, y, w, num, title) => {
  doc.setFillColor(...SKY_BLUE);
  doc.setTextColor(...WHITE_RGB);
  const badgeX = margin + 8;
  const badgeY = y - 7;
  doc.roundedRect(badgeX, badgeY, 22, 14, 3, 3, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(...WHITE_RGB);
  doc.text(num, badgeX + 11, badgeY + 9, { align: "center" });
  doc.setTextColor(...SKY_BLUE);
  doc.setFont("times", "bold");
  doc.setFontSize(13);
  doc.text(title.toUpperCase(), badgeX + 32, y + 4);
  doc.setDrawColor(...LINE_RGB);
  doc.setLineWidth(0.5);
  doc.line(margin, y + 14, w - margin, y + 14);
  return y + 26;
};

const drawParagraph = (doc, margin, y, text, w, opts = {}) => {
  const { size = 9.5, color = MUTED_RGB, lineHeight = 14 } = opts;
  if (!text) return y;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(size);
  doc.setTextColor(...color);
  const lines = doc.splitTextToSize(String(text), w - margin * 2);
  doc.text(lines, margin, y);
  return y + lines.length * lineHeight;
};

const drawBulletList = (doc, margin, y, items, w, opts = {}) => {
  if (!Array.isArray(items)) return y;
  const { size = 9.2, lineHeight = 12.5 } = opts;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(size);
  doc.setTextColor(...MUTED_RGB);
  items.forEach((item) => {
    if (!item) return;
    doc.setFillColor(...BRONZE_RGB);
    doc.circle(margin + 3, y - 3, 1.3, "F");
    const lines = doc.splitTextToSize(String(item), w - margin * 2 - 16);
    doc.text(lines, margin + 12, y);
    y += lines.length * lineHeight + 3;
  });
  return y;
};

const openCard = (doc, margin, y, w, h, fill = CREAM_SOFT) => {
  doc.setFillColor(...fill);
  doc.roundedRect(margin, y, w - margin * 2, h, 6, 6, "F");
  doc.setDrawColor(...LINE_RGB);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, w - margin * 2, h, 6, 6, "S");
  return y + 14;
};

const drawExperienceBlock = (doc, margin, y, experiences, w) => {
  if (!Array.isArray(experiences)) return y;
  experiences.forEach((exp, idx) => {
    doc.setDrawColor(...BRONZE_RGB);
    doc.setLineWidth(0.6);
    if (idx < experiences.length - 1) doc.line(margin + 4, y - 2, margin + 4, y + 64);
    doc.setFillColor(...BRONZE_LT);
    doc.circle(margin + 4, y + 2, 2.4, "F");
    doc.setFillColor(...SKY_BLUE);
    doc.circle(margin + 4, y + 2, 1.2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(...SKY_BLUE);
    doc.text(exp.role || "", margin + 16, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...BRONZE_RGB);
    doc.text(exp.years || "", w - margin - 4, y, { align: "right" });
    y += 12;
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED_RGB);
    doc.text(`${exp.org || ""}${exp.place ? "  ·  " + exp.place : ""}`, margin + 16, y);
    y += 14;
    y = drawBulletList(doc, margin + 16, y, exp.bullets, w);
    y += 8;
  });
  return y;
};

const drawEducationBlock = (doc, margin, y, education, w) => {
  if (!Array.isArray(education)) return y;
  education.forEach((edu, idx) => {
    doc.setDrawColor(...BRONZE_RGB);
    doc.setLineWidth(0.6);
    if (idx < education.length - 1) doc.line(margin + 4, y - 2, margin + 4, y + 28);
    doc.setFillColor(...BRONZE_LT);
    doc.circle(margin + 4, y + 2, 2.4, "F");
    doc.setFillColor(...SKY_BLUE);
    doc.circle(margin + 4, y + 2, 1.2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(...SKY_BLUE);
    doc.text(edu.degree || "", margin + 16, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...BRONZE_RGB);
    doc.text(edu.years || "", w - margin - 4, y, { align: "right" });
    y += 12;
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED_RGB);
    doc.text(edu.school || "", margin + 16, y);
    y += 18;
  });
  return y;
};

const drawPublicationsBlock = (doc, margin, y, pubs, w) => {
  if (!Array.isArray(pubs)) return y;
  pubs.forEach((p) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...BRONZE_RGB);
    doc.text(`[${p.year || ""}]`, margin + 4, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...SKY_BLUE);
    const lines = doc.splitTextToSize(p.title || "", w - margin * 2 - 48);
    doc.text(lines, margin + 40, y);
    y += lines.length * 11;
    if (p.meta) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8.5);
      doc.setTextColor(...SUBTLE_RGB);
      doc.text(p.meta, margin + 40, y);
      y += 10;
    }
    if (p.co) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...SUBTLE_RGB);
      doc.text(p.co, margin + 40, y);
      y += 10;
    }
    y += 6;
  });
  return y;
};

const drawCertsBlock = (doc, margin, y, certs, w) => {
  if (!Array.isArray(certs)) return y;
  certs.forEach((c) => {
    doc.setFillColor(...BRONZE_RGB);
    doc.circle(margin + 3, y - 3, 1.3, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    doc.setTextColor(...MUTED_RGB);
    const lines = doc.splitTextToSize(String(c), w - margin * 2 - 16);
    doc.text(lines, margin + 12, y);
    y += lines.length * 11 + 4;
  });
  return y;
};

const SKILL_CATEGORIES = [
  { label: "Logistics & Supply Chain", items: ["Cold-chain", "Inventory", "Multi-site ops", "Procurement"] },
  { label: "Research", items: ["Mixed methods", "Stata", "NVivo", "PAR / RRA", "LogFrame"] },
  { label: "Technology", items: ["React", "Node.js", "Express", "Java (Spring)", "SQL", "Git / GitHub"] },
  { label: "Design & Delivery", items: ["UI systems", "Accessibility", "Portfolio design", "Reporting"] },
];

const drawSkillsGrid = (doc, margin, y, w) => {
  const usable = w - margin * 2;
  SKILL_CATEGORIES.forEach((cat) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...SKY_BLUE);
    doc.text(cat.label.toUpperCase(), margin, y);
    let px = margin;
    let py = y + 12;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    cat.items.forEach((item) => {
      const tw = doc.getTextWidth(item) + 12;
      if (px + tw > margin + usable) {
        px = margin;
        py += 15;
      }
      doc.setFillColor(...CREAM_RGB);
      doc.roundedRect(px, py - 8, tw, 12, 6, 6, "F");
      doc.setDrawColor(...LINE_RGB);
      doc.setLineWidth(0.3);
      doc.roundedRect(px, py - 8, tw, 12, 6, 6, "S");
      doc.setTextColor(...MUTED_RGB);
      doc.text(item, px + 6, py);
      px += tw + 5;
    });
    y = py + 20;
  });
  return y + 4;
};

const LANGUAGES = [
  { name: "English", level: 4, label: "Fluent" },
  { name: "French", level: 4, label: "Fluent" },
  { name: "Kinyarwanda", level: 5, label: "Native" },
  { name: "Kirundi", level: 5, label: "Native" },
];

const drawLanguages = (doc, margin, y, w) => {
  LANGUAGES.forEach((lang) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(...SKY_BLUE);
    doc.text(lang.name, margin + 4, y);
    const dotStartX = margin + 130;
    const dotSpacing = 15;
    for (let i = 0; i < 5; i++) {
      doc.setFillColor(...(i < lang.level ? BRONZE_RGB : LINE_RGB));
      doc.circle(dotStartX + i * dotSpacing, y - 3, 3.2, "F");
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...BRONZE_RGB);
    doc.text(lang.label, w - margin - 4, y, { align: "right" });
    y += 22;
  });
  return y;
};

const drawWhyMe = (doc, margin, y, w, lead, text) => {
  const bodySize = 9;
  const lineH = 13;
  const usable = w - margin * 2 - 36;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(bodySize);
  const lines = doc.splitTextToSize(text, usable);
  doc.setFont("times", "bolditalic");
  doc.setFontSize(11);
  const leadLines = doc.splitTextToSize(lead, usable);
  const leadH = leadLines.length * 12;
  const h = 24 + leadH + 8 + lines.length * lineH + 18;
  openCard(doc, margin, y, w, h, CREAM_RGB);
  doc.setFillColor(...BRONZE_RGB);
  doc.rect(margin, y, 3, h, "F");
  doc.setFont("times", "bolditalic");
  doc.setFontSize(11);
  doc.setTextColor(...SKY_BLUE);
  doc.text(leadLines, margin + 18, y + 22);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(bodySize);
  doc.setTextColor(...MUTED_RGB);
  doc.text(lines, margin + 18, y + 22 + leadH + 8);
  return y + h + 14;
};

const breakUrl = (url) => url.replace(/([/._·-])/g, "$1\u200B");

const drawContactStrip = (doc, margin, y, w) => {
  const cols = [
    { label: "EMAIL", items: CONTACT_BLOCK.emails },
    { label: "WEBSITE", items: CONTACT_BLOCK.urls },
    { label: "ORCID", items: [CONTACT_BLOCK.orcid] },
    { label: "LINKEDIN", items: [CONTACT_BLOCK.linkedin] },
  ];
  const colW = (w - margin * 2) / 2;
  const labelSize = 6.8;
  const itemSize = 7.2;
  const itemLineH = 9.5;
  const itemGap = 4;
  const rowPadTop = 14;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(itemSize);
  const measured = cols.map((c) => {
    const itemLines = c.items.map((it) => doc.splitTextToSize(breakUrl(it), colW - 12));
    const totalLines = itemLines.reduce((n, l) => n + l.length, 0);
    const height = rowPadTop + totalLines * itemLineH + (c.items.length - 1) * itemGap;
    return { ...c, itemLines, height };
  });
  const row1H = Math.max(measured[0].height, measured[1].height);
  const row2H = Math.max(measured[2].height, measured[3].height);
  const rowStarts = [y, y + row1H + 10];
  measured.forEach((c, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = margin + col * colW;
    const rowY = rowStarts[row];
    doc.setFont("helvetica", "bold");
    doc.setFontSize(labelSize);
    doc.setTextColor(...BRONZE_RGB);
    doc.text(c.label, x, rowY);
    let cursorY = rowY + rowPadTop;
    c.items.forEach((item, idx) => {
      const lines = c.itemLines[idx];
      doc.setFont("helvetica", "normal");
      doc.setFontSize(itemSize);
      doc.setTextColor(...MUTED_RGB);
      doc.text(lines, x, cursorY);
      cursorY += lines.length * itemLineH + itemGap;
    });
  });
  return y + row1H + 10 + row2H + 8;
};

const drawAtAGlance = (doc, margin, y, w) => {
  const stats = [
    { num: "10+", label: "Years across sectors" },
    { num: "4", label: "Degree tracks" },
    { num: "4", label: "Languages spoken" },
  ];
  const colW = (w - margin * 2) / 3;
  doc.setFillColor(...CREAM_RGB);
  doc.roundedRect(margin, y, w - margin * 2, 40, 6, 6, "F");
  doc.setDrawColor(...LINE_RGB);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, w - margin * 2, 40, 6, 6, "S");
  stats.forEach((s, i) => {
    const cx = margin + colW * i + colW / 2;
    doc.setFont("times", "bold");
    doc.setFontSize(16);
    doc.setTextColor(...SKY_BLUE);
    doc.text(s.num, cx, y + 18, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...MUTED_RGB);
    doc.text(s.label.toUpperCase(), cx, y + 30, { align: "center" });
  });
  return y + 52;
};

const drawSignatureCard = (doc, margin, y, w, sigC, dateStr, email) => {
  const cardH = 120;
  doc.setFillColor(...WHITE_RGB);
  doc.roundedRect(margin, y, w - margin * 2, cardH, 6, 6, "F");
  doc.setDrawColor(...BRONZE_RGB);
  doc.setLineWidth(0.8);
  doc.roundedRect(margin, y, w - margin * 2, cardH, 6, 6, "S");
  doc.setFillColor(...BRONZE_RGB);
  doc.rect(margin, y, 3, cardH, "F");
  const leftX = margin + 26;
  const rightX = w - margin - 26;
  if (sigC) {
    try { doc.addImage(sigC, getPdfImageFormat(sigC), leftX, y + 12, 120, 34); } catch {}
  }
  doc.setDrawColor(...SKY_BLUE);
  doc.setLineWidth(0.9);
  doc.line(leftX, y + 52, leftX + 130, y + 52);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...SKY_BLUE);
  doc.text("Dr. BISANGWA Christophe, PhD", leftX, y + 68);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  doc.setTextColor(...MUTED_RGB);
  doc.text("PhD · Development Studies (Sociology)", leftX, y + 82);
  doc.text("MRDM · BA · Logistics Management", leftX, y + 94);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.4);
  doc.setTextColor(...SUBTLE_RGB);
  doc.text("Issued", rightX, y + 30, { align: "right" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.4);
  doc.setTextColor(...SKY_BLUE);
  doc.text(dateStr, rightX, y + 44, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.4);
  doc.setTextColor(...MUTED_RGB);
  doc.text(email, rightX, y + 82, { align: "right" });
  return y + cardH + 14;
};

const buildResumePdf = async (profileKey, data) => {
  const profile = PDF_PROFILES[profileKey];
  if (!profile) throw new Error(`Unknown profile: ${profileKey}`);
  const education = [
    { degree: "PhD — Development Studies (Sociology)", school: "China Agricultural University, Beijing", years: "2022 — 2026 (July)" },
    { degree: "Master of Rural Development and Management", school: "China Agricultural University, Beijing", years: "2020 — 2022" },
    { degree: "Bachelor of Logistics Management", school: "Mount Kenya University, Kenya", years: "2013 — 2016" },
  ];
  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  const margin = 44;
  const [ceoImg, sigC] = await Promise.all([
    loadImageAsDataUrl(CEO),
    loadImageAsDataUrl(Signature),
  ]);
  const circularCEO = await makeCircularImage(ceoImg, 320);
  drawPageFrame(doc, w, h);
  const avatarCx = margin + 44;
  const avatarCy = 78;
  const avatarR = 40;
  if (circularCEO) {
    doc.addImage(circularCEO, "PNG", avatarCx - avatarR, avatarCy - avatarR, avatarR * 2, avatarR * 2);
  }
  doc.setDrawColor(...BRONZE_RGB);
  doc.setLineWidth(2);
  doc.circle(avatarCx, avatarCy, avatarR + 2, "S");
  doc.setDrawColor(...BRONZE_LT);
  doc.setLineWidth(0.6);
  doc.circle(avatarCx, avatarCy, avatarR + 6, "S");
  const textX = margin + 108;
  doc.setFont("times", "bold");
  doc.setFontSize(23);
  doc.setTextColor(...SKY_BLUE);
  doc.text("Dr. Christophe Bisangwa", textX, 60);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...BRONZE_RGB);
  const credLines = doc.splitTextToSize(CREDENTIALS_LINE, w - textX - margin);
  doc.text(credLines, textX, 78);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...SKY_BLUE);
  doc.text(profile.heading, textX, 78 + credLines.length * 11 + 12);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED_RGB);
  doc.text(profile.tagline, textX, 78 + credLines.length * 11 + 26);
  let y = 148;
  y = drawContactStrip(doc, margin, y, w);
  y = drawAtAGlance(doc, margin, y, w);
  y += 20;
  const ensureSpace = (needed) => {
    if (y + needed > h - 130) {
      doc.addPage();
      drawPageFrame(doc, w, h);
      y = 60;
    }
  };
  let secNum = 1;
  const nextNum = () => String(secNum++).padStart(2, "0");
  const renderSection = (key) => {
    switch (key) {
      case "profile":
        ensureSpace(120);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Profile");
        y = drawParagraph(doc, margin, y, data.profile, w, { size: 9.6, lineHeight: 14.5 });
        y += 16;
        break;
      case "whyMe":
        ensureSpace(180);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Why Me");
        y = drawWhyMe(doc, margin, y, w, profile.whyMeLead, profile.whyMe);
        break;
      case "impact":
        ensureSpace(80);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Selected Impact");
        y = drawBulletList(doc, margin, y, [
          "40% reduction in stock-out incidents across 5 field sites (LVA).",
          "20% administrative overhead cut through financial system overhaul (SICP).",
          "1,500+ households reached via community nutrition programme.",
          "15+ enumerators trained; 98% data completeness on national survey.",
        ], w);
        y += 14;
        break;
      case "stack":
        ensureSpace(90);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Technology Stack");
        y = drawBulletList(doc, margin, y, [
          "Frontend: React, JavaScript (ES2022), HTML5, CSS3, Tailwind, Framer Motion.",
          "Backend: Node.js, Express, Java (Spring), REST APIs, JWT auth.",
          "Data: SQL (PostgreSQL, MySQL), Stata, NVivo, MongoDB basics.",
          "DevOps / tools: Git, GitHub, Vite, npm, Figma, deployment to Render.",
        ], w);
        y += 14;
        break;
      case "experience":
        ensureSpace(160);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Professional Experience");
        y = drawExperienceBlock(doc, margin, y, data.experience, w);
        y += 8;
        break;
      case "projects":
        ensureSpace(90);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Selected Projects");
        y = drawBulletList(doc, margin, y, [
          "SICP Digital — full-stack platform for NGO operations, donor reporting, and volunteer onboarding.",
          "Personalised portfolio builder — modular React system with light/dark theme tokens and PDF generation.",
          "Logistics IT — inventory + cold-chain tracking dashboard used across 5 field sites.",
          "Academic research tooling — Stata scripts + NVivo workflows for mixed-methods studies.",
        ], w);
        y += 14;
        break;
      case "education":
        ensureSpace(160);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Education");
        y = drawEducationBlock(doc, margin, y, education, w);
        y += 6;
        break;
      case "publications":
        ensureSpace(120);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Selected Publications");
        y = drawPublicationsBlock(doc, margin, y, data.publications, w);
        y += 8;
        break;
      case "certifications":
        ensureSpace(100);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Certifications & Trainings");
        y = drawCertsBlock(doc, margin, y, data.certifications, w);
        y += 10;
        break;
      case "skills":
        ensureSpace(160);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Skills");
        y = drawSkillsGrid(doc, margin, y, w);
        y += 6;
        break;
      case "languages":
        ensureSpace(140);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Languages");
        y = drawLanguages(doc, margin, y, w);
        y += 6;
        break;
      default:
        break;
    }
  };
  profile.sections.forEach(renderSection);
  const SIG_CARD_H = 120;
  const FOOTER_BUFFER = 50;
  let sigY = y + 16;
  if (sigY + SIG_CARD_H > h - FOOTER_BUFFER) {
    doc.addPage();
    drawPageFrame(doc, w, h);
    sigY = 60;
  }
  const dateStr = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  drawSignatureCard(doc, margin, sigY, w, sigC, dateStr, CONTACT_BLOCK.emails[1]);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...SUBTLE_RGB);
  doc.text(`${CONTACT_BLOCK.urls[1]}  ·  ${CONTACT_BLOCK.emails[1]}`, w / 2, h - 14, { align: "center" });
  doc.save(`${profile.filename}.pdf`);
};

/* ═════════════════════════════════════════════════════════════
   UI PRIMITIVES
   ═════════════════════════════════════════════════════════════ */
const EASE = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.04 } },
};

const useCountUp = (target, start, duration = 1600) => {
  const [value, setValue] = useState(0);
  const rafRef = useRef(null);
  useEffect(() => {
    if (!start) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setValue(target);
      return;
    }
    let startTime = null;
    const step = (t) => {
      if (startTime === null) startTime = t;
      const p = Math.min((t - startTime) / duration, 1);
      setValue(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, start, duration]);
  return value;
};

const formatCompact = (value, target) => {
  if (target >= 1_000_000) return (value / 1_000_000).toFixed(1) + "M";
  if (target >= 10_000) return Math.round(value / 1000) + "K";
  if (target >= 1_000) return (value / 1000).toFixed(1) + "K";
  return Math.round(value).toString();
};

const Counter = ({ target, start, suffix = "" }) => {
  const value = useCountUp(target, start);
  return <>{formatCompact(value, target)}{suffix}</>;
};

const SectionMark = ({ n, label, dark = false }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 14,
      fontSize: 10,
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: "0.28em",
      color: dark ? "rgba(248,245,240,0.55)" : "var(--text-subtle)",
    }}
  >
    <span style={{ color: dark ? "#E8C79A" : "var(--accent-1)" }}>{n}</span>
    <span
      style={{
        width: 40,
        height: 1,
        background: dark ? "rgba(248,245,240,0.25)" : "var(--border-strong)",
      }}
    />
    <span>{label}</span>
  </div>
);

const OrnamentalDivider = ({ title }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 20,
      margin: "72px 0 56px",
    }}
  >
    <span
      style={{
        flex: 1,
        height: 1,
        background: "linear-gradient(to right, transparent, var(--border-subtle))",
      }}
    />
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <span style={{ width: 4, height: 4, background: "var(--accent-2)", transform: "rotate(45deg)" }} />
      <span style={{ width: 24, height: 1, background: "var(--accent-2)" }} />
      <h2
        className="font-display"
        style={{
          fontSize: "1.25rem",
          fontWeight: 600,
          letterSpacing: "-0.02em",
          color: "var(--text-primary)",
          whiteSpace: "nowrap",
          margin: 0,
        }}
      >
        {title}
      </h2>
      <span style={{ width: 24, height: 1, background: "var(--accent-2)" }} />
      <span style={{ width: 4, height: 4, background: "var(--accent-2)", transform: "rotate(45deg)" }} />
    </div>
    <span
      style={{
        flex: 1,
        height: 1,
        background: "linear-gradient(to left, transparent, var(--border-subtle))",
      }}
    />
  </div>
);

const SectionIntro = ({ n, label, title, highlight, subtitle }) => (
  <motion.div
    variants={stagger}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, margin: "-80px" }}
    style={{ margin: "0 auto 48px", maxWidth: 720 }}
  >
    <motion.div variants={fadeUp}>
      <SectionMark n={n} label={label} />
    </motion.div>
    <motion.h2
      variants={fadeUp}
      className="font-display"
      style={{
        marginTop: 24,
        fontSize: "clamp(2rem, 4vw, 2.5rem)",
        fontWeight: 600,
        lineHeight: 1.05,
        letterSpacing: "-0.03em",
        color: "var(--text-primary)",
      }}
    >
      {title}{" "}
      {highlight && (
        <span style={{ fontStyle: "italic", color: "var(--accent-1)" }}>{highlight}</span>
      )}
    </motion.h2>
    {subtitle && (
      <motion.p
        variants={fadeUp}
        style={{
          marginTop: 24,
          maxWidth: 560,
          fontSize: 16,
          lineHeight: 1.75,
          color: "var(--text-muted)",
        }}
      >
        {subtitle}
      </motion.p>
    )}
  </motion.div>
);

const PaperPanel = ({ children, className = "", rules = true, style = {} }) => (
  <div
    className={`relative isolate overflow-hidden ${className}`}
    style={{
      background: "var(--bg-card)",
      borderTop: rules ? "2px solid var(--accent-1)" : undefined,
      borderBottom: rules ? "2px solid var(--accent-2)" : undefined,
      ...style,
    }}
  >
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        opacity: 0.045,
        mixBlendMode: "multiply",
        backgroundImage: PAPER_GRAIN,
        pointerEvents: "none",
      }}
    />
    {children}
  </div>
);

const DiamondOrnament = ({ side = "top", color = "var(--accent-2)" }) => (
  <span
    aria-hidden
    style={{
      position: "absolute",
      left: "50%",
      top: side === "top" ? 0 : "auto",
      bottom: side === "bottom" ? 0 : "auto",
      transform: `translate(-50%, ${side === "top" ? "-50%" : "50%"})`,
      zIndex: 2,
      width: 16,
      height: 16,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      pointerEvents: "none",
    }}
  >
    <span
      style={{
        width: 6,
        height: 6,
        background: color,
        transform: "rotate(45deg)",
        boxShadow: "0 0 0 3px var(--bg-card)",
      }}
    />
  </span>
);

/* ═════════════════════════════════════════════════════════════
   IMPACT RAIL — clean, aligned, no overlap
   ═════════════════════════════════════════════════════════════ */
const ImpactRail = ({ items, start }) => (
  <div style={{ position: "relative", marginTop: 56 }}>
    {/* Desktop rail */}
    <div style={{ position: "relative", display: "none" }} className="impact-desktop">
      <style>{`
        @media (min-width: 900px) {
          .impact-desktop { display: block !important; }
          .impact-mobile { display: none !important; }
        }
      `}</style>

      {/* The horizontal line */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 34,
          height: 1,
          background:
            "linear-gradient(to right, transparent, var(--border-subtle) 8%, var(--border-subtle) 92%, transparent)",
        }}
      />

      <div
        style={{
          position: "relative",
          display: "grid",
          gridTemplateColumns: `repeat(${items.length}, 1fr)`,
          gap: 32,
        }}
      >
        {items.map((item, i) => (
          <motion.div
            key={item.label}
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            style={{ position: "relative", textAlign: "center" }}
          >
            {/* Node */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <span
                style={{
                  position: "relative",
                  zIndex: 10,
                  width: 68,
                  height: 68,
                  borderRadius: "50%",
                  background: "var(--bg-card)",
                  boxShadow:
                    "0 0 0 1px var(--border-subtle), 0 18px 40px -18px rgba(21,19,17,0.35)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: "50%",
                    background: "var(--accent-1)",
                    color: "#F8F5F0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 18,
                  }}
                >
                  <item.icon />
                </span>
              </span>
            </div>

            {/* Label */}
            <p
              className="font-display"
              style={{
                marginTop: 20,
                fontSize: "1.05rem",
                fontWeight: 600,
                lineHeight: 1.3,
                color: "var(--text-primary)",
              }}
            >
              {item.label}
            </p>
            <p
              style={{
                marginTop: 4,
                fontSize: 10,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                color: "var(--accent-2)",
              }}
            >
              {item.kicker}
            </p>

            {/* Connector */}
            <div
              style={{
                margin: "16px auto 0",
                width: 1,
                height: 28,
                background: "var(--border-subtle)",
              }}
            />
            <div
              style={{
                margin: "0 auto 16px",
                width: 4,
                height: 4,
                background: "var(--accent-2)",
                transform: "rotate(45deg)",
              }}
            />

            {/* Stats */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                borderTop: "1px solid var(--border-subtle)",
                paddingTop: 20,
              }}
            >
              {item.stats.map((s) => (
                <div key={s.label}>
                  <div
                    className="font-display"
                    style={{
                      fontSize: "1.75rem",
                      fontWeight: 600,
                      lineHeight: 1,
                      letterSpacing: "-0.02em",
                      color: "var(--accent-1)",
                    }}
                  >
                    <Counter target={s.target} start={start} suffix={s.suffix} />
                  </div>
                  <p
                    style={{
                      marginTop: 8,
                      fontSize: 11,
                      lineHeight: 1.4,
                      color: "var(--text-muted)",
                    }}
                  >
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>

    {/* Mobile rail */}
    <div className="impact-mobile" style={{ position: "relative" }}>
      <style>{`
        @media (min-width: 900px) {
          .impact-mobile { display: none !important; }
        }
      `}</style>

      <div
        style={{
          position: "absolute",
          left: 33,
          top: 16,
          bottom: 16,
          width: 1,
          background: "var(--border-subtle)",
        }}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
        {items.map((item, i) => (
          <motion.div
            key={item.label}
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            style={{ display: "flex", gap: 20, position: "relative" }}
          >
            <span
              style={{
                position: "relative",
                zIndex: 10,
                width: 68,
                height: 68,
                flexShrink: 0,
                borderRadius: "50%",
                background: "var(--bg-card)",
                boxShadow:
                  "0 0 0 1px var(--border-subtle), 0 14px 30px -14px rgba(21,19,17,0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  background: "var(--accent-1)",
                  color: "#F8F5F0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                }}
              >
                <item.icon />
              </span>
            </span>

            <div style={{ flex: 1, minWidth: 0, paddingBottom: 8 }}>
              <p
                className="font-display"
                style={{
                  fontSize: "1.1rem",
                  fontWeight: 600,
                  lineHeight: 1.3,
                  color: "var(--text-primary)",
                }}
              >
                {item.label}
              </p>
              <p
                style={{
                  marginTop: 4,
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.2em",
                  color: "var(--accent-2)",
                }}
              >
                {item.kicker}
              </p>

              <div
                style={{
                  marginTop: 16,
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                  borderTop: "1px solid var(--border-subtle)",
                  paddingTop: 16,
                }}
              >
                {item.stats.map((s) => (
                  <div key={s.label}>
                    <div
                      className="font-display"
                      style={{
                        fontSize: "1.5rem",
                        fontWeight: 600,
                        lineHeight: 1,
                        letterSpacing: "-0.02em",
                        color: "var(--accent-1)",
                      }}
                    >
                      <Counter target={s.target} start={start} suffix={s.suffix} />
                    </div>
                    <p
                      style={{
                        marginTop: 6,
                        fontSize: 11,
                        lineHeight: 1.4,
                        color: "var(--text-muted)",
                      }}
                    >
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </div>
);

/* ═════════════════════════════════════════════════════════════
   MAIN PAGE
   ═════════════════════════════════════════════════════════════ */
export default function Portfolio() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    const stored = localStorage.getItem("sicp-theme");
    if (stored === "light" || stored === "dark") return stored;
    return "light";
  });

  const [scrolled, setScrolled] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [showResumeMenu, setShowResumeMenu] = useState(false);
  const [buildingPdf, setBuildingPdf] = useState(null);
  const [statsVisible, setStatsVisible] = useState(false);
  const [passcodeOpen, setPasscodeOpen] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const statsRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [isLoading, setIsLoading] = useState(false);

const [mobileOpen, setMobileOpen] = useState(false);

// Close mobile menu on Escape, resize above breakpoint, or scroll
useEffect(() => {
  if (!mobileOpen) return;
  const onKey = (e) => e.key === "Escape" && setMobileOpen(false);
  const onResize = () => {
    if (window.innerWidth > 900) setMobileOpen(false);
  };
  document.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);
  const prev = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  return () => {
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", onResize);
    document.body.style.overflow = prev;
  };
}, [mobileOpen]);
  useEffect(() => {
    const root = document.documentElement;
    Object.entries(THEMES[theme]).forEach(([k, v]) => root.style.setProperty(k, v));
    root.setAttribute("data-theme", theme);
    localStorage.setItem("sicp-theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setStatsVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!passcodeOpen) return;
    const onKey = (e) => e.key === "Escape" && closePasscode();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [passcodeOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    try {
      await api.post(CONTACT_PATH, formData, { timeout: 60000 });
      toast.success("Thank you! I'll get back to you within 24 hours.");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      const subject = encodeURIComponent(`[Portfolio] ${formData.subject}`);
      const body = encodeURIComponent(
        `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
      );
      window.location.href = `mailto:${CONTACT_BLOCK.emails[0]},${CONTACT_BLOCK.emails[1]}?subject=${subject}&body=${body}`;
      toast.info("Server route unavailable — an email draft has been opened for you.");
    } finally {
      setIsLoading(false);
    }
  };

  const progress = (() => {
    if (typeof document === "undefined") return 0;
    const docH = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    return docH > 0 ? (scrollY / docH) * 100 : 0;
  })();

  /* ─── DATA ─── */
  const services = [
    { icon: <FaTruck />, title: "Logistics & Supply Chain", desc: "Cold-chain design, inventory systems, and multi-site operations that cut stock-outs and overhead — proven with 40% stock-out reduction and 20% admin savings." },
    { icon: <FaChartBar />, title: "Research & Impact Evaluation", desc: "Mixed-methods research, Stata & NVivo analysis, PAR, RRA, LogFrame design. From baseline to endline, I turn field data into fundable evidence." },
    { icon: <FaCode />, title: "Digital Systems", desc: "Full-stack foundations (Java, Node.js, React, SQL) and logistics IT systems. I help organisations digitise operations without losing sight of people." },
    { icon: <FaGraduationCap />, title: "Academic & Teaching", desc: "University-level judging, curriculum design, and applied project-based education. Bilingual (English/French) with cross-cultural classroom experience." },
    { icon: <FaHandsHelping />, title: "NGO Strategy & Leadership", desc: "Founded and led SICP — cross-functional teams of 15+, donor reporting, stakeholder coordination with governments, NGOs, and community leaders." },
    { icon: <FaGlobe />, title: "Cross-Cultural Management", desc: "Fluent English & French, native Kinyarwanda/Kirundi. Extensive experience in East African development contexts and international partnerships." },
  ];

  const packages = [
    { title: "Consultation", tag: "For organisations", items: ["1-hour strategy session", "Supply chain audit", "Written recommendations", "Follow-up email support"], desc: "A focused deep-dive into your logistics or research challenge.", featured: false },
    { title: "Project Engagement", tag: "Most requested", items: ["End-to-end project design", "Mixed-methods research", "Data analysis (Stata/NVivo)", "Donor-ready reporting"], desc: "Hands-on delivery from baseline to final report.", featured: true },
    { title: "Academic & Speaking", tag: "For institutions", items: ["Guest lectures", "Thesis supervision", "Conference keynotes", "Panel moderation"], desc: "Bring development-studies insight into your classroom or stage.", featured: false },
  ];

  const education = [
    { degree: "PhD — Development Studies (Sociology)", school: "China Agricultural University, Beijing", years: "2022 — 2026 (July)" },
    { degree: "Master of Rural Development", school: "China Agricultural University, Beijing", years: "2020 — 2022" },
    { degree: "Bachelor of Logistics Management", school: "Mount Kenya University, Kenya", years: "2013 — 2016" },
  ];

  const experience = [
    { role: "Chief Executive Officer", org: "Solidarity Initiative for Children and Peoples (SICP)", place: "East Africa", years: "2020 — Present", bullets: ["Lead strategic vision and daily operations for an NGO, managing a cross-functional team of 15+ staff.", "Overhauled financial and reporting systems, cutting administrative overhead by 20%.", "Designed and launched a community nutrition program reaching 1,500+ households.", "Applied supply chain and logistics principles to ensure efficient resource allocation and delivery."] },
    { role: "Project Manager", org: "Ligne de la Vie en Afrique (LVA)", place: "Karongi, Rwanda", years: "2018 — 2020", bullets: ["Streamlined logistics for medical supply distribution across 5 field sites, reducing stock-out incidents by 40%.", "Managed annual project budgets and secured renewed funding from European partners through rigorous donor reporting."] },
    { role: "Logistics Officer (HIV Drug Resistance Survey)", org: "Rwanda Biomedical Center", place: "Rwanda", years: "2016 — 2018", bullets: ["Supervised nationwide data collection across health centers, training and coordinating 15 enumerators with 98% data completeness.", "Managed inventory and secure transport of laboratory samples, maintaining full cold-chain integrity."] },
  ];

  const publications = [
    { year: "2026", title: "Gendered Institutional Osmosis: How Informal Patriarchal Norms Permeate Formally Progressive Cooperatives in Rwanda", meta: "Wiley — Gender, Work & Organization", co: "Christophe Bisangwa, Yuxin Zhang, Chuanhong Zhang" },
    { year: "2026", title: "Harnessing Collective Agency: Rural Cooperatives as Catalysts for Gender-Inclusive Sustainable Livelihood in Rural Rwanda", meta: "Doctoral Dissertation — China Agricultural University", co: "" },
    { year: "2022", title: "Food value chains and poverty eradication: A case of Rwamagana and Ruhango districts in Rwanda", meta: "Master's Thesis — China Agricultural University", co: "" },
    { year: "2016", title: "Supply chain management and accomplishment of humanitarian organisations' objectives: A case of Rwanda Red Cross", meta: "Bachelor's Thesis — Mount Kenya University", co: "" },
  ];

  const certifications = [
    "UNDRR–UNOSSC–PAHO Joint Certificate — Leveraging South-South and Triangular Cooperation for Urban Health and Disaster Risk Reduction (2025)",
    "UNDRR GETI, UNOSSC & WHO Joint Training — Build Back Better: South-South Cooperation and Risk Reduction Planning for Resilient Cities (2021)",
    "WAFI Youth Forum — Food Security and Future Agriculture (2023)",
    "Invited External Academic Contributor (Judge Panelist) — SFLEP Cup Beijing Collegiate Youth Global Competence Contest (2025–2026)",
  ];

  const SKILLS_TEXT =
    "Logistics & Supply Chain (cold-chain, inventory, multi-site ops, procurement) · Research (mixed methods, Stata, NVivo, PAR, RRA, LogFrame) · Technology (React, Node.js, Express, Java, SQL, Git) · Languages: English (fluent), French (fluent), Kinyarwanda (native), Kirundi (native).";

  const PROFILE_TEXT =
    "Scholar-practitioner with a PhD in Development Studies (Sociology) and a Bachelor's in Logistics Management. Currently CEO of SICP, leading a 15+ person team and a 1,500+ household programme across East Africa. Combines rigorous mixed-methods research with hands-on logistics, finance, and technology operations — comfortable from cold-chain design through donor reporting and full-stack digital systems.";

  const statRail = [
    {
      label: "Supply Chain",
      kicker: "Practice 01",
      icon: FaTruck,
      stats: [
        { target: 40, suffix: "%", label: "Stock-out reduction" },
        { target: 20, suffix: "%", label: "Admin overhead cut" },
      ],
    },
    {
      label: "Research & Impact",
      kicker: "Practice 02",
      icon: FaChartBar,
      stats: [
        { target: 1500, suffix: "+", label: "Households reached" },
        { target: 98, suffix: "%", label: "Data completeness" },
      ],
    },
    {
      label: "Leadership",
      kicker: "Practice 03",
      icon: FaGlobe,
      stats: [
        { target: 15, suffix: "+", label: "Team members led" },
        { target: 5, suffix: "", label: "Countries of work" },
      ],
    },
  ];

  const openPasscode = () => {
    setPasscode("");
    setPasscodeError("");
    setPasscodeOpen(true);
    setShowResumeMenu(false);
  };

  const closePasscode = () => {
    setPasscodeOpen(false);
    setPasscode("");
    setPasscodeError("");
  };

  const submitPasscode = (e) => {
    e.preventDefault();
    if (passcode.trim() === CV_PASSCODE) {
      setUnlocked(true);
      setPasscodeError("");
      toast.success("Unlocked. Choose the CV that fits your review.");
    } else {
      setPasscodeError("Incorrect passcode. Please try again.");
    }
  };

  const handleDownloadResume = async (key) => {
    if (!unlocked) {
      openPasscode();
      return;
    }
    try {
      setBuildingPdf(key);
      setShowResumeMenu(false);
      await buildResumePdf(key, {
        profile: PROFILE_TEXT,
        experience,
        education,
        publications,
        certifications,
        skills: SKILLS_TEXT,
      });
      toast.success("PDF generated — check your downloads.");
    } catch (err) {
      console.error("PDF BUILD FAILED →", err);
      toast.error(`PDF failed: ${err?.message || "unknown error"}`);
    } finally {
      setBuildingPdf(null);
    }
  };

  return (
    <div className="page-wrapper">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,500;1,9..144,600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

        .page-wrapper {
          margin:0; padding:0; box-sizing:border-box;
          font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif;
          color: var(--text-primary); line-height:1.6;
          overflow-x:hidden; min-height:100vh; position:relative;
          background: var(--bg-deep);
          transition: background 0.5s ease, color 0.3s ease;
          -webkit-font-smoothing: antialiased;
        }
        .page-wrapper::before {
          content:''; position:fixed; inset:0; pointer-events:none;
          opacity: 0.04; mix-blend-mode: multiply;
          background-image: ${PAPER_GRAIN}; z-index:0;
        }
        .page-wrapper[data-theme="dark"]::before { mix-blend-mode: screen; }
        .page-wrapper * { margin:0; padding:0; box-sizing:border-box; }
        ::-webkit-scrollbar { width:8px; }
        ::-webkit-scrollbar-track { background: var(--bg-deep); }
        ::-webkit-scrollbar-thumb { background: var(--accent-2); border-radius:10px; }
        ::selection { background: var(--accent-3); color:#151311; }

        .font-display { font-family: 'Fraunces', ui-serif, Georgia, serif; font-optical-sizing: auto; }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; }
        }
        html { scroll-behavior: smooth; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>

      {/* Scroll progress */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          height: 2,
          zIndex: 100,
          width: `${progress}%`,
          background: "linear-gradient(90deg, var(--accent-1), var(--accent-3))",
          transition: "width 0.1s linear",
        }}
      />

      {/* ═══════════════════════════════════════════════════════════
    NAVBAR — responsive (desktop inline / mobile dropdown)
    ═══════════════════════════════════════════════════════════ */}
<header
  style={{
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 90,
    background: scrolled || mobileOpen ? "var(--bg-deep)" : "transparent",
    borderBottom:
      scrolled || mobileOpen
        ? "1px solid var(--border-subtle)"
        : "1px solid transparent",
    transition: "background 0.3s ease, border-color 0.3s ease",
    backdropFilter: scrolled || mobileOpen ? "blur(12px)" : "none",
  }}
>
  <style>{`
    .nav-desktop { display: flex !important; }
    .nav-mobile-toggle { display: none !important; }
    @media (max-width: 900px) {
      .nav-desktop { display: none !important; }
      .nav-mobile-toggle { display: flex !important; }
    }
    .nav-link {
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 500;
      color: var(--text-muted);
      text-decoration: none;
      border-radius: 2px;
      transition: color 0.2s, background 0.2s;
    }
    .nav-link:hover {
      color: var(--text-primary);
      background: var(--bg-elevated);
    }
    .nav-mobile-link {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 20px;
      font-size: 15px;
      font-weight: 500;
      color: var(--text-primary);
      text-decoration: none;
      border-bottom: 1px solid var(--border-subtle);
      transition: background 0.2s, padding-left 0.2s;
    }
    .nav-mobile-link:hover,
    .nav-mobile-link:active {
      background: var(--bg-elevated);
      padding-left: 24px;
    }
    .nav-mobile-link:last-of-type {
      border-bottom: none;
    }
  `}</style>

  <div
    style={{
      maxWidth: 1280,
      margin: "0 auto",
      padding: "0 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      height: 68,
    }}
  >
    {/* Brand */}
    <Link
      to="/"
      onClick={() => setMobileOpen(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        textDecoration: "none",
        color: "var(--text-primary)",
        fontWeight: 700,
        fontSize: 15,
        letterSpacing: "0.04em",
        fontFamily: "'Fraunces', serif",
        zIndex: 2,
      }}
    >
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: 32,
          height: 32,
          borderRadius: "50%",
          background: "var(--accent-1)",
          color: "#F8F5F0",
          fontWeight: 700,
          fontSize: 13,
        }}
      >
        CB
      </span>
      <span className="brand-text">Dr. Christophe Bisangwa</span>
    </Link>

    {/* Desktop nav */}
    <nav className="nav-desktop" style={{ alignItems: "center", gap: 6 }}>
      {[
        { label: "About", href: "#about" },
        { label: "Impact", href: "#impact" },
        { label: "Services", href: "#services" },
        { label: "Experience", href: "#experience" },
        { label: "Contact", href: "#contact" },
      ].map((item) => (
        <a
          key={item.label}
          href={item.href}
          className="nav-link"
          onClick={(e) => {
            e.preventDefault();
            const t = document.querySelector(item.href);
            if (t)
              t.scrollIntoView({
                behavior: reduceMotion ? "auto" : "smooth",
                block: "start",
              });
          }}
        >
          {item.label}
        </a>
      ))}

      <button
        onClick={toggleTheme}
        aria-label="Toggle theme"
        style={{
          marginLeft: 8,
          width: 36,
          height: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "1px solid var(--border-subtle)",
          borderRadius: "50%",
          background: "var(--bg-card)",
          color: "var(--text-secondary)",
          cursor: "pointer",
          transition: "border-color 0.2s, color 0.2s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = "var(--accent-1)";
          e.currentTarget.style.color = "var(--accent-1)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "var(--border-subtle)";
          e.currentTarget.style.color = "var(--text-secondary)";
        }}
      >
        {theme === "light" ? <FaMoon size={14} /> : <FaSun size={14} />}
      </button>

      <button
        onClick={openPasscode}
        style={{
          marginLeft: 8,
          padding: "8px 18px",
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          background: "var(--accent-1)",
          color: "#F8F5F0",
          border: "none",
          borderRadius: 2,
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          transition: "opacity 0.2s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
        onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
      >
        <FaLock size={11} /> Download CV
      </button>
    </nav>

    {/* Mobile hamburger */}
    <button
      className="nav-mobile-toggle"
      onClick={() => setMobileOpen((v) => !v)}
      aria-label={mobileOpen ? "Close menu" : "Open menu"}
      aria-expanded={mobileOpen}
      aria-controls="mobile-nav-panel"
      style={{
        alignItems: "center",
        justifyContent: "center",
        width: 42,
        height: 42,
        border: "1px solid var(--border-subtle)",
        borderRadius: 2,
        background: "var(--bg-card)",
        color: "var(--text-primary)",
        cursor: "pointer",
        position: "relative",
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: "absolute",
          width: 18,
          height: 2,
          background: "currentColor",
          transform: mobileOpen
            ? "rotate(45deg)"
            : "translateY(-6px)",
          transition: "transform 0.3s cubic-bezier(0.22,1,0.36,1), opacity 0.2s",
          opacity: 1,
        }}
      />
      <span
        style={{
          position: "absolute",
          width: 18,
          height: 2,
          background: "currentColor",
          opacity: mobileOpen ? 0 : 1,
          transition: "opacity 0.2s",
        }}
      />
      <span
        style={{
          position: "absolute",
          width: 18,
          height: 2,
          background: "currentColor",
          transform: mobileOpen
            ? "rotate(-45deg)"
            : "translateY(6px)",
          transition: "transform 0.3s cubic-bezier(0.22,1,0.36,1), opacity 0.2s",
          opacity: 1,
        }}
      />
    </button>
  </div>

  {/* Mobile dropdown panel */}
  <AnimatePresence>
    {mobileOpen && (
      <motion.nav
        id="mobile-nav-panel"
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
        style={{
          overflow: "hidden",
          borderTop: "1px solid var(--border-subtle)",
          background: "var(--bg-surface)",
        }}
        aria-label="Mobile navigation"
      >
        <div style={{ padding: "8px 0 0" }}>
          {[
            { label: "About", href: "#about", icon: <FaStar /> },
            { label: "Impact", href: "#impact", icon: <FaChartBar /> },
            { label: "Services", href: "#services", icon: <FaHandsHelping /> },
            { label: "Experience", href: "#experience", icon: <FaAward /> },
            { label: "Contact", href: "#contact", icon: <FaEnvelope /> },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="nav-mobile-link"
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                setTimeout(() => {
                  const t = document.querySelector(item.href);
                  if (t)
                    t.scrollIntoView({
                      behavior: reduceMotion ? "auto" : "smooth",
                      block: "start",
                    });
                }, 300);
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 32,
                    height: 32,
                    background: "var(--bg-elevated)",
                    color: "var(--accent-1)",
                    borderRadius: 2,
                    fontSize: 13,
                  }}
                >
                  {item.icon}
                </span>
                {item.label}
              </span>
              <FaArrowRight size={11} style={{ color: "var(--accent-1)" }} />
            </a>
          ))}

          {/* Actions row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "20px 20px 24px",
              borderTop: "1px solid var(--border-subtle)",
              marginTop: 4,
            }}
          >
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "12px 16px",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                background: "var(--bg-card)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 2,
                cursor: "pointer",
                flex: 1,
              }}
            >
              {theme === "light" ? (
                <>
                  <FaMoon size={12} /> Dark
                </>
              ) : (
                <>
                  <FaSun size={12} /> Light
                </>
              )}
            </button>

            <button
              onClick={() => {
                setMobileOpen(false);
                openPasscode();
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "12px 16px",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                background: "var(--accent-1)",
                color: "#F8F5F0",
                border: "none",
                borderRadius: 2,
                cursor: "pointer",
                flex: 1,
              }}
            >
              <FaLock size={11} /> Download CV
            </button>
          </div>
        </div>
      </motion.nav>
    )}
  </AnimatePresence>
</header>

      {/* ═══════════════════════════════════════════════════════════
          HERO — clean editorial spread, no broken images
          ═══════════════════════════════════════════════════════════ */}
      <section
        id="about"
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "140px 24px 80px",
          minHeight: "90vh",
          display: "flex",
          alignItems: "center",
          background:
            "radial-gradient(ellipse at 20% 10%, var(--accent-glow) 0%, transparent 55%)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            width: "100%",
            display: "grid",
            gap: 56,
            alignItems: "center",
            gridTemplateColumns: "1fr",
          }}
          className="hero-grid"
        >
          <style>{`
            @media (min-width: 980px) {
              .hero-grid { grid-template-columns: 1.4fr 1fr !important; }
            }
          `}</style>

          {/* Left column */}
          <div style={{ maxWidth: 720 }}>
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <SectionMark n="—" label="Scholar · Logistician · Founder" />
            </motion.div>

            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.08, ease: EASE }}
              className="font-display"
              style={{
                marginTop: 28,
                fontSize: "clamp(2.5rem, 5.5vw, 4rem)",
                fontWeight: 600,
                lineHeight: 1.02,
                letterSpacing: "-0.035em",
                color: "var(--text-primary)",
              }}
            >
              Dr. Christophe
              <br />
              <span style={{ fontStyle: "italic", color: "var(--accent-1)" }}>
                Bisangwa
              </span>
            </motion.h1>

            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16 }}
              style={{
                marginTop: 28,
                maxWidth: 560,
                fontSize: 17,
                lineHeight: 1.75,
                color: "var(--text-muted)",
              }}
            >
              I am a development scholar and logistics practitioner.
               My work sits where rigorous research meets field operations.
               I build the systems — supply chains, data pipelines, community programmes — that turn development theory into measurable change.
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.24 }}
              style={{
                marginTop: 32,
                maxWidth: 560,
                borderLeft: "2px solid var(--accent-1)",
                paddingLeft: 20,
              }}
            >
              <p
                className="font-display"
                style={{
                  fontSize: 15,
                  fontStyle: "italic",
                  lineHeight: 1.7,
                  color: "var(--text-primary)",
                }}
              >
                "The people closest to the problem are closest to the solution. My job is to get out of their way — and build the systems that let them lead."
              </p>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.32 }}
              style={{
                marginTop: 40,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "16px 32px",
              }}
            >
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  const t = document.querySelector("#contact");
                  if (t)
                    t.scrollIntoView({
                      behavior: reduceMotion ? "auto" : "smooth",
                      block: "start",
                    });
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "16px 32px",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  background: "var(--text-primary)",
                  color: "var(--bg-deep)",
                  textDecoration: "none",
                  borderRadius: 2,
                  transition: "opacity 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
              >
                Work with me <span style={{ fontSize: 14 }}>→</span>
              </a>

              <button
                onClick={openPasscode}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "var(--text-primary)",
                  textDecoration: "underline",
                  textUnderlineOffset: 6,
                  textDecorationThickness: 1,
                  padding: 0,
                  transition: "opacity 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.6")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
              >
                <FaLock size={11} /> Download CV
              </button>
            </motion.div>

            {/* Contact row */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.4 }}
              style={{
                marginTop: 48,
                display: "flex",
                flexWrap: "wrap",
                gap: "16px 28px",
                fontSize: 12,
                color: "var(--text-subtle)",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <FaMapMarkerAlt size={12} style={{ color: "var(--accent-1)" }} />
                {CONTACT_BLOCK.location}
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <FaEnvelope size={12} style={{ color: "var(--accent-1)" }} />
                {CONTACT_BLOCK.emails[0]}
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <FaOrcid size={12} style={{ color: "var(--accent-1)" }} />
                {CONTACT_BLOCK.orcid}
              </span>
            </motion.div>
          </div>

          {/* Right column — portrait + chapter panel */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
            style={{ position: "relative", maxWidth: 440, width: "100%", margin: "0 auto" }}
          >
            {/* Portrait */}
            <div
              style={{
                position: "relative",
                width: "100%",
                aspectRatio: "4 / 5",
                borderRadius: 4,
                overflow: "hidden",
                background: "var(--bg-elevated)",
                boxShadow:
                  "0 30px 70px -35px rgba(21,19,17,0.45), 0 0 0 1px var(--border-subtle)",
              }}
            >
              <img
                src={CEO}
                alt="Dr. Christophe Bisangwa"
                loading="eager"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center 20%",
                  display: "block",
                }}
              />
              {/* Gradient overlay */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(to top, rgba(21,19,17,0.85) 0%, rgba(21,19,17,0.25) 45%, transparent 75%)",
                }}
              />
              {/* Caption */}
              <div
                style={{
                  position: "absolute",
                  bottom: 20,
                  left: 20,
                  right: 20,
                  color: "#F8F5F0",
                }}
              >
                <p
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    opacity: 0.7,
                  }}
                >
                  Chapter 01
                </p>
                <p
                  className="font-display"
                  style={{
                    marginTop: 6,
                    fontSize: 18,
                    fontWeight: 600,
                    lineHeight: 1.2,
                  }}
                >
                  Scholar · Logistician · Founder
                </p>
              </div>
              {/* Corner ornaments */}
              <span
                style={{
                  position: "absolute",
                  top: 14,
                  left: 14,
                  width: 24,
                  height: 24,
                  borderTop: "1px solid #E8C79A",
                  borderLeft: "1px solid #E8C79A",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  bottom: 14,
                  right: 14,
                  width: 24,
                  height: 24,
                  borderBottom: "1px solid #E8C79A",
                  borderRight: "1px solid #E8C79A",
                }}
              />
            </div>

            {/* Floating stat card */}
            <div
              style={{
                position: "absolute",
                left: -20,
                bottom: -30,
                background: "var(--bg-card)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 4,
                padding: "16px 20px",
                boxShadow: "0 20px 50px -20px rgba(21,19,17,0.35)",
                minWidth: 160,
              }}
            >
              <p
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: "var(--text-subtle)",
                }}
              >
                Languages
              </p>
              <p
                className="font-display"
                style={{
                  marginTop: 4,
                  fontSize: 28,
                  fontWeight: 600,
                  lineHeight: 1,
                  color: "var(--accent-1)",
                }}
              >
                4
              </p>
              <p
                style={{
                  marginTop: 4,
                  fontSize: 11,
                  color: "var(--text-muted)",
                }}
              >
                English · French · Kinyarwanda · Kirundi
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          MAIN BODY
          ═══════════════════════════════════════════════════════════ */}
      <main
        style={{
          position: "relative",
          maxWidth: 1280,
          margin: "0 auto",
          padding: "0 24px 96px",
        }}
      >
        {/* ── IMPACT ── */}
        <section id="impact" ref={statsRef} style={{ scrollMarginTop: 112 }}>
          <OrnamentalDivider title="Impact" />
          <SectionIntro
            n="01"
            label="Measurable change"
            title="Our impact in"
            highlight="numbers"
            subtitle="Every figure represents a life, a family, and a community moving toward lasting independence."
          />
          <ImpactRail items={statRail} start={statsVisible} />
        </section>

        {/* ── SERVICES ── */}
        <section id="services" style={{ scrollMarginTop: 112 }}>
          <OrnamentalDivider title="Services" />
          <SectionIntro
            n="02"
            label="What I do"
            title="Where rigour meets"
            highlight="delivery"
            subtitle="Six disciplines, one throughline: turning complexity into measurable, human outcomes."
          />
          <div
            style={{
              display: "grid",
              gap: 20,
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            }}
          >
            {services.map((service, i) => (
              <motion.div
                key={service.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
              >
                <PaperPanel className="h-full">
                  <DiamondOrnament side="top" />
                  <DiamondOrnament side="bottom" color="var(--accent-1)" />
                  <div style={{ padding: 28 }}>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 52,
                        height: 52,
                        fontSize: 20,
                        background: "var(--accent-1)",
                        color: "#F8F5F0",
                        borderRadius: 2,
                      }}
                    >
                      {service.icon}
                    </span>
                    <h3
                      className="font-display"
                      style={{
                        marginTop: 24,
                        fontSize: "1.15rem",
                        fontWeight: 600,
                        color: "var(--text-primary)",
                      }}
                    >
                      {service.title}
                    </h3>
                    <p
                      style={{
                        marginTop: 12,
                        fontSize: 14,
                        lineHeight: 1.7,
                        color: "var(--text-muted)",
                      }}
                    >
                      {service.desc}
                    </p>
                  </div>
                </PaperPanel>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── EXPERIENCE ── */}
        <section id="experience" style={{ scrollMarginTop: 112 }}>
          <OrnamentalDivider title="Experience" />
          <SectionIntro
            n="03"
            label="The record"
            title="A decade of"
            highlight="practice"
            subtitle="From field logistics to executive leadership — every role has added a lens."
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {experience.map((exp, i) => (
              <motion.div
                key={exp.role}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
              >
                <PaperPanel>
                  <DiamondOrnament side="top" />
                  <DiamondOrnament side="bottom" color="var(--accent-1)" />
                  <div style={{ padding: "28px 28px 28px 32px" }}>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        gap: 8,
                        alignItems: "baseline",
                      }}
                    >
                      <h3
                        className="font-display"
                        style={{
                          fontSize: "1.35rem",
                          fontWeight: 600,
                          color: "var(--text-primary)",
                        }}
                      >
                        {exp.role}
                      </h3>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: "var(--accent-2)",
                          letterSpacing: "0.06em",
                        }}
                      >
                        {exp.years}
                      </span>
                    </div>
                    <p
                      style={{
                        marginTop: 6,
                        fontSize: 13,
                        color: "var(--accent-1)",
                        fontWeight: 600,
                      }}
                    >
                      {exp.org}
                      {exp.place ? ` · ${exp.place}` : ""}
                    </p>
                    <ul
                      style={{
                        marginTop: 18,
                        paddingLeft: 20,
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                      }}
                    >
                      {exp.bullets.map((b) => (
                        <li
                          key={b}
                          style={{
                            fontSize: 14,
                            lineHeight: 1.7,
                            color: "var(--text-muted)",
                          }}
                        >
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                </PaperPanel>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── EDUCATION ── */}
        <section id="education" style={{ scrollMarginTop: 112 }}>
          <OrnamentalDivider title="Education" />
          <SectionIntro
            n="04"
            label="The foundation"
            title="Four degrees,"
            highlight="one question"
            subtitle="How do institutions and communities actually work? Each degree sharpened a different lens."
          />
          <div
            style={{
              display: "grid",
              gap: 20,
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            }}
          >
            {education.map((edu, i) => (
              <motion.div
                key={edu.degree}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
              >
                <PaperPanel className="h-full">
                  <DiamondOrnament side="top" />
                  <DiamondOrnament side="bottom" color="var(--accent-1)" />
                  <div style={{ padding: 28 }}>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 48,
                        height: 48,
                        fontSize: 18,
                        background: "var(--accent-1)",
                        color: "#F8F5F0",
                        borderRadius: 2,
                      }}
                    >
                      <FaGraduationCap />
                    </span>
                    <h3
                      className="font-display"
                      style={{
                        marginTop: 20,
                        fontSize: "1.05rem",
                        fontWeight: 600,
                        color: "var(--text-primary)",
                        lineHeight: 1.35,
                      }}
                    >
                      {edu.degree}
                    </h3>
                    <p
                      style={{
                        marginTop: 8,
                        fontSize: 13,
                        color: "var(--text-muted)",
                      }}
                    >
                      {edu.school}
                    </p>
                    <p
                      style={{
                        marginTop: 6,
                        fontSize: 12,
                        fontWeight: 600,
                        color: "var(--accent-2)",
                        letterSpacing: "0.06em",
                      }}
                    >
                      {edu.years}
                    </p>
                  </div>
                </PaperPanel>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── PACKAGES ── */}
        <section id="packages" style={{ scrollMarginTop: 112 }}>
          <OrnamentalDivider title="Engagements" />
          <SectionIntro
            n="05"
            label="How we can work together"
            title="Three ways to"
            highlight="engage"
            subtitle="Whether you need a sounding board, a full delivery partner, or a voice on stage."
          />
          <div
            style={{
              display: "grid",
              gap: 24,
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
              alignItems: "stretch",
            }}
          >
            {packages.map((pkg, i) => (
              <motion.div
                key={pkg.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
              >
                <PaperPanel className="h-full" rules={pkg.featured}>
                  <DiamondOrnament
                    side="top"
                    color={pkg.featured ? "var(--accent-1)" : "var(--accent-2)"}
                  />
                  <DiamondOrnament
                    side="bottom"
                    color={pkg.featured ? "var(--accent-1)" : "var(--accent-2)"}
                  />
                  <div
                    style={{
                      padding: 28,
                      display: "flex",
                      flexDirection: "column",
                      height: "100%",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        alignSelf: "flex-start",
                        padding: "4px 12px",
                        fontSize: 10,
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.16em",
                        background: pkg.featured
                          ? "var(--accent-1)"
                          : "var(--bg-elevated)",
                        color: pkg.featured ? "#F8F5F0" : "var(--accent-2)",
                        borderRadius: 2,
                      }}
                    >
                      {pkg.tag}
                    </span>
                    <h3
                      className="font-display"
                      style={{
                        marginTop: 18,
                        fontSize: "1.3rem",
                        fontWeight: 600,
                        color: "var(--text-primary)",
                      }}
                    >
                      {pkg.title}
                    </h3>
                    <p
                      style={{
                        marginTop: 10,
                        fontSize: 14,
                        lineHeight: 1.7,
                        color: "var(--text-muted)",
                      }}
                    >
                      {pkg.desc}
                    </p>
                    <ul
                      style={{
                        marginTop: 20,
                        paddingLeft: 0,
                        listStyle: "none",
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                        flex: 1,
                      }}
                    >
                      {pkg.items.map((item) => (
                        <li
                          key={item}
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 10,
                            fontSize: 13.5,
                            lineHeight: 1.55,
                            color: "var(--text-muted)",
                          }}
                        >
                          <FaCheckCircle
                            style={{
                              color: "var(--accent-1)",
                              marginTop: 4,
                              flexShrink: 0,
                            }}
                            size={11}
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                    <a
                      href="#contact"
                      onClick={(e) => {
                        e.preventDefault();
                        const t = document.querySelector("#contact");
                        if (t)
                          t.scrollIntoView({
                            behavior: reduceMotion ? "auto" : "smooth",
                            block: "start",
                          });
                      }}
                      style={{
                        marginTop: 24,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        padding: "12px 20px",
                        fontSize: 12,
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.14em",
                        background: pkg.featured
                          ? "var(--accent-1)"
                          : "var(--text-primary)",
                        color: pkg.featured ? "#F8F5F0" : "var(--bg-deep)",
                        textDecoration: "none",
                        borderRadius: 2,
                        transition: "opacity 0.2s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
                      onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                    >
                      Enquire <FaArrowRight size={11} />
                    </a>
                  </div>
                </PaperPanel>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── PUBLICATIONS ── */}
        <section id="publications" style={{ scrollMarginTop: 112 }}>
          <OrnamentalDivider title="Publications" />
          <SectionIntro
            n="06"
            label="The written record"
            title="Peer-reviewed"
            highlight="scholarship"
            subtitle="Research at the intersection of gender, cooperatives, and sustainable livelihoods."
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {publications.map((pub, i) => (
              <motion.div
                key={pub.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <PaperPanel>
                  <DiamondOrnament side="top" />
                  <DiamondOrnament side="bottom" color="var(--accent-1)" />
                  <div
                    style={{
                      padding: "20px 24px",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 16,
                    }}
                  >
                    <span
                      className="font-display"
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: "var(--accent-2)",
                        minWidth: 44,
                        fontFamily: "'JetBrains Mono', monospace",
                      }}
                    >
                      [{pub.year}]
                    </span>
                    <div style={{ flex: 1 }}>
                      <p
                        style={{
                          fontSize: 14.5,
                          fontWeight: 600,
                          lineHeight: 1.5,
                          color: "var(--text-primary)",
                        }}
                      >
                        {pub.title}
                      </p>
                      {pub.meta && (
                        <p
                          style={{
                            marginTop: 4,
                            fontSize: 12.5,
                            fontStyle: "italic",
                            color: "var(--text-subtle)",
                          }}
                        >
                          {pub.meta}
                        </p>
                      )}
                      {pub.co && (
                        <p
                          style={{
                            marginTop: 2,
                            fontSize: 12,
                            color: "var(--text-subtle)",
                          }}
                        >
                          {pub.co}
                        </p>
                      )}
                    </div>
                  </div>
                </PaperPanel>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── CERTIFICATIONS ── */}
        <section id="certifications" style={{ scrollMarginTop: 112 }}>
          <OrnamentalDivider title="Certifications" />
          <SectionIntro
            n="07"
            label="Continuous learning"
            title="Selected"
            highlight="credentials"
            subtitle="A commitment to staying current — in disaster risk reduction, food security, and academia."
          />
          <div
            style={{
              display: "grid",
              gap: 16,
              gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
            }}
          >
            {certifications.map((cert, i) => (
              <motion.div
                key={cert}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <PaperPanel className="h-full">
                  <DiamondOrnament side="top" />
                  <DiamondOrnament side="bottom" color="var(--accent-1)" />
                  <div
                    style={{
                      padding: "20px 24px",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 14,
                    }}
                  >
                    <FaAward
                      style={{
                        color: "var(--accent-1)",
                        marginTop: 3,
                        flexShrink: 0,
                      }}
                      size={14}
                    />
                    <p
                      style={{
                        fontSize: 13.5,
                        lineHeight: 1.65,
                        color: "var(--text-muted)",
                      }}
                    >
                      {cert}
                    </p>
                  </div>
                </PaperPanel>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── CTA — split editorial: portrait left, message right ── */}
<section id="cta" style={{ scrollMarginTop: 112 }}>
  <OrnamentalDivider title="Let's build" />
  <motion.div
    variants={fadeUp}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, amount: 0.25 }}
  >
    <style>{`
      .cta-split {
        display: grid;
        grid-template-columns: 1fr;
        gap: 0;
        background: var(--text-primary);
        color: var(--bg-deep);
        border-radius: 4px;
        overflow: hidden;
        position: relative;
      }
      @media (min-width: 900px) {
        .cta-split { grid-template-columns: 1fr 1.15fr; }
      }
      .cta-portrait {
        position: relative;
        min-height: 320px;
        overflow: hidden;
        background: var(--bg-elevated);
      }
      @media (min-width: 900px) {
        .cta-portrait { min-height: 520px; }
      }
      .cta-portrait img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 25%;
        display: block;
      }
      .cta-portrait::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(
          to right,
          rgba(21,19,17,0.15) 0%,
          rgba(21,19,17,0.55) 60%,
          rgba(21,19,17,0.95) 100%
        );
        pointer-events: none;
      }
      @media (max-width: 899px) {
        .cta-portrait::after {
          background: linear-gradient(
            to bottom,
            rgba(21,19,17,0.10) 0%,
            rgba(21,19,17,0.55) 65%,
            rgba(21,19,17,0.95) 100%
          );
        }
      }
      .cta-portrait-caption {
        position: absolute;
        left: 24px;
        bottom: 24px;
        z-index: 2;
        color: #F8F5F0;
      }
      .cta-portrait-corner {
        position: absolute;
        width: 26px;
        height: 26px;
        z-index: 2;
        pointer-events: none;
      }
      .cta-content {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: 56px 44px;
        z-index: 2;
      }
      @media (max-width: 899px) {
        .cta-content {
          padding: 40px 28px 44px;
          text-align: center;
          align-items: center;
        }
      }
    `}</style>

    <div className="cta-split">
      {/* ── LEFT: portrait ── */}
      <div className="cta-portrait">
        <img src={CEO1} alt="Dr. Christophe Bisangwa" loading="lazy" />

        {/* Corner ornaments */}
        <span
          className="cta-portrait-corner"
          style={{
            top: 16,
            left: 16,
            borderTop: "1px solid #E8C79A",
            borderLeft: "1px solid #E8C79A",
          }}
        />
        <span
          className="cta-portrait-corner"
          style={{
            top: 16,
            right: 16,
            borderTop: "1px solid #E8C79A",
            borderRight: "1px solid #E8C79A",
          }}
        />

        {/* Caption */}
        <div className="cta-portrait-caption">
          <p
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#E8C79A",
              margin: 0,
            }}
          >
            Solidarity · Hope · Action
          </p>
          <p
            className="font-display"
            style={{
              marginTop: 8,
              fontSize: 20,
              fontWeight: 600,
              lineHeight: 1.25,
              color: "#F8F5F0",
            }}
          >
            Every collaboration
            <br />
            builds a future.
          </p>
        </div>
      </div>

      {/* ── RIGHT: existing content ── */}
      <div className="cta-content">
        {/* Ambient glows */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            right: -128,
            top: -128,
            width: 320,
            height: 320,
            borderRadius: "50%",
            background: "rgba(176,74,47,0.22)",
            filter: "blur(110px)",
            pointerEvents: "none",
          }}
        />
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: -80,
            bottom: -128,
            width: 288,
            height: 288,
            borderRadius: "50%",
            background: "rgba(155,123,74,0.20)",
            filter: "blur(110px)",
            pointerEvents: "none",
          }}
        />

        <div style={{ position: "relative", width: "100%", maxWidth: 560 }}>
          <SectionMark n="08" label="Get involved" dark />

          <h3
            className="font-display"
            style={{
              marginTop: 32,
              fontSize: "clamp(2rem, 4vw, 2.75rem)",
              fontWeight: 600,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
            }}
          >
            Join our SICP movement for{" "}
            <span style={{ fontStyle: "italic", color: "#E8C79A" }}>change.</span>
          </h3>

          <p
            style={{
              marginTop: 24,
              fontSize: 16,
              lineHeight: 1.75,
              opacity: 0.65,
            }}
          >
            Your support creates ripples of transformation. Every collaboration
            helps build lasting impact across Sub-Saharan Africa.
          </p>

          <div
            style={{
              marginTop: 40,
              display: "flex",
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                const t = document.querySelector("#contact");
                if (t)
                  t.scrollIntoView({
                    behavior: reduceMotion ? "auto" : "smooth",
                    block: "start",
                  });
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                padding: "16px 32px",
                fontSize: 12,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.18em",
                background: "var(--bg-deep)",
                color: "var(--text-primary)",
                textDecoration: "none",
                borderRadius: 2,
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              <FaPaperPlane size={11} /> Start a conversation
            </a>

            <button
              onClick={openPasscode}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "16px 32px",
                fontSize: 12,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.18em",
                background: "transparent",
                color: "var(--bg-deep)",
                border: "1px solid rgba(248,245,240,0.3)",
                borderRadius: 2,
                cursor: "pointer",
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.7")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              <FaLock size={11} /> Download CV
            </button>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
</section>
        {/* ── CONTACT ── */}
        <section id="contact" style={{ scrollMarginTop: 112 }}>
          <OrnamentalDivider title="Contact" />
          <SectionIntro
            n="09"
            label="Let's talk"
            title="Start a"
            highlight="conversation"
            subtitle="Whether you need a research partner, a logistics advisor, or a speaker — I'd love to hear from you."
          />
          <div
            style={{
              display: "grid",
              gap: 32,
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            }}
          >
            {/* Left — details */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                {
                  icon: <FaEnvelope />,
                  label: "Email",
                  value: CONTACT_BLOCK.emails[0],
                  href: `mailto:${CONTACT_BLOCK.emails[0]}`,
                },
                {
                  icon: <FaGlobe />,
                  label: "Website",
                  value: CONTACT_BLOCK.urls[1],
                  href: `https://${CONTACT_BLOCK.urls[1]}`,
                },
                {
                  icon: <FaOrcid />,
                  label: "ORCID",
                  value: CONTACT_BLOCK.orcid,
                  href: `https://orcid.org/${CONTACT_BLOCK.orcid}`,
                },
                {
                  icon: <FaLinkedin />,
                  label: "LinkedIn",
                  value: CONTACT_BLOCK.linkedin,
                  href: `https://${CONTACT_BLOCK.linkedin}`,
                },
              ].map((item) => (
                <PaperPanel key={item.label}>
                  <DiamondOrnament side="top" />
                  <DiamondOrnament side="bottom" color="var(--accent-1)" />
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      padding: "18px 24px",
                      textDecoration: "none",
                    }}
                  >
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 40,
                        height: 40,
                        fontSize: 15,
                        background: "var(--bg-elevated)",
                        color: "var(--accent-1)",
                        borderRadius: 2,
                        flexShrink: 0,
                      }}
                    >
                      {item.icon}
                    </span>
                    <div>
                      <p
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: "0.18em",
                          textTransform: "uppercase",
                          color: "var(--text-subtle)",
                        }}
                      >
                        {item.label}
                      </p>
                      <p
                        style={{
                          marginTop: 2,
                          fontSize: 14,
                          fontWeight: 500,
                          color: "var(--text-primary)",
                        }}
                      >
                        {item.value}
                      </p>
                    </div>
                  </a>
                </PaperPanel>
              ))}
            </div>

            {/* Right — form */}
            <PaperPanel>
              <DiamondOrnament side="top" />
              <DiamondOrnament side="bottom" color="var(--accent-1)" />
              <form onSubmit={handleSubmit} style={{ padding: 28 }}>
                <div
                  style={{
                    display: "grid",
                    gap: 16,
                    gridTemplateColumns: "1fr 1fr",
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: "0.18em",
                        textTransform: "uppercase",
                        color: "var(--text-subtle)",
                        marginBottom: 6,
                      }}
                    >
                      Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder="Your full name"
                      style={{
                        width: "100%",
                        padding: "12px 14px",
                        fontSize: 14,
                        color: "var(--text-primary)",
                        background: "var(--bg-deep)",
                        border: "1px solid var(--border-subtle)",
                        borderRadius: 2,
                        outline: "none",
                      }}
                      onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent-1)")}
                      onBlur={(e) =>
                        (e.currentTarget.style.borderColor = "var(--border-subtle)")
                      }
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: "0.18em",
                        textTransform: "uppercase",
                        color: "var(--text-subtle)",
                        marginBottom: 6,
                      }}
                    >
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="you@example.com"
                      style={{
                        width: "100%",
                        padding: "12px 14px",
                        fontSize: 14,
                        color: "var(--text-primary)",
                        background: "var(--bg-deep)",
                        border: "1px solid var(--border-subtle)",
                        borderRadius: 2,
                        outline: "none",
                      }}
                      onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent-1)")}
                      onBlur={(e) =>
                        (e.currentTarget.style.borderColor = "var(--border-subtle)")
                      }
                    />
                  </div>
                </div>

                <div style={{ marginTop: 16 }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: "var(--text-subtle)",
                      marginBottom: 6,
                    }}
                  >
                    Subject
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    placeholder="What is this about?"
                    style={{
                      width: "100%",
                      padding: "12px 14px",
                      fontSize: 14,
                      color: "var(--text-primary)",
                      background: "var(--bg-deep)",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: 2,
                      outline: "none",
                    }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent-1)")}
                    onBlur={(e) =>
                      (e.currentTarget.style.borderColor = "var(--border-subtle)")
                    }
                  />
                </div>

                <div style={{ marginTop: 16 }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: "var(--text-subtle)",
                      marginBottom: 6,
                    }}
                  >
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    placeholder="Tell me about your project or question..."
                    style={{
                      width: "100%",
                      padding: "12px 14px",
                      fontSize: 14,
                      color: "var(--text-primary)",
                      background: "var(--bg-deep)",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: 2,
                      outline: "none",
                      resize: "vertical",
                      fontFamily: "inherit",
                    }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent-1)")}
                    onBlur={(e) =>
                      (e.currentTarget.style.borderColor = "var(--border-subtle)")
                    }
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    marginTop: 24,
                    width: "100%",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    padding: "16px 24px",
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    background: "var(--text-primary)",
                    color: "var(--bg-deep)",
                    border: "none",
                    borderRadius: 2,
                    cursor: isLoading ? "not-allowed" : "pointer",
                    opacity: isLoading ? 0.6 : 1,
                    transition: "opacity 0.2s",
                  }}
                >
                  {isLoading ? (
                    <>
                      <FaSpinner style={{ animation: "spin 1s linear infinite" }} /> Sending…
                    </>
                  ) : (
                    <>
                      <FaPaperPlane size={11} /> Send message
                    </>
                  )}
                </button>
              </form>
            </PaperPanel>
          </div>
        </section>
      </main>

      {/* ═══════════════════════════════════════════════════════════
          FOOTER
          ═══════════════════════════════════════════════════════════ */}
      <footer
        style={{
          borderTop: "1px solid var(--border-subtle)",
          padding: "40px 24px",
          background: "var(--bg-surface)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div>
            <p
              className="font-display"
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--text-primary)",
              }}
            >
              Dr. Christophe Bisangwa
            </p>
            <p
              style={{
                marginTop: 4,
                fontSize: 12,
                color: "var(--text-subtle)",
              }}
            >
              {CREDENTIALS_LINE}
            </p>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 12,
              color: "var(--text-subtle)",
            }}
          >
            <a
              href={`mailto:${CONTACT_BLOCK.emails[0]}`}
              style={{ color: "var(--text-subtle)", textDecoration: "none" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--accent-1)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-subtle)")}
            >
              <FaEnvelope size={14} />
            </a>
            <a
              href={`https://${CONTACT_BLOCK.linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--text-subtle)", textDecoration: "none" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--accent-1)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-subtle)")}
            >
              <FaLinkedin size={14} />
            </a>
            <a
              href={`https://orcid.org/${CONTACT_BLOCK.orcid}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--text-subtle)", textDecoration: "none" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--accent-1)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-subtle)")}
            >
              <FaOrcid size={14} />
            </a>
          </div>
        </div>
      </footer>

      {/* ═══════════════════════════════════════════════════════════
          PASSCODE MODAL
          ═══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {passcodeOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closePasscode}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 9000,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 16,
              background: "rgba(21,19,17,0.55)",
              backdropFilter: "blur(12px)",
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="passcode-title"
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 8 }}
              transition={{ duration: 0.28, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: "relative",
                width: "100%",
                maxWidth: 440,
                overflow: "hidden",
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 4,
                boxShadow: "0 40px 100px -30px rgba(21,19,17,0.55)",
              }}
            >
              <div style={{ height: 3, background: "var(--accent-1)" }} />
              <div style={{ padding: 28 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 16,
                  }}
                >
                  <h3
                    id="passcode-title"
                    className="font-display"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      fontSize: "1.35rem",
                      fontWeight: 600,
                      color: "var(--text-primary)",
                    }}
                  >
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 36,
                        height: 36,
                        background: "rgba(176,74,47,0.1)",
                        color: "var(--accent-1)",
                        borderRadius: 2,
                      }}
                    >
                      <FaLock size={14} />
                    </span>
                    {unlocked ? "Choose your CV" : "Passcode required"}
                  </h3>
                  <button
                    type="button"
                    onClick={closePasscode}
                    aria-label="Close dialog"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 32,
                      height: 32,
                      border: "1px solid var(--border-subtle)",
                      background: "var(--bg-surface)",
                      color: "var(--text-subtle)",
                      borderRadius: 2,
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                  >
                    <FaTimes size={12} />
                  </button>
                </div>

                {!unlocked ? (
                  <form onSubmit={submitPasscode} style={{ marginTop: 20 }}>
                    <p
                      style={{
                        fontSize: 14,
                        lineHeight: 1.7,
                        color: "var(--text-muted)",
                      }}
                    >
                      This CV is protected. Enter the passcode shared with you to
                      unlock the download options.
                    </p>
                    <div style={{ marginTop: 20 }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: "0.18em",
                          textTransform: "uppercase",
                          color: "var(--text-subtle)",
                          marginBottom: 6,
                        }}
                      >
                        Passcode
                      </label>
                      <div style={{ position: "relative" }}>
                        <input
                          type="password"
                          value={passcode}
                          onChange={(e) => {
                            setPasscode(e.target.value);
                            setPasscodeError("");
                          }}
                          placeholder="Enter passcode"
                          autoFocus
                          style={{
                            width: "100%",
                            padding: "12px 14px 12px 40px",
                            fontSize: 14,
                            color: "var(--text-primary)",
                            background: "var(--bg-deep)",
                            border: `1px solid ${
                              passcodeError
                                ? "var(--accent-1)"
                                : "var(--border-subtle)"
                            }`,
                            borderRadius: 2,
                            outline: "none",
                          }}
                          onFocus={(e) =>
                            (e.currentTarget.style.borderColor = "var(--accent-1)")
                          }
                          onBlur={(e) => {
                            if (!passcodeError)
                              e.currentTarget.style.borderColor =
                                "var(--border-subtle)";
                          }}
                        />
                        <FaLock
                          size={12}
                          style={{
                            position: "absolute",
                            left: 14,
                            top: "50%",
                            transform: "translateY(-50%)",
                            color: "var(--text-subtle)",
                          }}
                        />
                      </div>
                      {passcodeError && (
                        <p
                          style={{
                            marginTop: 8,
                            fontSize: 12,
                            color: "var(--accent-1)",
                          }}
                        >
                          {passcodeError}
                        </p>
                      )}
                    </div>
                    <button
                      type="submit"
                      style={{
                        marginTop: 24,
                        width: "100%",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        padding: "14px 24px",
                        fontSize: 12,
                        fontWeight: 700,
                        letterSpacing: "0.18em",
                        textTransform: "uppercase",
                        background: "var(--text-primary)",
                        color: "var(--bg-deep)",
                        border: "none",
                        borderRadius: 2,
                        cursor: "pointer",
                        transition: "opacity 0.2s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
                      onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                    >
                      <FaUnlock size={11} /> Unlock
                    </button>
                  </form>
                ) : (
                  <div
                    style={{
                      marginTop: 20,
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    <p
                      style={{
                        fontSize: 14,
                        lineHeight: 1.7,
                        color: "var(--text-muted)",
                      }}
                    >
                      Unlocked. Choose the CV that fits your review:
                    </p>
                    {Object.entries(PDF_PROFILES).map(([key, profile]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleDownloadResume(key)}
                        disabled={buildingPdf !== null}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 16,
                          width: "100%",
                          padding: "16px 18px",
                          textAlign: "left",
                          cursor: buildingPdf ? "not-allowed" : "pointer",
                          background: "var(--bg-deep)",
                          border: "1px solid var(--border-subtle)",
                          borderRadius: 2,
                          transition: "border-color 0.2s",
                          opacity: buildingPdf && buildingPdf !== key ? 0.5 : 1,
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.borderColor = "var(--accent-1)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.borderColor = "var(--border-subtle)")
                        }
                      >
                        <div>
                          <p
                            style={{
                              fontSize: 14,
                              fontWeight: 600,
                              color: "var(--text-primary)",
                            }}
                          >
                            {profile.heading}
                          </p>
                          <p
                            style={{
                              marginTop: 2,
                              fontSize: 12,
                              color: "var(--text-subtle)",
                            }}
                          >
                            {profile.tagline}
                          </p>
                        </div>
                        <span style={{ color: "var(--accent-1)", flexShrink: 0 }}>
                          {buildingPdf === key ? (
                            <FaSpinner style={{ animation: "spin 1s linear infinite" }} />
                          ) : (
                            <FaDownload size={14} />
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ToastContainer
        position="bottom-right"
        theme={theme === "dark" ? "dark" : "light"}
      />
    </div>
  );
}
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import jsPDF from "jspdf";
import api from "../api/api";
import {
  FaGraduationCap, FaTruck, FaChartBar, FaCode, FaGlobe,
  FaRocket, FaArrowRight, FaEnvelope, FaPhone, FaMapMarkerAlt,
  FaLinkedin, FaGithub, FaOrcid, FaResearchgate, FaQuoteLeft,
  FaCheckCircle, FaHome, FaHandsHelping,
  FaAward, FaFileAlt, FaChevronDown,
  FaSun, FaMoon, FaPaperPlane, FaSpinner, FaDownload,
  FaHeart, FaUsers, FaBook, FaClipboardList,
} from "react-icons/fa";

/* Assets — replace with Winifred's own photo/signature when available */
import CEO from "../assets/women/winifred.jpg";
import Signature from "../assets/women/Signature.jpg";

/* ═════════════════════════════════════════════════════════════
   THEME TOKENS — light = default
   ═════════════════════════════════════════════════════════════ */
const THEMES = {
  light: {
    "--bg-deep": "#F8F5F0",
    "--bg-surface": "#FDFCFA",
    "--bg-card": "#FFFFFF",
    "--bg-card-hover": "#FBF8F3",
    "--bg-elevated": "#F1EBE0",
    "--text-primary": "#151311",
    "--text-secondary": "#4A423B",
    "--text-muted": "#6B625A",
    "--text-subtle": "#8A8177",
    "--accent-1": "#B04A2F",
    "--accent-2": "#9B7B4A",
    "--accent-3": "#C8955A",
    "--accent-glow": "rgba(176,74,47,0.18)",
    "--accent-glow-2": "rgba(155,123,74,0.14)",
    "--gradient-primary": "linear-gradient(135deg, #B04A2F 0%, #9B7B4A 55%, #C8955A 100%)",
    "--gradient-subtle": "linear-gradient(135deg, rgba(176,74,47,0.08) 0%, rgba(155,123,74,0.06) 50%, rgba(200,149,90,0.04) 100%)",
    "--border-subtle": "#E5DFD5",
    "--border-strong": "#D9D0C2",
    "--border-glow": "rgba(176,74,47,0.45)",
    "--shadow-card": "0 4px 32px rgba(21,19,17,0.08)",
    "--shadow-hover": "0 20px 60px -20px rgba(21,19,17,0.22)",
    "--star-opacity": "0.15",
    "--grain-blend": "multiply",
    "--grain-opacity": "0.05",
    "--hero-radial": "radial-gradient(ellipse at 20% 10%, rgba(176,74,47,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(155,123,74,0.05) 0%, transparent 60%), radial-gradient(ellipse at 50% 80%, rgba(200,149,90,0.04) 0%, transparent 55%)",
  },
  dark: {
    "--bg-deep": "#0A0806",
    "--bg-surface": "#0F0D0B",
    "--bg-card": "#151210",
    "--bg-card-hover": "#1D1814",
    "--bg-elevated": "#1A1613",
    "--text-primary": "#F8F5F0",
    "--text-secondary": "rgba(248,245,240,0.68)",
    "--text-muted": "rgba(248,245,240,0.45)",
    "--text-subtle": "rgba(248,245,240,0.32)",
    "--accent-1": "#B04A2F",
    "--accent-2": "#9B7B4A",
    "--accent-3": "#E8C79A",
    "--accent-glow": "rgba(176,74,47,0.35)",
    "--accent-glow-2": "rgba(232,199,154,0.22)",
    "--gradient-primary": "linear-gradient(135deg, #B04A2F 0%, #9B7B4A 50%, #E8C79A 100%)",
    "--gradient-subtle": "linear-gradient(135deg, rgba(176,74,47,0.14) 0%, rgba(155,123,74,0.10) 50%, rgba(232,199,154,0.06) 100%)",
    "--border-subtle": "rgba(248,245,240,0.10)",
    "--border-strong": "rgba(248,245,240,0.18)",
    "--border-glow": "rgba(232,199,154,0.35)",
    "--shadow-card": "0 4px 32px rgba(0,0,0,0.5)",
    "--shadow-hover": "0 20px 60px -20px rgba(0,0,0,0.8)",
    "--star-opacity": "0.75",
    "--grain-blend": "screen",
    "--grain-opacity": "0.05",
    "--hero-radial": "radial-gradient(ellipse at 20% 10%, rgba(176,74,47,0.10) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(155,123,74,0.08) 0%, transparent 60%), radial-gradient(ellipse at 50% 80%, rgba(232,199,154,0.05) 0%, transparent 55%)",
  },
};

const PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E\")";

/* ═════════════════════════════════════════════════════════════
   CONTACT POSTING — api.post with mailto fallback
   ═════════════════════════════════════════════════════════════ */
const CONTACT_PATH = "/contact";

const postContactMessage = async (formData) => {
  try {
    const res = await api.post(CONTACT_PATH, formData, { timeout: 60000 });
    return res.data;
  } catch (err) {
    const subject = encodeURIComponent(`[Portfolio] ${formData.subject}`);
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
    );
    window.location.href = `mailto:winifred@sicpcharity.org,info@sicpcharity.org?subject=${subject}&body=${body}`;
    throw new Error(
      err?.response?.data?.message ||
        "Server route unavailable — an email draft has been opened for you instead."
    );
  }
};

/* ═════════════════════════════════════════════════════════════
   PDF HELPERS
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

/* ───────── Palette ───────── */
const SKY_BLUE   = [44, 67, 86];
const BRONZE_RGB = [155, 123, 74];
const BRONZE_LT  = [200, 149, 90];
const CREAM_RGB  = [244, 239, 230];
const CREAM_SOFT = [250, 247, 241];
const MUTED_RGB  = [107, 98, 90];
const SUBTLE_RGB = [138, 129, 119];
const LINE_RGB   = [229, 223, 213];
const WHITE_RGB  = [255, 255, 255];

const CONTACT_BLOCK = {
  emails: ["winifred@sicpcharity.org", "info@sicpcharity.org"],
  urls:   ["www.sicpcharity.org", "www.sicpcharity.org/team"],
  location: "Kigali, Rwanda",
  orcid: "—",
  linkedin: "linkedin.com/in/winifred-nyirahabarugira",
};

/* ───────── Credentials ───────── */
const CREDENTIALS_LINE =
  "Founder & Community Leader · SICP    |    A2 Humanities · Commerce & Accounting    |    Bible College Certificate";

/* ───────── Master narrative ───────── */
const MASTER_NARRATIVE =
  "My work began long before the classroom. As a young woman in Kigali I watched neighbours raise children on nothing but courage, and I learned early that a mother's strength is a community's first safety net. I trained in commerce and accounting, spent years on census and survey teams for the National Institute of Statistics of Rwanda and the World Bank, and saw how the right data can change a policy, a budget, a life. That work showed me what was missing: a place where vulnerable children and their families could find food, school support, and dignity without shame. So in 2020 I founded the Solidarity Initiative for Children and Peoples (SICP). I am a mother of three — one son and two daughters — and SICP is, in a very real sense, my fourth child. I build it with the same stubborn love: direct, local, accountable to the families it serves, and open to partnership with anyone who wants to do good work well.";

/* ───────── Profiles for PDF download ───────── */
const PDF_PROFILES = {
  cv: {
    filename: "Winifred_Nyirahabarugira_CV",
    heading: "CURRICULUM VITAE",
    tagline: "Community Leader · Founder · Data & Administration",
    sections: ["profile", "whyMe", "experience", "education", "trainings", "skills", "languages", "references"],
    whyMeLead: "Founder of SICP. Mother of three. And a quiet data expert with a decade of field experience.",
    whyMe: MASTER_NARRATIVE,
  },
  leadership: {
    filename: "Winifred_Nyirahabarugira_Resume_NGO",
    heading: "NGO & COMMUNITY LEADERSHIP RESUME",
    tagline: "Founder · Programme coordination · Community engagement",
    sections: ["profile", "impact", "whyMe", "experience", "skills", "languages", "education"],
    whyMeLead: "A local founder who built an organisation from the ground up — and keeps it accountable to the people it serves.",
    whyMe:
      "I founded SICP in 2020 because I was tired of watching fragmented charity create dependency. Solidarity Initiative for Children and Peoples was designed to keep decision-making close to the community, to measure honestly, and to treat every mother's request for help as a partnership. My background in community-based research — with NISR, the Governance Advisory Council, and the World Bank's Moving Out of Poverty study — gave me the discipline to plan, monitor, and adapt. My years in accounting and administration gave me the patience to manage a budget and a team. I am a fast learner, a bridge between grassroots reality and formal process, and I do not believe leadership is a title. It is showing up.",
  },
  research: {
    filename: "Winifred_Nyirahabarugira_Resume_Research",
    heading: "RESEARCH & DATA COLLECTION RESUME",
    tagline: "Census · Survey data · CsPro · Data entry",
    sections: ["profile", "whyMe", "experience", "skills", "trainings", "languages", "education"],
    whyMeLead: "From census coding at NISR to World Bank survey data — I have collected, entered, and checked the data that underpins national policy.",
    whyMe:
      "Data collection is not clerical work. It is the moment a policy learns whether it works. I have done that work for the National Institute of Statistics of Rwanda (2012–2013 general census), the Governance Advisory Council (citizens' report card survey), the World Bank's Moving out of Poverty research, ONAPO, PEV vaccination evaluation, and many other field teams. I am fluent in the full loop: design, collection, data entry, CsPro coding, and cleaning. I am accurate, patient with respondents, comfortable in rural or urban settings, and senior enough to manage a team of enumerators while still doing a full day's field work myself.",
  },
  admin: {
    filename: "Winifred_Nyirahabarugira_Resume_Administration",
    heading: "ADMINISTRATION & FINANCE RESUME",
    tagline: "Accounting · Archiving · Office systems",
    sections: ["profile", "whyMe", "experience", "skills", "trainings", "education", "languages"],
    whyMeLead: "I bring the rigour of a former CSR archivist and enterprise accountant to community work.",
    whyMe:
      "I spent years in accounting and audit at Enterprise Merculia, and eight years as an archivist at Caisse Social du Rwanda (now RSSB). Both roles taught me the same lesson from different angles: the smallest detail matters. An incomplete file, a missing signature, a late ledger entry — these are the cracks through which trust leaks away. I bring that discipline to SICP. I am comfortable with Microsoft Word, Excel, PowerPoint, and CsPro, and I can set up a paper or digital filing system that an organisation can actually use. I am not a CPA, but I am the person who keeps a small NGO compliant, tidy, and ready when a funder asks a hard question.",
  },
};

/* ───────── Page frame ───────── */
const drawPageFrame = (doc, w, h) => {
  doc.setFillColor(...SKY_BLUE);
  doc.rect(0, 0, w, 10, "F");
  doc.setFillColor(...CREAM_RGB);
  doc.rect(0, 10, 8, h - 10, "F");
  doc.rect(w - 8, 10, 8, h - 10, "F");

  const band = [
    [155, 123, 74],
    [176, 110, 70],
    [150, 95, 70],
    [44, 67, 86],
  ];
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
    if (idx < experiences.length - 1) {
      doc.line(margin + 4, y - 2, margin + 4, y + 44);
    }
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
    if (idx < education.length - 1) {
      doc.line(margin + 4, y - 2, margin + 4, y + 28);
    }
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

const drawTrainingsBlock = (doc, margin, y, trainings, w) => {
  if (!Array.isArray(trainings)) return y;
  trainings.forEach((t) => {
    doc.setFillColor(...BRONZE_RGB);
    doc.circle(margin + 3, y - 3, 1.3, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    doc.setTextColor(...MUTED_RGB);
    const lines = doc.splitTextToSize(String(t), w - margin * 2 - 16);
    doc.text(lines, margin + 12, y);
    y += lines.length * 11 + 4;
  });
  return y;
};

const SKILL_CATEGORIES = [
  { label: "Data & Research", items: ["CsPro", "Census coding", "Survey data collection", "Data entry", "Data cleaning"] },
  { label: "Administration", items: ["Microsoft Word", "Microsoft Excel", "Microsoft PowerPoint", "Archiving", "Accounting / audit"] },
  { label: "Community & Livelihood", items: ["Business skills", "Income-generating projects", "Customer care", "Rights-based approach"] },
  { label: "Leadership", items: ["Team coordination", "Programme planning", "Community engagement", "Reporting"] },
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
  { name: "Kinyarwanda", level: 5, label: "Native" },
  { name: "English",     level: 4, label: "Very good" },
  { name: "French",      level: 4, label: "Very good" },
  { name: "Swahili",     level: 3, label: "Good" },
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
    { label: "EMAIL",    items: CONTACT_BLOCK.emails },
    { label: "WEBSITE",  items: CONTACT_BLOCK.urls },
    { label: "LOCATION", items: [CONTACT_BLOCK.location] },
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
    const itemLines = c.items.map((it) =>
      doc.splitTextToSize(breakUrl(it), colW - 12)
    );
    const totalLines = itemLines.reduce((n, l) => n + l.length, 0);
    const height =
      rowPadTop +
      totalLines * itemLineH +
      (c.items.length - 1) * itemGap;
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
    { num: "15+", label: "Years of field experience" },
    { num: "5",   label: "Sectors served" },
    { num: "4",   label: "Languages spoken" },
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
    try {
      doc.addImage(sigC, getPdfImageFormat(sigC), leftX, y + 12, 120, 34);
    } catch {}
  }
  doc.setDrawColor(...SKY_BLUE);
  doc.setLineWidth(0.9);
  doc.line(leftX, y + 52, leftX + 130, y + 52);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...SKY_BLUE);
  doc.text("NYIRAHABARUGIRA Winifred", leftX, y + 68);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  doc.setTextColor(...MUTED_RGB);
  doc.text("Founder · Solidarity Initiative for Children and Peoples", leftX, y + 82);
  doc.text("A2 Humanities · Commerce & Accounting", leftX, y + 94);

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

/* ═════════════════════════════════════════════════════════════
   MAIN RESUME BUILDER
   ═════════════════════════════════════════════════════════════ */
const buildResumePdf = async (profileKey, data) => {
  const profile = PDF_PROFILES[profileKey];
  if (!profile) throw new Error(`Unknown profile: ${profileKey}`);

  const education = data.education;
  const trainings = data.trainings;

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

  /* ── Header ── */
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
  doc.text("Nyirahabarugira Winifred", textX, 60);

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
      case "profile": {
        ensureSpace(120);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Profile");
        y = drawParagraph(doc, margin, y, data.profile, w, { size: 9.6, lineHeight: 14.5 });
        y += 16;
        break;
      }
      case "whyMe": {
        ensureSpace(180);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Why Me");
        y = drawWhyMe(doc, margin, y, w, profile.whyMeLead, profile.whyMe);
        break;
      }
      case "impact": {
        ensureSpace(80);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Selected Impact");
        y = drawBulletList(doc, margin, y, [
          "Founded SICP (2020) — now serving vulnerable children and families across Kigali.",
          "15+ years of field research and data collection for NISR, World Bank, ONAPO, PEV.",
          "Managed accounting and audit records at Enterprise Merculia.",
          "8 years as archivist at Caisse Social du Rwanda (now RSSB).",
        ], w);
        y += 14;
        break;
      }
      case "experience": {
        ensureSpace(160);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Professional Experience");
        y = drawExperienceBlock(doc, margin, y, data.experience, w);
        y += 8;
        break;
      }
      case "education": {
        ensureSpace(160);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Education");
        y = drawEducationBlock(doc, margin, y, education, w);
        y += 6;
        break;
      }
      case "trainings": {
        ensureSpace(120);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Trainings & Certificates");
        y = drawTrainingsBlock(doc, margin, y, trainings, w);
        y += 10;
        break;
      }
      case "skills": {
        ensureSpace(160);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Skills");
        y = drawSkillsGrid(doc, margin, y, w);
        y += 6;
        break;
      }
      case "languages": {
        ensureSpace(140);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "Languages");
        y = drawLanguages(doc, margin, y, w);
        y += 6;
        break;
      }
      case "references": {
        ensureSpace(80);
        y = drawSectionHeader(doc, margin, y, w, nextNum(), "References");
        y = drawBulletList(doc, margin, y, [
          "Marcia Wotman — Executive Administrative Assistant, Commission Ministers Network (CMN), Kerrville, TX, USA. +1-210-792-8914.",
          "Rose Kamurase — (contact details available on request).",
        ], w);
        y += 14;
        break;
      }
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

  const dateStr = new Date().toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });

  drawSignatureCard(
    doc,
    margin,
    sigY,
    w,
    sigC,
    dateStr,
    CONTACT_BLOCK.emails[0]
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...SUBTLE_RGB);
  doc.text(
    `${CONTACT_BLOCK.urls[0]}  ·  ${CONTACT_BLOCK.emails[1]}`,
    w / 2, h - 14, { align: "center" }
  );

  doc.save(`${profile.filename}.pdf`);
};

/* ───────── UI primitives ───────── */
const SectionMark = ({ n, label }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 14, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.28em", marginBottom: 22 }}>
    <span style={{ color: "var(--accent-1)" }}>{n}</span>
    <span style={{ width: 40, height: 1, background: "var(--border-strong)" }} />
    <span style={{ color: "var(--text-subtle)" }}>{label}</span>
  </div>
);

const usePrefersReducedMotion = () => {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);
  return reduce;
};

const TiltCard = ({ children, className, style }) => {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glow: false });
  const cardRef = useRef(null);
  const reduce = usePrefersReducedMotion();

  const handleMouseMove = (e) => {
    if (reduce || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -8;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 8;
    setTilt({ rotateX, rotateY, glow: true });
  };

  const handleMouseLeave = () => setTilt({ rotateX: 0, rotateY: 0, glow: false });

  return (
    <div
      ref={cardRef}
      className={className}
      style={{
        ...(style || {}),
        transform: `perspective(900px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: tilt.glow ? "transform 0.15s ease-out" : "transform 0.5s ease, box-shadow 0.4s ease, border-color 0.3s ease",
        boxShadow: tilt.glow ? "0 0 50px var(--accent-glow), 0 0 100px var(--accent-glow-2)" : undefined,
        willChange: tilt.glow ? "transform" : "auto",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
};

const useTypewriter = (text, speed = 22, enabled = true) => {
  const [display, setDisplay] = useState(enabled ? "" : text);
  useEffect(() => {
    if (!enabled) { setDisplay(text); return; }
    let i = 0;
    setDisplay("");
    const interval = setInterval(() => {
      setDisplay(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed, enabled]);
  return display;
};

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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [showResumeMenu, setShowResumeMenu] = useState(false);
  const [buildingPdf, setBuildingPdf] = useState(null);
  const reduce = usePrefersReducedMotion();
  const observerRef = useRef(null);

  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [isLoading, setIsLoading] = useState(false);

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
    const opts = { threshold: 0.15, rootMargin: "0px 0px -40px 0px" };
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const el = e.target;
          el.style.animation = "none";
          void el.offsetHeight;
          el.style.animation = "";
        }
      });
    }, opts);
    document.querySelectorAll('[class*="anim-"]').forEach((el) => observerRef.current.observe(el));
    return () => observerRef.current?.disconnect();
  }, []);

  const handleLinkClick = () => setMobileOpen(false);
  const handleSmoothScroll = (e, id) => {
    e.preventDefault();
    const t = document.querySelector(id);
    if (t) t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    handleLinkClick();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    try {
      await postContactMessage(formData);
      toast.success("Thank you! I'll get back to you within 24 hours.");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      toast.info(
        err?.message ||
          "Server route unavailable — an email draft has been opened for you."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const progress = (() => {
    if (typeof document === "undefined") return 0;
    const docH = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    return docH > 0 ? (scrollY / docH) * 100 : 0;
  })();

  const heroSubtitle =
    "Founder of SICP, mother of three, and a community-centred data expert. For over fifteen years I have collected the evidence that shapes policy — now I use it to build a local organisation that puts children and families first.";

  const typedSubtitle = useTypewriter(heroSubtitle, 22, !reduce);

  /* ─── DATA ─── */
  const services = [
    { icon: <FaHandsHelping />, title: "Community Leadership", desc: "Founded and led SICP — a grassroots organisation focused on vulnerable children, women's livelihoods, and community-led development in Rwanda." },
    { icon: <FaChartBar />, title: "Research & Data Collection", desc: "15+ years of census, survey, and evaluation fieldwork for NISR, the World Bank, ONAPO, PEV, and more. Fluent in CsPro, data entry, and cleaning." },
    { icon: <FaClipboardList />, title: "Programme Coordination", desc: "Planning, budgeting, and reporting for small-scale community projects — from income-generating activities to child welfare support." },
    { icon: <FaBook />, title: "Administration & Finance", desc: "Accounting, audit, archiving, and office systems. I keep the back office compliant, tidy, and ready for funders." },
    { icon: <FaUsers />, title: "Team & Volunteer Management", desc: "I recruit, train, and coordinate community volunteers and field enumerators — often people who have never held a formal job before." },
    { icon: <FaGlobe />, title: "Cross-Cultural & Bilingual", desc: "Kinyarwanda native; English, French, Swahili working proficiency. I bridge community voices and formal reporting in three languages." },
  ];

  const packages = [
    { title: "Community Consultation", tag: "For NGOs & donors", items: ["Local context assessment", "Community entry & trust mapping", "Stakeholder meetings", "Written field notes"], desc: "A grounded briefing on how your project will land in a Rwandan community.", featured: false },
    { title: "Field Research & Data", tag: "Most requested", items: ["Survey design review", "Enumerator training", "Data collection & entry", "CsPro coding & cleaning"], desc: "End-to-end field research with a veteran enumerator and data specialist.", featured: true },
    { title: "Programme Mentorship", tag: "For grassroots organisations", items: ["Budgeting & reporting", "Donor compliance", "Team coordination", "Office systems setup"], desc: "Hands-on support for small organisations building the basics.", featured: false },
  ];

  const education = [
    { degree: "Certificate in Biblical Studies", school: "Ernest Angley's Bible College", years: "2016 — 2017" },
    { degree: "Advanced Level Diploma — Humanities (Commerce & Accounting)", school: "Groupe Scolaire de Save (Filles)", years: "1990 — 1992" },
    { degree: "Secondary Studies", school: "Institut Presbytérien de Kilinda (IPK)", years: "1985 — 1989" },
  ];

  const trainings = [
    "Commission Ministers Network (CMN), Kerrville, TX — Studies, trainings & webinars (2019–2024).",
    "Christian Leaders Fellowship (CLF) — Certificate, CLF Word Online Conference (2020).",
    "Dynamic Church Planting International (DCPI) — Equipping Leaders to Plant Dynamic Churches (2018).",
    "International Leadership Conference (ILC) — Certificate of participation (2012).",
    "International Communion of Kingdom Ministers — Certificate of Ordination (2012).",
    "Digital Opportunity Trust (Dot Rwanda) — Certificate of Completion (2011).",
  ];

  const experience = [
    { role: "Founder & Executive Director", org: "Solidarity Initiative for Children and Peoples (SICP)", place: "Kigali, Rwanda", years: "2020 — Present", bullets: ["Founded a grassroots organisation serving vulnerable children, youth, and families in Kigali.", "Designed and launched community-based child welfare and livelihood projects.", "Manage budgets, volunteers, and partner relationships with local leaders and churches.", "Oversee monitoring and reporting to ensure transparency and community accountability."] },
    { role: "Coder", org: "National Institute of Statistics of Rwanda (NISR)", place: "Kigali, Rwanda", years: "Nov 2012 — Mar 2013", bullets: ["Coded and cleaned data for the General Census of Population and Housing.", "Worked in a fast-paced team handling large volumes of census questionnaires.", "Maintained accuracy under strict quality-control standards."] },
    { role: "Data Collector", org: "Governance Advisory Council (GAC / RGB)", place: "Rwanda", years: "Nov — Dec 2010", bullets: ["Conducted citizens' report card surveys on service delivery in local government.", "Interviewed households and recorded feedback on public services.", "Contributed to research that informed governance reforms."] },
    { role: "Accountant", org: "Enterprise Merculia", place: "Kigali, Rwanda", years: "Feb — May 2009", bullets: ["Handled facility service accounting and supported internal audit.", "Maintained ledgers, receipts, and financial records."] },
    { role: "Data Entry", org: "ONAPO", place: "Rwanda", years: "Apr 2007", bullets: ["Entered and verified data for the Agasaro research project."] },
    { role: "Data Collector", org: "COOPEDU", place: "Rwanda", years: "Feb 2006", bullets: ["Collected field data on microfinance performance and customer satisfaction."] },
    { role: "Data Collector", org: "World Bank — Moving out of Poverty (DMC)", place: "Rwanda", years: "Mar — May 2005", bullets: ["Collected qualitative and quantitative data for the World Bank's Moving out of Poverty study.", "Interviewed households on direct marketing and livelihood strategies."] },
    { role: "Data Entry", org: "Programme Elargi de Vaccination (PEV)", place: "Rwanda", years: "May 2003", bullets: ["Entered data for the evaluation of measles and routine vaccination campaigns."] },
    { role: "Data Collector", org: "Projet d'Appui au Secteur Rural (RSSP/MINAGRI)", place: "Rwanda", years: "Jan — Feb 2003", bullets: ["Surveyed farmers and ranchers (abahinzi n'aborozi) on rural sector support."] },
    { role: "Data Collector", org: "Johns Hopkins University / Population Communication Services", place: "Kigali & Butare, Rwanda", years: "May 2002", bullets: ["Collected data for a youth sexuality research project among adolescents."] },
    { role: "Data Collector", org: "Projet de Développement du Marché Agricole au Rwanda (PDMAR)", place: "Rwanda", years: "Jan — Feb 2002", bullets: ["Researched incomes from agricultural production sold at market."] },
    { role: "Archivist", org: "Caisse Sociale du Rwanda (CSR, now RSSB)", place: "Kigali, Rwanda", years: "Jan 1995 — Nov 2001", bullets: ["Managed records and archives for the national social security fund.", "Maintained filing systems and responded to record requests."] },
  ];

  const PROFILE_TEXT =
    "Community leader and data specialist with over 15 years of field experience in Rwandan survey and census work. Founder and Executive Director of the Solidarity Initiative for Children and Peoples (SICP), a grassroots organisation supporting vulnerable children and families in Kigali. Experienced in CsPro, data collection, data entry, accounting, and archiving. Fluent in Kinyarwanda, with working proficiency in English, French, and Swahili.";

  const handleDownloadResume = async (key) => {
    try {
      setBuildingPdf(key);
      setShowResumeMenu(false);
      await buildResumePdf(key, {
        profile: PROFILE_TEXT,
        experience,
        education,
        trainings,
        languages: LANGUAGES,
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
          background: var(--hero-radial), var(--bg-deep);
          transition: background 0.5s ease, color 0.3s ease;
          -webkit-font-smoothing: antialiased;
        }
        .page-wrapper::before {
          content:''; position:fixed; inset:0; pointer-events:none;
          opacity: var(--grain-opacity); mix-blend-mode: var(--grain-blend);
          background-image: ${PAPER_GRAIN}; z-index:0; transition: opacity 0.5s ease;
        }
        .page-wrapper * { margin:0; padding:0; box-sizing:border-box; }
        ::-webkit-scrollbar { width:8px; }
        ::-webkit-scrollbar-track { background: var(--bg-deep); }
        ::-webkit-scrollbar-thumb { background: var(--accent-2); border-radius:10px; }
        ::selection { background: var(--accent-3); color:#151311; }

        .starfield {
          position: fixed; inset:0; pointer-events:none; z-index:0;
          opacity: var(--star-opacity); transition: opacity 0.5s ease;
          background:
            radial-gradient(1px 1px at 10% 20%, var(--accent-3), transparent),
            radial-gradient(1px 1px at 30% 70%, var(--accent-3), transparent),
            radial-gradient(1.5px 1.5px at 50% 30%, var(--accent-3), transparent),
            radial-gradient(1px 1px at 80% 10%, var(--accent-3), transparent),
            radial-gradient(1px 1px at 70% 90%, var(--accent-3), transparent),
            radial-gradient(1.5px 1.5px at 15% 55%, var(--accent-3), transparent),
            radial-gradient(1px 1px at 90% 50%, var(--accent-3), transparent),
            radial-gradient(1px 1px at 40% 80%, var(--accent-3), transparent);
        }
        .scroll-progress {
          position: fixed; top:0; left:0; height:2px;
          background: var(--accent-1); z-index:10000;
          transition: width 0.1s ease-out;
        }

        .navbar {
          position: fixed; top:0; left:0; right:0; z-index:1000;
          padding: 18px 40px;
          display:flex; align-items:center; justify-content:space-between;
          transition: background 0.4s, padding 0.4s, border-color 0.4s, backdrop-filter 0.4s;
          border-bottom: 1px solid transparent;
        }
        .navbar.scrolled {
          backdrop-filter: blur(28px);
          background: color-mix(in srgb, var(--bg-surface) 82%, transparent);
          border-bottom: 1px solid var(--border-subtle);
          padding: 12px 40px;
        }
        .navbar-logo { display:flex; align-items:center; gap:12px; text-decoration:none; z-index:1001; }
        .navbar-logo .logo-symbol {
          width:40px; height:40px; border-radius:4px;
          background: var(--gradient-primary);
          display:flex; align-items:center; justify-content:center;
          font-family:'Fraunces',serif; font-weight:600; font-size:1.1rem; color:#fff;
          position:relative; overflow:hidden;
        }
        .navbar-logo .logo-symbol::after {
          content:''; position:absolute; inset:0;
          background: linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.28) 50%, transparent 60%);
          animation: shimmer 3.5s infinite;
        }
        .navbar-logo .logo-text {
          font-family:'Fraunces',serif; font-weight:600; font-size:1.2rem;
          letter-spacing:-0.02em; color: var(--text-primary);
        }
        .navbar-logo .logo-text .digital {
          background: var(--gradient-primary);
          -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
        }
        .nav-links { display:flex; list-style:none; gap:4px; align-items:center; }
        .nav-links a {
          text-decoration:none; color: var(--text-secondary); font-weight:500; font-size:0.9rem;
          padding:10px 16px; border-radius:4px;
          transition: color 0.2s, background 0.2s;
        }
        .nav-links a:hover { color: var(--text-primary); background: var(--bg-card-hover); }
        .nav-links .nav-cta {
          background: var(--accent-1); color:#fff !important;
          font-weight:600; padding:10px 20px;
        }
        .nav-actions { display:flex; align-items:center; gap:10px; }
        .mobile-menu-btn { display:none; background:none; border:none; cursor:pointer; z-index:1001; }
        .mobile-menu-btn span {
          display:block; width:26px; height:2px; background: var(--text-primary);
          margin:6px 0; border-radius:2px; transition:0.2s;
        }

        .container { max-width:1200px; margin:0 auto; padding:0 32px; }
        .section { padding:110px 0; position:relative; }
        .section-title {
          font-family:'Fraunces',serif; font-size: clamp(2rem, 4vw, 3.1rem);
          font-weight:600; letter-spacing:-0.03em; line-height:1.1;
          margin-bottom:20px; color: var(--text-primary);
        }
        .section-title em { font-style:italic; color: var(--accent-1); }
        .section-subtitle {
          font-size:1.05rem; color: var(--text-secondary);
          max-width:620px; margin-bottom:60px; line-height:1.75;
        }
        .text-center { text-align:center; }
        .mx-auto { margin-left:auto; margin-right:auto; }

        .theme-toggle {
          width:40px; height:40px; border-radius:50%;
          background: var(--bg-card); border:1px solid var(--border-subtle);
          color: var(--accent-3); display:inline-flex; align-items:center; justify-content:center;
          cursor:pointer; backdrop-filter: blur(10px);
          transition: transform 0.4s cubic-bezier(0.34,1.56,0.64,1), border-color 0.3s, background 0.3s, color 0.3s;
        }
        .theme-toggle:hover { border-color: var(--accent-3); transform: rotate(20deg) scale(1.08); }

        .hero-section {
          min-height:100vh; display:flex; align-items:center;
          position:relative; overflow:hidden; padding:140px 0 100px;
        }
        .hero-grid {
          display:grid; grid-template-columns:1.15fr 1fr;
          gap:70px; align-items:center; position:relative; z-index:1;
        }
        .hero-content h1 {
          font-family:'Fraunces',serif; font-size: clamp(2.4rem, 5vw, 4.1rem);
          font-weight:600; line-height:1.05; letter-spacing:-0.035em;
          margin-bottom:22px; color: var(--text-primary);
        }
        .gradient-text {
          background: var(--gradient-primary); background-size:200% 200%;
          -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color: transparent;
          animation: gradientShift 8s ease infinite;
        }
        .hero-subtitle {
          font-size:1.1rem; color: var(--text-secondary);
          margin-bottom:34px; max-width:560px; min-height:5.5em; line-height:1.75;
        }
        .cursor-blink {
          display:inline-block; width:2px; height:1.05em; background: var(--accent-3);
          margin-left:2px; vertical-align:text-bottom; animation: blink 0.8s step-end infinite;
        }
        .hero-buttons { display:flex; gap:14px; flex-wrap:wrap; align-items:center; }
        .btn {
          display:inline-flex; align-items:center; gap:8px;
          padding:14px 26px; border-radius:4px; font-weight:600; font-size:0.95rem;
          text-decoration:none; cursor:pointer; border:none;
          transition: transform 0.4s cubic-bezier(0.34,1.56,0.64,1), background 0.3s, border-color 0.3s, box-shadow 0.3s;
          font-family:'Inter',sans-serif; position:relative; overflow:hidden;
          letter-spacing:-0.01em;
        }
        .btn:disabled { opacity:0.7; cursor:not-allowed; }
        .btn-primary { background: var(--accent-1); color:#fff; }
        .btn-primary:hover:not(:disabled) { background:#8d3b24; transform: translateY(-2px); box-shadow: 0 0 40px var(--accent-glow); }
        .btn-primary .arrow, .btn-outline .arrow { transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1); }
        .btn-primary:hover .arrow, .btn-outline:hover .arrow { transform: translateX(5px); }
        .btn-outline { background: transparent; color: var(--text-primary); border:1px solid var(--border-strong); }
        .btn-outline:hover { border-color: var(--accent-3); background: var(--bg-card-hover); transform: translateY(-2px); }

        .resume-wrap { position:relative; display:inline-block; }
        .resume-menu {
          position:absolute; top: calc(100% + 8px); left:0; min-width: 280px;
          background: var(--bg-card); border:1px solid var(--border-strong);
          border-radius:6px; box-shadow: var(--shadow-hover);
          overflow:hidden; z-index:50;
        }
        .resume-menu button {
          display:flex; align-items:center; gap:10px; width:100%;
          padding:12px 16px; background:transparent; border:none;
          text-align:left; cursor:pointer; font-family:'Inter',sans-serif;
          font-size:0.88rem; color: var(--text-primary);
          border-bottom:1px solid var(--border-subtle);
          transition: background 0.2s, color 0.2s;
        }
        .resume-menu button:last-child { border-bottom:none; }
        .resume-menu button:hover { background: var(--bg-card-hover); color: var(--accent-1); }
        .resume-menu button svg { color: var(--accent-3); }
        .resume-menu .caption { font-size:0.7rem; color: var(--text-subtle); margin-top:2px; font-weight:400; }

        .profile-photo-wrap { position:relative; max-width:460px; margin:0 auto; }
        .profile-photo-ring {
          position:absolute; inset:-14px; border-radius:50%;
          border:1px dashed var(--border-strong);
          animation: orbitSpin 30s linear infinite;
        }
        .profile-photo-ring::after {
          content:''; position:absolute; top:0; left:50%;
          width:8px; height:8px; border-radius:50%; background: var(--accent-3);
          box-shadow: 0 0 18px var(--accent-3); transform: translateX(-50%);
        }
        .profile-photo {
          width:100%; aspect-ratio:1/1; border-radius:50%; object-fit:cover;
          border:2px solid var(--accent-2);
          box-shadow: var(--shadow-card), 0 0 60px var(--accent-glow);
          position:relative; z-index:1; filter: saturate(1.02) contrast(1.02);
        }
        .profile-photo-overlay {
          position:absolute; left:0; right:0; bottom:0; height:50%;
          border-radius: 0 0 50% 50% / 0 0 100% 100%;
          background: linear-gradient(to bottom, rgba(21,19,17,0) 0%, rgba(21,19,17,0.35) 60%, rgba(21,19,17,0.55) 100%);
          pointer-events:none; z-index:2;
        }
        .profile-badge {
          position:absolute; bottom:12px; left:50%; transform: translateX(-50%);
          background: var(--bg-surface); border:1px solid var(--accent-2);
          border-radius:999px; padding:8px 18px;
          font-family:'JetBrains Mono',monospace; font-size:0.72rem;
          letter-spacing:0.16em; text-transform:uppercase; color: var(--accent-3);
          z-index:3; box-shadow: var(--shadow-card); white-space:nowrap;
        }
        .hero-socials { display:flex; gap:10px; margin-top:26px; flex-wrap:wrap; }
        .hero-social {
          width:40px; height:40px; border-radius:50%;
          border:1px solid var(--border-subtle); background: var(--bg-card);
          display:inline-flex; align-items:center; justify-content:center;
          color: var(--text-secondary); text-decoration:none;
          transition: color 0.2s, border-color 0.2s, background 0.2s, transform 0.2s;
        }
        .hero-social:hover { color: var(--accent-3); border-color: var(--accent-3); background: var(--bg-card-hover); transform: translateY(-2px); }

        .stats-grid { display:grid; grid-template-columns:repeat(4, 1fr); gap:20px; margin-top:70px; }
        .stat-card {
          background: var(--bg-card); border:1px solid var(--border-subtle);
          border-top:2px solid var(--accent-1); border-radius:6px;
          padding:26px 22px; text-align:center;
          transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s;
        }
        .stat-card:hover { border-top-color: var(--accent-3); transform: translateY(-3px); box-shadow: var(--shadow-hover); }
        .stat-number {
          font-family:'Fraunces',serif; font-size:2.2rem; font-weight:600;
          color: var(--text-primary); letter-spacing:-0.03em; line-height:1;
        }
        .stat-number span { color: var(--accent-1); }
        .stat-label {
          font-size:0.78rem; color: var(--text-muted); text-transform:uppercase;
          letter-spacing:0.14em; font-weight:600; margin-top:8px;
        }

        .services-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:20px; }
        .service-card {
          background: var(--bg-card); border:1px solid var(--border-subtle);
          border-radius:8px; padding:34px 28px; position:relative; overflow:hidden;
          transition: border-color 0.3s, background 0.3s;
        }
        .service-card::before {
          content:''; position:absolute; top:0; left:0; right:0; height:2px;
          background: var(--gradient-primary); opacity:0; transition: opacity 0.3s;
        }
        .service-card:hover::before { opacity:1; }
        .service-card:hover { border-color: var(--border-strong); background: var(--bg-card-hover); }
        .service-icon {
          font-size:1.8rem; margin-bottom:22px; color: var(--accent-3);
          display:inline-flex; align-items:center; justify-content:center;
          width:48px; height:48px; background: var(--gradient-subtle); border-radius:6px;
        }
        .service-card h3 {
          font-family:'Fraunces',serif; font-size:1.25rem; font-weight:600;
          letter-spacing:-0.015em; margin-bottom:10px; color: var(--text-primary);
        }
        .service-card p { color: var(--text-muted); font-size:0.94rem; line-height:1.7; }

        .packages-horizontal { display:flex; justify-content:center; gap:20px; flex-wrap:wrap; max-width:1050px; margin:0 auto; }
        .package-card {
          background: var(--bg-card); border:1px solid var(--border-subtle);
          border-radius:8px; padding:40px 30px; flex:1 1 300px;
          max-width:340px; position:relative;
        }
        .package-card.featured { border-color: var(--accent-2); box-shadow: 0 0 0 1px var(--accent-2), var(--shadow-card); }
        .package-card h3 {
          font-family:'Fraunces',serif; font-size:1.4rem; font-weight:600;
          letter-spacing:-0.02em; color: var(--text-primary); margin-bottom:8px;
        }
        .stair-popular-badge {
          position:absolute; top:-12px; right:20px; background: var(--accent-1);
          color:white; font-weight:700; padding:4px 14px; border-radius:4px;
          font-size:0.7rem; text-transform:uppercase; letter-spacing:0.14em;
        }
        .package-list { list-style:none; margin:22px 0; }
        .package-list li {
          display:flex; align-items:flex-start; gap:10px;
          font-size:0.92rem; color: var(--text-secondary);
          padding:8px 0; border-bottom:1px solid var(--border-subtle);
        }
        .package-list li:last-child { border-bottom:none; }
        .package-list li svg { color: var(--accent-3); flex-shrink:0; margin-top:4px; }

        .timeline { position:relative; padding-left:34px; max-width:780px; margin:0 auto; }
        .timeline::before {
          content:''; position:absolute; left:10px; top:0; bottom:0; width:1px;
          background: linear-gradient(180deg, var(--accent-2), var(--accent-1), transparent);
        }
        .tl-item { position:relative; padding-bottom:36px; }
        .tl-item:last-child { padding-bottom:0; }
        .tl-dot {
          position:absolute; left:-29px; top:6px; width:14px; height:14px;
          border-radius:50%; background: var(--bg-deep);
          border:2px solid var(--accent-3); box-shadow: 0 0 16px var(--accent-glow);
        }
        .tl-dot::after { content:''; position:absolute; inset:3px; border-radius:50%; background: var(--accent-1); }
        .tl-years {
          font-family:'JetBrains Mono',monospace; font-size:0.72rem;
          letter-spacing:0.14em; text-transform:uppercase;
          color: var(--accent-3); margin-bottom:4px;
        }
        .tl-role {
          font-family:'Fraunces',serif; font-size:1.15rem; font-weight:600;
          color: var(--text-primary); letter-spacing:-0.01em;
        }
        .tl-org { font-size:0.9rem; color: var(--text-secondary); margin-top:2px; }
        .tl-ul { list-style:none; margin-top:12px; }
        .tl-ul li {
          font-size:0.9rem; color: var(--text-muted); line-height:1.7;
          padding-left:18px; position:relative; margin-bottom:4px;
        }
        .tl-ul li::before { content:'▸'; position:absolute; left:0; color: var(--accent-3); font-size:0.75rem; }

        .cert-list { display:grid; gap:10px; max-width:880px; margin:0 auto; }
        .cert-item {
          background: var(--bg-card); border:1px solid var(--border-subtle);
          border-left:2px solid var(--accent-2); border-radius:6px;
          padding:16px 20px; display:flex; gap:14px; align-items:flex-start;
          font-size:0.92rem; color: var(--text-secondary);
          transition: border-color 0.3s, background 0.3s;
        }
        .cert-item:hover { border-left-color: var(--accent-3); background: var(--bg-card-hover); }
        .cert-item svg { color: var(--accent-3); flex-shrink:0; margin-top:3px; }

        .contact-grid { display:grid; grid-template-columns:1fr 1.2fr; gap:60px; align-items:start; }
        .contact-info-card {
          background: var(--bg-card); border:1px solid var(--border-subtle);
          border-radius:8px; padding:26px; display:flex; gap:16px;
          align-items:flex-start; margin-bottom:14px;
          transition: border-color 0.3s, transform 0.3s;
        }
        .contact-info-card:hover { border-color: var(--accent-2); transform: translateX(4px); }
        .contact-icon {
          width:42px; height:42px; border-radius:8px; background: var(--gradient-subtle);
          display:flex; align-items:center; justify-content:center;
          color: var(--accent-3); flex-shrink:0; font-size:1rem;
        }
        .contact-email {
          color: var(--accent-3); font-weight:600; text-decoration:none;
          font-family:'JetBrains Mono',monospace;
          border-bottom:1px solid transparent; transition: border-color 0.2s; font-size:0.85rem;
        }
        .contact-email:hover { border-color: var(--accent-3); }
        .cosmic-input {
          background: var(--bg-card) !important; border:1px solid var(--border-subtle) !important;
          border-radius:6px !important; padding:14px 18px !important;
          color: var(--text-primary) !important; font-family:'Inter',sans-serif !important;
          font-size:0.95rem !important; outline:none !important; width:100%;
          transition: border-color 0.2s, box-shadow 0.2s !important;
        }
        .cosmic-input:focus { border-color: var(--accent-3) !important; box-shadow: 0 0 0 3px var(--accent-glow) !important; }
        .cosmic-input::placeholder { color: var(--text-subtle); }
        textarea.cosmic-input { resize:vertical; min-height:140px; font-family:inherit; }
        .form-label {
          display:block; font-size:0.75rem; font-weight:700;
          text-transform:uppercase; letter-spacing:0.16em;
          color: var(--text-muted); margin-bottom:8px;
        }

        .footer { background: var(--bg-surface); border-top:1px solid var(--border-subtle); padding:70px 0 30px; position:relative; }
        .footer-grid { display:grid; grid-template-columns:2fr 1fr 1fr 1fr; gap:40px; margin-bottom:50px; }
        .footer-brand p { color: var(--text-muted); font-size:0.9rem; margin-top:14px; max-width:320px; line-height:1.7; }
        .footer h5 { font-family:'Fraunces',serif; font-weight:600; font-size:1rem; letter-spacing:-0.01em; color: var(--text-primary); margin-bottom:18px; }
        .footer ul { list-style:none; }
        .footer ul li { margin-bottom:10px; }
        .footer ul li a { color: var(--text-muted); text-decoration:none; font-size:0.9rem; transition: color 0.2s; }
        .footer ul li a:hover { color: var(--accent-3); }
        .footer-bottom {
          border-top:1px solid var(--border-subtle); padding-top:24px;
          display:flex; justify-content:space-between; flex-wrap:wrap;
          gap:12px; font-size:0.85rem; color: var(--text-muted);
        }
        .footer-bottom a { color: var(--text-muted); text-decoration:none; transition: color 0.2s; }
        .footer-bottom a:hover { color: var(--accent-3); }

        .plate-caption {
          text-align:center; font-family:'JetBrains Mono',monospace;
          font-size:10px; font-weight:500; letter-spacing:0.24em;
          text-transform:uppercase; color: var(--text-muted); margin-top:22px;
        }

        @keyframes fadeInUp { from { opacity:0; transform:translateY(40px); } to { opacity:1; transform:translateY(0); } }
        @keyframes scaleIn { from { opacity:0; transform:scale(0.9); } to { opacity:1; transform:scale(1); } }
        @keyframes orbitSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0; } }
        @keyframes shimmer { 0% { transform:translateX(-100%) skewX(-25deg); } 100% { transform:translateX(300%) skewX(-25deg); } }
        @keyframes gradientShift { 0% { background-position:0% 50%; } 50% { background-position:100% 50%; } 100% { background-position:0% 50%; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .anim-fade-in-up { animation: fadeInUp 0.8s cubic-bezier(0.4,0,0.2,1) forwards; opacity:0; }
        .anim-scale-in { animation: scaleIn 0.6s cubic-bezier(0.34,1.56,0.64,1) forwards; opacity:0; }
        .delay-100 { animation-delay:0.1s; } .delay-200 { animation-delay:0.2s; }
        .delay-300 { animation-delay:0.3s; } .delay-400 { animation-delay:0.4s; }
        .delay-500 { animation-delay:0.5s; }

        @media (prefers-reduced-motion: reduce) {
          .anim-fade-in-up, .anim-scale-in { animation: none !important; opacity:1 !important; }
          .starfield, .profile-photo-ring { animation: none !important; }
        }

        @media (max-width: 968px) {
          .navbar { padding:16px 24px; }
          .navbar.scrolled { padding:10px 24px; }
          .container { padding:0 24px; }
          .hero-grid { grid-template-columns:1fr; text-align:center; gap:50px; }
          .hero-buttons { justify-content:center; }
          .hero-socials { justify-content:center; }
          .hero-subtitle { margin-left:auto; margin-right:auto; }
          .nav-links { display:none; }
          .mobile-menu-btn { display:block; }
          .nav-links.mobile-open {
            display:flex; flex-direction:column; position:fixed; inset:0;
            background: color-mix(in srgb, var(--bg-deep) 97%, transparent);
            justify-content:center; align-items:center; gap:20px;
          }
          .nav-links.mobile-open a { font-size:1.3rem; }
          .footer-grid { grid-template-columns:1fr 1fr; }
          .contact-grid { grid-template-columns:1fr !important; gap:40px; }
          .stats-grid { grid-template-columns:repeat(2, 1fr); }
        }
        @media (max-width: 600px) {
          .footer-grid { grid-template-columns:1fr; }
          .section { padding:80px 0; }
          .profile-photo-wrap { max-width:320px; }
          .theme-toggle { width:36px; height:36px; }
          .resume-menu { min-width:250px; }
        }
      `}</style>

      <div className="scroll-progress" style={{ width: `${progress}%` }} />
      <div className="starfield" aria-hidden />

      {/* NAVBAR */}
      <nav className={`navbar${scrolled ? " scrolled" : ""}`}>
        <a href="#home" className="navbar-logo" onClick={(e) => handleSmoothScroll(e, "#home")}>
          <div className="logo-symbol">WN</div>
          <span className="logo-text"><span>Winifred</span><span className="digital"> Nyirahabarugira</span></span>
        </a>
        <ul className={`nav-links${mobileOpen ? " mobile-open" : ""}`}>
          <li><Link to="/" onClick={handleLinkClick}><FaHome style={{ marginRight: 6 }} /> Home</Link></li>
          <li><a href="#about" onClick={(e) => handleSmoothScroll(e, "#about")}>About</a></li>
          <li><a href="#sicp" onClick={(e) => handleSmoothScroll(e, "#sicp")}>SICP</a></li>
          <li><a href="#work" onClick={(e) => handleSmoothScroll(e, "#work")}>Experience</a></li>
          <li><a href="#contact" className="nav-cta" onClick={(e) => handleSmoothScroll(e, "#contact")}>Let's talk</a></li>
        </ul>
        <div className="nav-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
            {theme === "dark" ? <FaSun /> : <FaMoon />}
          </button>
          <button className="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero-section" id="home">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content">
              <div className="anim-fade-in-up">
                <SectionMark n="WINIFRED" label="Founder · SICP · Community Leader" />
              </div>
              <h1 className="anim-fade-in-up delay-100">
                Nyirahabarugira<br />
                <span className="gradient-text">Winifred.</span>
              </h1>
              <p className="hero-subtitle anim-fade-in-up delay-200">
                {typedSubtitle}<span className="cursor-blink"></span>
              </p>
              <div className="hero-buttons anim-fade-in-up delay-300">
                <a href="#contact" className="btn btn-primary" onClick={(e) => handleSmoothScroll(e, "#contact")}>
                  <FaRocket /> Work with me <FaArrowRight className="arrow" />
                </a>

                <div className="resume-wrap">
                  <button
                    className="btn btn-outline"
                    onClick={() => setShowResumeMenu((v) => !v)}
                    disabled={!!buildingPdf}
                  >
                    <FaDownload />
                    {buildingPdf ? "Building PDF…" : "Download CV"}
                    <FaChevronDown className="arrow" style={{ transform: showResumeMenu ? "rotate(180deg)" : undefined }} />
                  </button>
                  {showResumeMenu && (
                    <div className="resume-menu">
                      <button onClick={() => handleDownloadResume("cv")}>
                        <FaFileAlt /><div><div>Full CV</div><div className="caption">Complete record — experience, education, trainings</div></div>
                      </button>
                      <button onClick={() => handleDownloadResume("leadership")}>
                        <FaHandsHelping /><div><div>NGO & Community Leadership</div><div className="caption">For NGOs, donors, programme roles</div></div>
                      </button>
                      <button onClick={() => handleDownloadResume("research")}>
                        <FaChartBar /><div><div>Research & Data Collection</div><div className="caption">Census, surveys, CsPro, data entry</div></div>
                      </button>
                      <button onClick={() => handleDownloadResume("admin")}>
                        <FaClipboardList /><div><div>Administration & Finance</div><div className="caption">Accounting, archiving, office systems</div></div>
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="hero-socials anim-fade-in-up delay-400">
                <a className="hero-social" href="https://www.sicpcharity.org" target="_blank" rel="noopener noreferrer" aria-label="SICP website"><FaGlobe /></a>
                <a className="hero-social" href="mailto:winifred@sicpcharity.org" aria-label="Email"><FaEnvelope /></a>
                <a className="hero-social" href="mailto:info@sicpcharity.org" aria-label="SICP info email"><FaHeart /></a>
              </div>
            </div>

            <div className="hero-visual anim-scale-in delay-400">
              <div className="profile-photo-wrap">
                <div className="profile-photo-ring"></div>
                <img src={CEO} alt="Nyirahabarugira Winifred" className="profile-photo" />
                <div className="profile-photo-overlay" aria-hidden />
                <div className="profile-badge">Founder · Mother of Three</div>
              </div>
              <p className="plate-caption">Fig. 01 · Nyirahabarugira Winifred</p>
            </div>
          </div>

          <div className="stats-grid anim-fade-in-up delay-500">
            <div className="stat-card"><div className="stat-number">15<span>+</span></div><div className="stat-label">Years in the Field</div></div>
            <div className="stat-card"><div className="stat-number">2020</div><div className="stat-label">SICP Founded</div></div>
            <div className="stat-card"><div className="stat-number">4</div><div className="stat-label">Languages Spoken</div></div>
            <div className="stat-card"><div className="stat-number">3</div><div className="stat-label">Children · One Son, Two Daughters</div></div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="section" id="about">
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}><SectionMark n="01" label="About" /></div>
            <h2 className="section-title anim-fade-in-up delay-100 mx-auto" style={{ maxWidth: 760 }}>
              A mother of three who turned <em>courage into an organisation.</em>
            </h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto" style={{ maxWidth: 680 }}>
              I am Winifred Nyirahabarugira — founder and Executive Director of the Solidarity Initiative for Children and Peoples (SICP). I am a mother of three (one son and two daughters), a veteran field researcher, and a community leader based in Kigali. For more than fifteen years I collected the data that shapes policy — for the National Institute of Statistics of Rwanda, the World Bank, and other institutions. Today I channel that same discipline into SICP: a local organisation that keeps children and families at the centre and treats every mother's request for help as a partnership.
            </p>
            <a href="#sicp" className="btn btn-outline anim-fade-in-up delay-300" onClick={(e) => handleSmoothScroll(e, "#sicp")}>
              <FaArrowRight className="arrow" /> The SICP story
            </a>
          </div>
        </div>
      </section>

      {/* SICP STORY */}
      <section className="section" id="sicp" style={{ background: "var(--bg-elevated)" }}>
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}><SectionMark n="02" label="SICP" /></div>
            <h2 className="section-title anim-fade-in-up delay-100 mx-auto" style={{ maxWidth: 760 }}>
              Solidarity Initiative for Children <em>and Peoples.</em>
            </h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto" style={{ maxWidth: 680 }}>
              SICP was born out of conversations with mothers in Gatsata and Gasabo who were raising children on courage alone. I watched fragmented charity create dependency and silence. So in 2020 I founded SICP with a simple rule: decision-making stays close to the community, and we measure honestly. We support vulnerable children, youth, and families — through food and school support, income-generating projects for women, and community-led development. I am not a distant founder. I am in the field.
            </p>
            <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap", marginTop: 10 }}>
              <a href="https://www.sicpcharity.org" target="_blank" rel="noopener noreferrer" className="btn btn-outline anim-fade-in-up delay-300">
                <FaGlobe /> Visit www.sicpcharity.org
              </a>
              <a href="mailto:info@sicpcharity.org" className="btn btn-primary anim-fade-in-up delay-400">
                <FaEnvelope /> info@sicpcharity.org
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="section" id="services">
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}><SectionMark n="03" label="What I Do" /></div>
            <h2 className="section-title anim-fade-in-up delay-100 mx-auto" style={{ maxWidth: 760 }}>Six ways I can <em>serve your mission.</em></h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto" style={{ maxWidth: 660 }}>
              From community entry to census coding — I bring the same rigour to every engagement.
            </p>
          </div>
          <div className="services-grid">
            {services.map((s, idx) => (
              <TiltCard key={idx} className={`service-card anim-fade-in-up delay-${(idx % 5 + 1) * 100}`}>
                <div className="service-icon">{s.icon}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* ENGAGEMENT PACKAGES */}
      <section className="section" id="packages" style={{ background: "var(--bg-elevated)" }}>
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}><SectionMark n="04" label="Engagement Models" /></div>
            <h2 className="section-title anim-fade-in-up delay-100">Choose your <em>engagement.</em></h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto">
              Flexible engagements designed for NGOs, donors, and grassroots organisations.
            </p>
          </div>
          <div className="packages-horizontal">
            {packages.map((pkg, idx) => (
              <TiltCard key={idx} className={`package-card anim-fade-in-up delay-${(idx + 1) * 100}${pkg.featured ? " featured" : ""}`}>
                {pkg.featured && <div className="stair-popular-badge">{pkg.tag}</div>}
                {!pkg.featured && (
                  <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--text-subtle)", marginBottom: 12 }}>{pkg.tag}</div>
                )}
                <h3>{pkg.title}</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.92rem", lineHeight: 1.7 }}>{pkg.desc}</p>
                <ul className="package-list">
                  {pkg.items.map((item, i) => (<li key={i}><FaCheckCircle /> {item}</li>))}
                </ul>
                <a href="#contact" onClick={(e) => handleSmoothScroll(e, "#contact")} className={`btn ${pkg.featured ? "btn-primary" : "btn-outline"}`} style={{ width: "100%", justifyContent: "center" }}>
                  <FaEnvelope /> Enquire <FaArrowRight className="arrow" />
                </a>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="section" id="work">
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}><SectionMark n="05" label="Experience" /></div>
            <h2 className="section-title anim-fade-in-up delay-100">A decade of <em>fieldwork and leadership.</em></h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto">From census coding at NISR to founding SICP.</p>
          </div>
          <div className="timeline">
            {experience.map((exp, idx) => (
              <div key={idx} className={`tl-item anim-fade-in-up delay-${(idx + 1) * 100}`}>
                <div className="tl-dot" />
                <div className="tl-years">{exp.years} · {exp.place}</div>
                <div className="tl-role">{exp.role}</div>
                <div className="tl-org">{exp.org}</div>
                <ul className="tl-ul">{exp.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EDUCATION */}
      <section className="section" id="education" style={{ background: "var(--bg-elevated)" }}>
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}><SectionMark n="06" label="Education" /></div>
            <h2 className="section-title anim-fade-in-up delay-100">Academic <em>foundations.</em></h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto">
              Formal training in commerce and accounting, rounded out by years of field practice.
            </p>
          </div>
          <div className="timeline">
            {education.map((edu, idx) => (
              <div key={idx} className={`tl-item anim-fade-in-up delay-${(idx + 1) * 100}`}>
                <div className="tl-dot" />
                <div className="tl-years">{edu.years}</div>
                <div className="tl-role">{edu.degree}</div>
                <div className="tl-org">{edu.school}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRAININGS */}
      <section className="section" id="trainings">
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}><SectionMark n="07" label="Trainings" /></div>
            <h2 className="section-title anim-fade-in-up delay-100">Certificates & <em>workshops.</em></h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto">
              Continuous learning — from leadership conferences to digital opportunity training.
            </p>
          </div>
          <div className="cert-list">
            {trainings.map((cert, idx) => (
              <div key={idx} className={`cert-item anim-fade-in-up delay-${(idx + 1) * 100}`}>
                <FaAward /><span>{cert}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="section" id="contact" style={{ background: "var(--bg-elevated)" }}>
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}><SectionMark n="08" label="Get In Touch" /></div>
            <h2 className="section-title anim-fade-in-up delay-100">Let's <em>talk.</em></h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto">
              Whether you are an NGO seeking community entry, a donor exploring partnership, or a grassroots organisation in need of mentorship — I would love to hear from you.
            </p>
          </div>
          <div className="contact-grid">
            <div className="anim-fade-in-up delay-100">
              <div className="contact-info-card">
                <div className="contact-icon"><FaEnvelope /></div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--text-muted)", marginBottom: 6 }}>Email</div>
                  <a href="mailto:winifred@sicpcharity.org" className="contact-email">winifred@sicpcharity.org</a>
                  <br />
                  <a href="mailto:info@sicpcharity.org" className="contact-email" style={{ marginTop: 4, display: "inline-block" }}>info@sicpcharity.org</a>
                </div>
              </div>
              <div className="contact-info-card">
                <div className="contact-icon"><FaPhone /></div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--text-muted)", marginBottom: 6 }}>Phone</div>
                  <div style={{ color: "var(--text-primary)", fontWeight: 600 }}>+(250) 785 007 514</div>
                </div>
              </div>
              <div className="contact-info-card">
                <div className="contact-icon"><FaMapMarkerAlt /></div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--text-muted)", marginBottom: 6 }}>Location</div>
                  <div style={{ color: "var(--text-primary)", fontWeight: 600 }}>Gatsata, Gasabo · Kigali, Rwanda</div>
                </div>
              </div>
              <div className="contact-info-card">
                <div className="contact-icon"><FaGlobe /></div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--text-muted)", marginBottom: 6 }}>Website</div>
                  <a href="https://www.sicpcharity.org" target="_blank" rel="noopener noreferrer" className="contact-email">www.sicpcharity.org</a>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="anim-fade-in-up delay-200">
              <div style={{ marginBottom: 18 }}>
                <label className="form-label" htmlFor="name">Your name</label>
                <input id="name" name="name" type="text" required className="cosmic-input" placeholder="Jane Doe" value={formData.name} onChange={handleChange} />
              </div>
              <div style={{ marginBottom: 18 }}>
                <label className="form-label" htmlFor="email">Email address</label>
                <input id="email" name="email" type="email" required className="cosmic-input" placeholder="you@organisation.org" value={formData.email} onChange={handleChange} />
              </div>
              <div style={{ marginBottom: 18 }}>
                <label className="form-label" htmlFor="subject">Subject</label>
                <input id="subject" name="subject" type="text" required className="cosmic-input" placeholder="Community consultation" value={formData.subject} onChange={handleChange} />
              </div>
              <div style={{ marginBottom: 22 }}>
                <label className="form-label" htmlFor="message">Message</label>
                <textarea id="message" name="message" required className="cosmic-input" placeholder="Tell me about your project, timeline, and what you're hoping to achieve…" value={formData.message} onChange={handleChange} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={isLoading} style={{ width: "100%", justifyContent: "center" }}>
                {isLoading ? (<><FaSpinner style={{ animation: "spin 1s linear infinite" }} /> Sending…</>) : (<><FaPaperPlane /> Send message</>)}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <a href="#home" className="navbar-logo" onClick={(e) => handleSmoothScroll(e, "#home")}>
                <div className="logo-symbol">WN</div>
                <span className="logo-text"><span>Winifred</span><span className="digital"> Nyirahabarugira</span></span>
              </a>
              <p>Founder of SICP. Community leader, mother of three, and a data specialist with fifteen years of fieldwork across Rwanda.</p>
            </div>
            <div>
              <h5>Explore</h5>
              <ul>
                <li><a href="#about" onClick={(e) => handleSmoothScroll(e, "#about")}>About</a></li>
                <li><a href="#sicp" onClick={(e) => handleSmoothScroll(e, "#sicp")}>SICP</a></li>
                <li><a href="#services" onClick={(e) => handleSmoothScroll(e, "#services")}>Services</a></li>
                <li><a href="#work" onClick={(e) => handleSmoothScroll(e, "#work")}>Experience</a></li>
              </ul>
            </div>
            <div>
              <h5>Organisation</h5>
              <ul>
                <li><a href="https://www.sicpcharity.org" target="_blank" rel="noopener noreferrer">SICP website</a></li>
                <li><a href="mailto:info@sicpcharity.org">info@sicpcharity.org</a></li>
                <li><a href="#trainings" onClick={(e) => handleSmoothScroll(e, "#trainings")}>Trainings</a></li>
                <li><a href="#education" onClick={(e) => handleSmoothScroll(e, "#education")}>Education</a></li>
              </ul>
            </div>
            <div>
              <h5>Connect</h5>
              <ul>
                <li><a href="mailto:winifred@sicpcharity.org">winifred@sicpcharity.org</a></li>
                <li><a href="mailto:info@sicpcharity.org">info@sicpcharity.org</a></li>
                <li><a href="https://www.sicpcharity.org" target="_blank" rel="noopener noreferrer">www.sicpcharity.org</a></li>
                <li><Link to="/contact">Contact page</Link></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Nyirahabarugira Winifred. All rights reserved.</span>
            <span><a href="#home" onClick={(e) => handleSmoothScroll(e, "#home")}>Back to top ↑</a></span>
          </div>
        </div>
      </footer>

      <ToastContainer position="bottom-right" autoClose={5000} theme={theme} />
    </div>
  );
}
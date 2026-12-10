import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FaGraduationCap, FaTruck, FaChartBar, FaCode, FaGlobe, FaLanguage,
  FaRocket, FaArrowRight, FaEnvelope, FaPhone, FaMapMarkerAlt,
  FaLinkedin, FaGithub, FaOrcid, FaResearchgate, FaQuoteLeft,
  FaCheckCircle, FaStar, FaHome, FaBookOpen, FaUsers, FaHandsHelping,
  FaMicroscope, FaSeedling, FaUniversity, FaAward, FaBriefcase,
  FaDatabase, FaFileAlt, FaExternalLinkAlt, FaChevronDown,
} from "react-icons/fa";

/* Use the same CEO photo as on the CV */
import CEO from "../assets/women/CEO.jpg";

/* ─────────────────────────────────────────────────────────────
   DESIGN TOKENS — warm editorial palette (matches SICPDigital)
   ───────────────────────────────────────────────────────────── */
const INK = "#0F0D0B";
const BONE = "#F8F5F0";
const CREAM = "#F1EBE0";
const PAPER = "#FDFCFA";
const CLAY = "#B04A2F";
const BRONZE = "#9B7B4A";
const GOLD = "#E8C79A";
const DARK_LINE = "rgba(248,245,240,0.14)";
const DARK_MUTED = "rgba(248,245,240,0.62)";
const DARK_SUBTLE = "rgba(248,245,240,0.42)";

const PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E\")";

/* ───────── Section mark primitive ───────── */
const SectionMark = ({ n, label }) => (
  <div style={{
    display: "inline-flex", alignItems: "center", gap: 14,
    fontSize: 10, fontWeight: 700, textTransform: "uppercase",
    letterSpacing: "0.28em", marginBottom: 22,
  }}>
    <span style={{ color: CLAY }}>{n}</span>
    <span style={{ width: 40, height: 1, background: "rgba(248,245,240,0.2)" }} />
    <span style={{ color: DARK_SUBTLE }}>{label}</span>
  </div>
);

/* ───────── 3D Tilt card wrapper — warm glow ───────── */
const TiltCard = ({ children, className, style }) => {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glow: false });
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;
    setTilt({ rotateX, rotateY, glow: true });
  };

  const handleMouseLeave = () => setTilt({ rotateX: 0, rotateY: 0, glow: false });

  return (
    <div
      ref={cardRef}
      className={className}
      style={{
        ...(style || {}),
        transform: `perspective(800px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: tilt.glow ? "none" : "transform 0.5s ease, box-shadow 0.5s ease",
        boxShadow: tilt.glow
          ? "0 0 60px rgba(176,74,47,0.35), 0 0 120px rgba(232,199,154,0.15)"
          : undefined,
        willChange: tilt.glow ? "transform, box-shadow" : "auto",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
};

/* ───────── Typewriter hook ───────── */
const useTypewriter = (text, speed = 40) => {
  const [display, setDisplay] = useState("");
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplay(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);
  return display;
};

/* ═════════════════════════════════════════════════════════════
   MAIN PAGE
   ═════════════════════════════════════════════════════════════ */
export default function Portfolio() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const observerRef = useRef(null);

  // Contact form state
  const [formData, setFormData] = useState({
    name: "", email: "", subject: "", message: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setScrollY(y);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const observerOptions = { threshold: 0.15, rootMargin: "0px 0px -40px 0px" };
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.style.animation = "none";
          void el.offsetHeight;
          el.style.animation = "";
        }
      });
    }, observerOptions);
    document.querySelectorAll('[class*="anim-"]').forEach((el) => observerRef.current.observe(el));
    return () => { if (observerRef.current) observerRef.current.disconnect(); };
  }, []);

  const handleLinkClick = () => setMobileOpen(false);
  const handleSmoothScroll = (e, targetId) => {
    e.preventDefault();
    const target = document.querySelector(targetId);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    handleLinkClick();
  };

  // Form handlers — posts to Formspree (free) OR your SICP API.
  // Replace the endpoint below with your own (https://formspree.io/f/xxxxxxx).
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch("https://formspree.io/f/your-form-id", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("Network error");
      toast.success("Thank you! I'll get back to you within 24 hours.");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      toast.error("Failed to send. Please email christophebisangwa@gmail.com directly.");
    } finally {
      setIsLoading(false);
    }
  };

  const progress = (() => {
    const docH = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    return docH > 0 ? (scrollY / docH) * 100 : 0;
  })();

  const heroSubtitle =
    "Interdisciplinary scholar and logistics professional. PhD in Development Studies (Sociology), Bachelor's in Logistics Management. I turn complex supply chains and data into measurable community impact across East Africa.";

  const typedSubtitle = useTypewriter(heroSubtitle, 22);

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
    {
      title: "Consultation",
      tag: "For organisations",
      items: ["1-hour strategy session", "Supply chain audit", "Written recommendations", "Follow-up email support"],
      desc: "A focused deep-dive into your logistics or research challenge.",
      featured: false,
    },
    {
      title: "Project Engagement",
      tag: "Most requested",
      items: ["End-to-end project design", "Mixed-methods research", "Data analysis (Stata/NVivo)", "Donor-ready reporting"],
      desc: "Hands-on delivery from baseline to final report.",
      featured: true,
    },
    {
      title: "Academic & Speaking",
      tag: "For institutions",
      items: ["Guest lectures", "Thesis supervision", "Conference keynotes", "Panel moderation"],
      desc: "Bring development-studies insight into your classroom or stage.",
      featured: false,
    },
  ];

  const publications = [
    {
      year: "2026",
      title: "Gendered Institutional Osmosis: How Informal Patriarchal Norms Permeate Formally Progressive Cooperatives in Rwanda",
      meta: "Wiley — Gender, Work & Organization",
      co: "Christophe Bisangwa, Yuxin Zhang, Chuanhong Zhang",
    },
    {
      year: "2026",
      title: "Harnessing Collective Agency: Rural Cooperatives as Catalysts for Gender-Inclusive Sustainable Livelihood in Rural Rwanda",
      meta: "Doctoral Dissertation — China Agricultural University",
      co: "",
    },
    {
      year: "2022",
      title: "Food value chains and poverty eradication: A case of Rwamagana and Ruhango districts in Rwanda",
      meta: "Master's Thesis — China Agricultural University",
      co: "",
    },
    {
      year: "2016",
      title: "Supply chain management and accomplishment of humanitarian organisations' objectives: A case of Rwanda Red Cross",
      meta: "Bachelor's Thesis — Mount Kenya University",
      co: "",
    },
  ];

  const experience = [
    {
      role: "Chief Executive Officer",
      org: "Solidarity Initiative for Children and Peoples (SICP)",
      place: "East Africa",
      years: "2020 — Present",
      bullets: [
        "Lead strategic vision and daily operations for an NGO, managing a cross-functional team of 15+ staff.",
        "Overhauled financial and reporting systems, cutting administrative overhead by 20%.",
        "Designed and launched a community nutrition program reaching 1,500+ households.",
        "Applied supply chain and logistics principles to ensure efficient resource allocation and delivery.",
      ],
    },
    {
      role: "Project Manager",
      org: "Ligne de la Vie en Afrique (LVA)",
      place: "Karongi, Rwanda",
      years: "2018 — 2020",
      bullets: [
        "Streamlined logistics for medical supply distribution across 5 field sites, reducing stock-out incidents by 40%.",
        "Managed annual project budgets and secured renewed funding from European partners through rigorous donor reporting.",
      ],
    },
    {
      role: "Logistics Officer (HIV Drug Resistance Survey)",
      org: "Rwanda Biomedical Center",
      place: "Rwanda",
      years: "2016 — 2018",
      bullets: [
        "Supervised nationwide data collection across health centers, training and coordinating 15 enumerators with 98% data completeness.",
        "Managed inventory and secure transport of laboratory samples, maintaining full cold-chain integrity.",
      ],
    },
  ];

  const education = [
    { degree: "PhD — Development Studies (Sociology)", school: "China Agricultural University, Beijing", years: "2022 — 2026 (July)" },
    { degree: "Master of Rural Development", school: "China Agricultural University, Beijing", years: "2020 — 2022" },
    { degree: "Bachelor of Logistics Management", school: "Mount Kenya University, Kenya", years: "2013 — 2016" },
  ];

  const certifications = [
    "UNDRR–UNOSSC–PAHO Joint Certificate — Leveraging South-South and Triangular Cooperation for Urban Health and Disaster Risk Reduction (2025)",
    "UNDRR GETI, UNOSSC & WHO Joint Training — Build Back Better: South-South Cooperation and Risk Reduction Planning for Resilient Cities (2021)",
    "WAFI Youth Forum — Food Security and Future Agriculture (2023)",
    "Invited External Academic Contributor (Judge Panelist) — SFLEP Cup Beijing Collegiate Youth Global Competence Contest (2025–2026)",
  ];

  return (
    <div className="page-wrapper">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,500;1,9..144,600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

        :root {
          --bg-deep: #0A0806;
          --bg-surface: #0F0D0B;
          --bg-card: #151210;
          --bg-card-hover: #1D1814;
          --text-primary: #F8F5F0;
          --text-secondary: rgba(248,245,240,0.68);
          --text-muted: rgba(248,245,240,0.45);
          --accent-1: #B04A2F;
          --accent-2: #9B7B4A;
          --accent-3: #E8C79A;
          --accent-glow: rgba(176,74,47,0.35);
          --accent-glow-2: rgba(232,199,154,0.22);
          --gradient-primary: linear-gradient(135deg, #B04A2F 0%, #9B7B4A 50%, #E8C79A 100%);
          --gradient-subtle: linear-gradient(135deg, rgba(176,74,47,0.14) 0%, rgba(155,123,74,0.10) 50%, rgba(232,199,154,0.06) 100%);
          --border-subtle: rgba(248,245,240,0.10);
          --border-glow: rgba(176,74,47,0.35);
          --radius-sm: 4px;
          --radius-md: 6px;
          --radius-lg: 8px;
          --radius-xl: 10px;
          --shadow-card: 0 4px 32px rgba(0,0,0,0.5);
          --transition-fast: 0.2s cubic-bezier(0.4,0,0.2,1);
          --transition-smooth: 0.4s cubic-bezier(0.4,0,0.2,1);
          --transition-bounce: 0.5s cubic-bezier(0.34,1.56,0.64,1);
          --font-display: 'Fraunces', ui-serif, Georgia, serif;
          --font-body: 'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif;
          --font-mono: 'JetBrains Mono', ui-monospace, monospace;
        }

        .page-wrapper {
          margin:0; padding:0; box-sizing:border-box;
          font-family: var(--font-body);
          color: var(--text-primary);
          line-height:1.6;
          overflow-x:hidden;
          min-height:100vh;
          position: relative;
          background:
            radial-gradient(ellipse at 20% 10%, rgba(176,74,47,0.10) 0%, transparent 60%),
            radial-gradient(ellipse at 80% 20%, rgba(155,123,74,0.08) 0%, transparent 60%),
            radial-gradient(ellipse at 50% 80%, rgba(232,199,154,0.05) 0%, transparent 55%),
            #0A0806;
        }
        .page-wrapper::before {
          content: ''; position: fixed; inset: 0; pointer-events: none;
          opacity: 0.05; mix-blend-mode: screen;
          background-image: ${PAPER_GRAIN}; z-index: 0;
        }
        .page-wrapper * { margin:0; padding:0; box-sizing:border-box; }

        ::-webkit-scrollbar { width:6px; }
        ::-webkit-scrollbar-track { background: var(--bg-deep); }
        ::-webkit-scrollbar-thumb { background: rgba(176,74,47,0.35); border-radius: 10px; }

        .starfield {
          position: fixed; inset: 0; pointer-events: none; z-index: 0;
          background:
            radial-gradient(1px 1px at 10% 20%, rgba(232,199,154,0.7), transparent),
            radial-gradient(1px 1px at 30% 70%, rgba(232,199,154,0.5), transparent),
            radial-gradient(1.5px 1.5px at 50% 30%, rgba(232,199,154,0.6), transparent),
            radial-gradient(1px 1px at 80% 10%, rgba(232,199,154,0.4), transparent),
            radial-gradient(1px 1px at 70% 90%, rgba(232,199,154,0.5), transparent),
            radial-gradient(1.5px 1.5px at 15% 55%, rgba(232,199,154,0.45), transparent),
            radial-gradient(1px 1px at 90% 50%, rgba(232,199,154,0.5), transparent),
            radial-gradient(1px 1px at 40% 80%, rgba(232,199,154,0.4), transparent);
          animation: starfieldFade 8s ease-in-out infinite alternate;
        }
        @keyframes starfieldFade { 0% { opacity: 0.5; } 100% { opacity: 0.85; } }

        .scroll-progress {
          position: fixed; top: 0; left: 0; height: 2px;
          background: var(--accent-1); z-index: 10000;
          transition: width 0.1s ease-out;
        }

        .back-to-top {
          position: fixed; bottom: 30px; right: 30px;
          width: 44px; height: 44px; border-radius: 50%;
          background: var(--bg-surface);
          border: 1px solid rgba(232,199,154,0.35);
          color: var(--accent-3);
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          box-shadow: 0 8px 32px rgba(0,0,0,0.6);
          transition: opacity 0.4s, transform 0.4s cubic-bezier(0.34,1.56,0.64,1), border-color 0.3s;
          z-index: 999; opacity: 0; transform: translateY(20px); pointer-events: none;
        }
        .back-to-top.visible { opacity: 1; transform: translateY(0); pointer-events: auto; }
        .back-to-top:hover { border-color: var(--accent-3); transform: translateY(-3px) scale(1.05); }

        @keyframes pulseGlow { 0%,100% { box-shadow:0 0 30px rgba(176,74,47,0.25); } 50% { box-shadow:0 0 55px rgba(176,74,47,0.5); } }
        @keyframes gradientShift { 0% { background-position:0% 50%; } 50% { background-position:100% 50%; } 100% { background-position:0% 50%; } }
        @keyframes shimmer { 0% { transform:translateX(-100%) skewX(-25deg); } 100% { transform:translateX(300%) skewX(-25deg); } }
        @keyframes fadeInUp { from { opacity:0; transform:translateY(40px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes scaleIn { from { opacity:0; transform:scale(0.9); } to { opacity:1; transform:scale(1); } }
        @keyframes slideInRight { from { opacity:0; transform:translateX(60px); } to { opacity:1; transform:translateX(0); } }
        @keyframes orbitSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0; } }

        .anim-fade-in-up { animation: fadeInUp 0.8s cubic-bezier(0.4,0,0.2,1) forwards; opacity:0; }
        .anim-fade-in { animation: fadeIn 0.7s ease forwards; opacity:0; }
        .anim-scale-in { animation: scaleIn 0.6s cubic-bezier(0.34,1.56,0.64,1) forwards; opacity:0; }
        .anim-slide-in-right { animation: slideInRight 0.7s cubic-bezier(0.4,0,0.2,1) forwards; opacity:0; }
        .delay-100 { animation-delay:0.1s; } .delay-200 { animation-delay:0.2s; }
        .delay-300 { animation-delay:0.3s; } .delay-400 { animation-delay:0.4s; }
        .delay-500 { animation-delay:0.5s; } .delay-600 { animation-delay:0.6s; }

        /* Navbar */
        .navbar {
          position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
          padding: 18px 40px;
          display: flex; align-items: center; justify-content: space-between;
          transition: var(--transition-smooth);
        }
        .navbar.scrolled {
          backdrop-filter: blur(28px);
          background: rgba(15,13,11,0.78);
          border-bottom: 1px solid var(--border-subtle);
          padding: 12px 40px;
        }
        .navbar-logo { display:flex; align-items:center; gap:12px; text-decoration:none; z-index:1001; }
        .navbar-logo .logo-symbol {
          width: 40px; height: 40px; border-radius: var(--radius-sm);
          background: var(--gradient-primary);
          display: flex; align-items: center; justify-content: center;
          font-family: var(--font-display); font-weight: 600;
          font-size: 1.1rem; color: #fff;
          position: relative; overflow: hidden;
        }
        .navbar-logo .logo-symbol::after {
          content:''; position:absolute; inset:0;
          background: linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.28) 50%, transparent 60%);
          animation: shimmer 3.5s infinite;
        }
        .navbar-logo .logo-text {
          font-family: var(--font-display);
          font-weight: 600; font-size: 1.2rem;
          letter-spacing: -0.02em; color: var(--text-primary);
        }
        .navbar-logo .logo-text .sicp { color: #fff; }
        .navbar-logo .logo-text .digital {
          background: var(--gradient-primary);
          -webkit-background-clip: text; background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .nav-links { display:flex; list-style:none; gap:6px; align-items:center; }
        .nav-links a {
          text-decoration: none; color: var(--text-secondary);
          font-weight: 500; font-size: 0.9rem;
          padding: 10px 16px; border-radius: var(--radius-sm);
          transition: var(--transition-fast);
        }
        .nav-links a:hover { color: #fff; background: rgba(248,245,240,0.05); }
        .nav-links .nav-cta {
          background: var(--accent-1); color: #fff !important;
          font-weight: 600; padding: 10px 20px;
        }
        .nav-links .nav-cta:hover { background: #8d3b24; transform: translateY(-2px); }
        .mobile-menu-btn {
          display: none; background: none; border: none; cursor: pointer; z-index: 1001;
        }
        .mobile-menu-btn span {
          display: block; width: 26px; height: 2px;
          background: var(--text-primary); margin: 6px 0;
          border-radius: 2px; transition: var(--transition-fast);
        }

        .container { max-width: 1200px; margin: 0 auto; padding: 0 32px; }
        .section { padding: 110px 0; position: relative; }
        .section-title {
          font-family: var(--font-display);
          font-size: clamp(2rem, 4vw, 3.1rem);
          font-weight: 600; letter-spacing: -0.03em;
          line-height: 1.1; margin-bottom: 20px; color: #fff;
        }
        .section-title em { font-style: italic; color: var(--accent-1); }
        .section-subtitle {
          font-size: 1.05rem; color: var(--text-secondary);
          max-width: 620px; margin-bottom: 60px; line-height: 1.75;
        }
        .text-center { text-align: center; }
        .mx-auto { margin-left: auto; margin-right: auto; }

        /* Hero */
        .hero-section {
          min-height: 100vh; display: flex; align-items: center;
          position: relative; overflow: hidden;
          padding: 140px 0 100px;
        }
        .hero-grid {
          display: grid; grid-template-columns: 1.15fr 1fr;
          gap: 70px; align-items: center;
          position: relative; z-index: 1;
        }
        .hero-content h1 {
          font-family: var(--font-display);
          font-size: clamp(2.4rem, 5vw, 4.1rem);
          font-weight: 600; line-height: 1.05;
          letter-spacing: -0.035em; margin-bottom: 22px; color: #fff;
        }
        .gradient-text {
          background: var(--gradient-primary);
          background-size: 200% 200%;
          -webkit-background-clip: text; background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gradientShift 8s ease infinite;
        }
        .hero-subtitle {
          font-size: 1.1rem; color: var(--text-secondary);
          margin-bottom: 34px; max-width: 560px;
          min-height: 5.5em; line-height: 1.75;
        }
        .cursor-blink {
          display: inline-block; width: 2px; height: 1.05em;
          background: var(--accent-3); margin-left: 2px; vertical-align: text-bottom;
          animation: blink 0.8s step-end infinite;
        }
        .hero-buttons { display: flex; gap: 14px; flex-wrap: wrap; }
        .btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 14px 26px; border-radius: var(--radius-sm);
          font-weight: 600; font-size: 0.95rem;
          text-decoration: none; cursor: pointer; border: none;
          transition: var(--transition-bounce);
          font-family: var(--font-body);
          position: relative; overflow: hidden;
          letter-spacing: -0.01em;
        }
        .btn-primary { background: var(--accent-1); color: #fff; }
        .btn-primary:hover {
          background: #8d3b24; transform: translateY(-2px);
          box-shadow: 0 0 40px rgba(176,74,47,0.35);
        }
        .btn-outline {
          background: transparent; color: var(--text-primary);
          border: 1px solid rgba(248,245,240,0.25);
        }
        .btn-outline:hover {
          border-color: rgba(232,199,154,0.55);
          background: rgba(232,199,154,0.06);
          transform: translateY(-2px);
        }

        /* Profile photo — circular, gold ring */
        .profile-photo-wrap { position: relative; max-width: 460px; margin: 0 auto; }
        .profile-photo-ring {
          position: absolute; inset: -14px;
          border-radius: 50%;
          border: 1px dashed rgba(232,199,154,0.45);
          animation: orbitSpin 30s linear infinite;
        }
        .profile-photo-ring::after {
          content: ''; position: absolute; top: 0; left: 50%;
          width: 8px; height: 8px; border-radius: 50%;
          background: var(--accent-3);
          box-shadow: 0 0 18px var(--accent-3);
          transform: translateX(-50%);
        }
        .profile-photo {
          width: 100%; aspect-ratio: 1/1;
          border-radius: 50%; object-fit: cover;
          border: 2px solid rgba(232,199,154,0.5);
          box-shadow: 0 30px 80px -20px rgba(0,0,0,0.9), 0 0 60px rgba(176,74,47,0.25);
          position: relative; z-index: 1;
          filter: saturate(1.02) contrast(1.02);
        }
        .profile-badge {
          position: absolute; bottom: 12px; left: 50%;
          transform: translateX(-50%);
          background: var(--bg-surface);
          border: 1px solid rgba(232,199,154,0.4);
          border-radius: 999px;
          padding: 8px 18px;
          font-family: var(--font-mono);
          font-size: 0.72rem; letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--accent-3);
          z-index: 2;
          box-shadow: 0 8px 30px rgba(0,0,0,0.6);
          white-space: nowrap;
        }
        .hero-socials { display: flex; gap: 10px; margin-top: 26px; flex-wrap: wrap; }
        .hero-social {
          width: 40px; height: 40px; border-radius: 50%;
          border: 1px solid var(--border-subtle);
          background: rgba(248,245,240,0.03);
          display: inline-flex; align-items: center; justify-content: center;
          color: var(--text-secondary);
          transition: var(--transition-fast);
          text-decoration: none;
        }
        .hero-social:hover {
          color: var(--accent-3); border-color: rgba(232,199,154,0.5);
          background: rgba(232,199,154,0.08);
          transform: translateY(-2px);
        }

        /* Stats strip */
        .stats-grid {
          display: grid; grid-template-columns: repeat(4, 1fr);
          gap: 20px; margin-top: 70px;
        }
        .stat-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 26px 22px;
          text-align: center;
        }
        .stat-number {
          font-family: var(--font-display);
          font-size: 2.2rem; font-weight: 600;
          color: #fff; letter-spacing: -0.03em;
          line-height: 1;
        }
        .stat-number span { color: var(--accent-1); }
        .stat-label {
          font-size: 0.8rem; color: var(--text-muted);
          text-transform: uppercase; letter-spacing: 0.14em;
          font-weight: 600; margin-top: 8px;
        }

        /* Services */
        .services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }
        .service-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 34px 28px;
          position: relative; overflow: hidden;
        }
        .service-card::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: var(--gradient-primary); opacity: 0; transition: opacity 0.3s;
        }
        .service-card:hover::before { opacity: 1; }
        .service-icon {
          font-size: 1.8rem; margin-bottom: 22px; color: var(--accent-3);
        }
        .service-card h3 {
          font-family: var(--font-display);
          font-size: 1.25rem; font-weight: 600;
          letter-spacing: -0.015em; margin-bottom: 10px; color: #fff;
        }
        .service-card p { color: var(--text-muted); font-size: 0.94rem; line-height: 1.7; }

        /* Packages */
        .packages-horizontal {
          display: flex; justify-content: center;
          gap: 20px; flex-wrap: wrap;
          max-width: 1050px; margin: 0 auto;
        }
        .package-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 40px 30px;
          flex: 1 1 300px;
          max-width: 340px;
          position: relative;
        }
        .package-card.featured { border-color: rgba(232,199,154,0.35); }
        .package-card h3 {
          font-family: var(--font-display);
          font-size: 1.4rem; font-weight: 600;
          letter-spacing: -0.02em; color: #fff; margin-bottom: 8px;
        }
        .stair-popular-badge {
          position: absolute; top: -12px; right: 20px;
          background: var(--accent-1); color: white; font-weight: 700;
          padding: 4px 14px; border-radius: var(--radius-sm);
          font-size: 0.7rem; text-transform: uppercase;
          letter-spacing: 0.14em;
        }

        /* Timeline */
        .timeline { position: relative; padding-left: 34px; max-width: 780px; margin: 0 auto; }
        .timeline::before {
          content: ''; position: absolute; left: 10px; top: 0; bottom: 0;
          width: 1px; background: linear-gradient(180deg, rgba(232,199,154,0.5), rgba(176,74,47,0.25), transparent);
        }
        .tl-item { position: relative; padding-bottom: 36px; }
        .tl-item:last-child { padding-bottom: 0; }
        .tl-dot {
          position: absolute; left: -29px; top: 6px;
          width: 14px; height: 14px; border-radius: 50%;
          background: var(--bg-deep);
          border: 2px solid var(--accent-3);
          box-shadow: 0 0 16px rgba(232,199,154,0.6);
        }
        .tl-dot::after {
          content: ''; position: absolute; inset: 3px;
          border-radius: 50%; background: var(--accent-1);
        }
        .tl-years {
          font-family: var(--font-mono);
          font-size: 0.72rem; letter-spacing: 0.14em;
          text-transform: uppercase; color: var(--accent-3);
          margin-bottom: 4px;
        }
        .tl-role {
          font-family: var(--font-display);
          font-size: 1.15rem; font-weight: 600;
          color: #fff; letter-spacing: -0.01em;
        }
        .tl-org { font-size: 0.9rem; color: var(--text-secondary); margin-top: 2px; }
        .tl-ul { list-style: none; margin-top: 12px; }
        .tl-ul li {
          font-size: 0.9rem; color: var(--text-muted);
          line-height: 1.7; padding-left: 18px; position: relative;
          margin-bottom: 4px;
        }
        .tl-ul li::before {
          content: '▸'; position: absolute; left: 0;
          color: var(--accent-3); font-size: 0.75rem;
        }

        /* Publications */
        .pub-list { display: grid; gap: 14px; max-width: 880px; margin: 0 auto; }
        .pub-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 24px 26px;
          display: flex; gap: 22px; align-items: flex-start;
          transition: var(--transition-smooth);
        }
        .pub-card:hover {
          border-color: rgba(232,199,154,0.35);
          background: var(--bg-card-hover);
        }
        .pub-year {
          font-family: var(--font-mono);
          font-size: 0.85rem; color: var(--accent-3);
          font-weight: 500; padding-top: 2px;
          min-width: 44px;
        }
        .pub-title {
          font-family: var(--font-display);
          font-size: 1.05rem; color: #fff;
          line-height: 1.45; margin-bottom: 6px;
        }
        .pub-meta { font-size: 0.85rem; color: var(--text-muted); }
        .pub-co { font-size: 0.82rem; color: var(--text-secondary); margin-top: 4px; font-style: italic; }

        /* Certs */
        .cert-list { display: grid; gap: 10px; max-width: 880px; margin: 0 auto; }
        .cert-item {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-md);
          padding: 16px 20px;
          display: flex; gap: 14px; align-items: flex-start;
          font-size: 0.92rem; color: var(--text-secondary);
        }
        .cert-item svg { color: var(--accent-3); flex-shrink: 0; margin-top: 3px; }

        /* Contact */
        .contact-card {
          background: var(--bg-surface);
          border-radius: var(--radius-md);
          padding: 16px 20px;
          border: 1px solid var(--border-subtle);
        }
        .contact-email {
          color: var(--accent-3); font-weight: 600;
          text-decoration: none; font-family: var(--font-mono);
          border-bottom: 1px solid transparent;
          transition: var(--transition-fast);
        }
        .contact-email:hover { border-color: var(--accent-3); }
        .cosmic-input {
          background: var(--bg-surface) !important;
          border: 1px solid var(--border-subtle) !important;
          border-radius: var(--radius-md) !important;
          padding: 14px 18px !important;
          color: #fff !important;
          font-family: var(--font-body) !important;
          font-size: 0.95rem !important;
          transition: border-color 0.2s !important;
          outline: none !important; width: 100%;
        }
        .cosmic-input:focus { border-color: rgba(232,199,154,0.5) !important; }
        .cosmic-input::placeholder { color: var(--text-muted); }

        /* Footer */
        .footer {
          background: var(--bg-surface);
          border-top: 1px solid var(--border-subtle);
          padding: 70px 0 30px; position: relative;
        }
        .footer-grid {
          display: grid; grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: 40px; margin-bottom: 50px;
        }
        .footer-brand p {
          color: var(--text-muted); font-size: 0.9rem;
          margin-top: 14px; max-width: 320px; line-height: 1.7;
        }
        .footer h5 {
          font-family: var(--font-display); font-weight: 600;
          font-size: 1rem; letter-spacing: -0.01em;
          color: #fff; margin-bottom: 18px;
        }
        .footer ul { list-style: none; }
        .footer ul li { margin-bottom: 10px; }
        .footer ul li a {
          color: var(--text-muted); text-decoration: none;
          font-size: 0.9rem; transition: var(--transition-fast);
        }
        .footer ul li a:hover { color: var(--accent-3); }
        .footer-bottom {
          border-top: 1px solid var(--border-subtle);
          padding-top: 24px; display: flex; justify-content: space-between;
          flex-wrap: wrap; gap: 12px; font-size: 0.85rem; color: var(--text-muted);
        }
        .footer-bottom a { color: var(--text-muted); text-decoration: none; transition: var(--transition-fast); }
        .footer-bottom a:hover { color: var(--accent-3); }

        .plate-caption {
          text-align: center; font-family: var(--font-mono);
          font-size: 10px; font-weight: 500;
          letter-spacing: 0.24em; text-transform: uppercase;
          color: var(--text-muted); margin-top: 22px;
        }

        @media (max-width: 968px) {
          .navbar { padding: 16px 24px; }
          .navbar.scrolled { padding: 10px 24px; }
          .container { padding: 0 24px; }
          .hero-grid { grid-template-columns: 1fr; text-align: center; gap: 50px; }
          .hero-buttons { justify-content: center; }
          .hero-socials { justify-content: center; }
          .hero-subtitle { margin-left: auto; margin-right: auto; }
          .nav-links { display: none; }
          .mobile-menu-btn { display: block; }
          .nav-links.mobile-open {
            display: flex; flex-direction: column;
            position: fixed; inset: 0;
            background: rgba(10,8,6,0.97);
            justify-content: center; align-items: center;
          }
          .footer-grid { grid-template-columns: 1fr 1fr; }
          .contact-grid { grid-template-columns: 1fr !important; }
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 600px) {
          .footer-grid { grid-template-columns: 1fr; }
          .section { padding: 80px 0; }
          .profile-photo-wrap { max-width: 320px; }
        }
      `}</style>

      {/* Scroll progress */}
      <div className="scroll-progress" style={{ width: `${progress}%` }} />

      {/* Starfield */}
      <div className="starfield" aria-hidden />

      {/* ═════════ NAVBAR ═════════ */}
      <nav className={`navbar${scrolled ? " scrolled" : ""}`}>
        <a href="#home" className="navbar-logo" onClick={(e) => handleSmoothScroll(e, "#home")}>
          <div className="logo-symbol">CB</div>
          <span className="logo-text">
            <span className="sicp">Dr. Christophe</span>
            <span className="digital"> Bisangwa</span>
          </span>
        </a>
        <ul className={`nav-links${mobileOpen ? " mobile-open" : ""}`}>
          <li><Link to="/" onClick={handleLinkClick}><FaHome style={{ marginRight: 6 }} /> Home</Link></li>
          <li><a href="#about" onClick={(e) => handleSmoothScroll(e, "#about")}>About</a></li>
          <li><a href="#services" onClick={(e) => handleSmoothScroll(e, "#services")}>Services</a></li>
          <li><a href="#work" onClick={(e) => handleSmoothScroll(e, "#work")}>Work</a></li>
          <li><a href="#research" onClick={(e) => handleSmoothScroll(e, "#research")}>Research</a></li>
          <li><a href="#contact" className="nav-cta" onClick={(e) => handleSmoothScroll(e, "#contact")}>Let's talk</a></li>
        </ul>
        <button className="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
          <span></span><span></span><span></span>
        </button>
      </nav>

      {/* ═════════ HERO ═════════ */}
      <section className="hero-section" id="home">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content">
              <div className="anim-fade-in-up">
                <SectionMark n="BISANGWA" label="Scholar · Logistics · Leadership" />
              </div>
              <h1 className="anim-fade-in-up delay-100">
                Dr. Christophe<br />
                <span className="gradient-text">Bisangwa.</span>
              </h1>
              <p className="hero-subtitle anim-fade-in-up delay-200">
                {typedSubtitle}
                <span className="cursor-blink"></span>
              </p>
              <div className="hero-buttons anim-fade-in-up delay-300">
                <a href="#contact" className="btn btn-primary" onClick={(e) => handleSmoothScroll(e, "#contact")}>
                  <FaRocket /> Work with me
                </a>
                <a href="#research" className="btn btn-outline" onClick={(e) => handleSmoothScroll(e, "#research")}>
                  <FaBookOpen /> Read my research
                </a>
              </div>
              <div className="hero-socials anim-fade-in-up delay-400">
                <a className="hero-social" href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FaLinkedin /></a>
                <a className="hero-social" href="https://github.com/" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><FaGithub /></a>
                <a className="hero-social" href="https://orcid.org/" target="_blank" rel="noopener noreferrer" aria-label="ORCID"><FaOrcid /></a>
                <a className="hero-social" href="https://www.researchgate.net/" target="_blank" rel="noopener noreferrer" aria-label="ResearchGate"><FaResearchgate /></a>
                <a className="hero-social" href="mailto:christophebisangwa@gmail.com" aria-label="Email"><FaEnvelope /></a>
              </div>
            </div>

            {/* Profile photo */}
            <div className="hero-visual anim-scale-in delay-400">
              <div className="profile-photo-wrap">
                <div className="profile-photo-ring"></div>
                <img src={CEO} alt="Dr. Christophe Bisangwa" className="profile-photo" />
                <div className="profile-badge">PhD · Logistics · CEO</div>
              </div>
              <p className="plate-caption">Fig. 01 · Dr. Christophe Bisangwa</p>
            </div>
          </div>

          {/* Stats strip */}
          <div className="stats-grid anim-fade-in-up delay-500">
            <div className="stat-card">
              <div className="stat-number">1,500<span>+</span></div>
              <div className="stat-label">Households Reached</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">40<span>%</span></div>
              <div className="stat-label">Stock-outs Reduced</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">20<span>%</span></div>
              <div className="stat-label">Overhead Cut</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">15<span>+</span></div>
              <div className="stat-label">Team Led</div>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════ ABOUT ═════════ */}
      <section className="section" id="about">
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}>
              <SectionMark n="01" label="About" />
            </div>
            <h2 className="section-title anim-fade-in-up delay-100 mx-auto" style={{ maxWidth: 760 }}>
              Where scholarship meets <em>supply chain.</em>
            </h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto" style={{ maxWidth: 680 }}>
              Interdisciplinary scholar and logistics professional with a PhD in Development Studies (Sociology) and a Bachelor's in Logistics Management. I manage complex, multi-site logistics operations, optimise supply chains, and use data-driven systems (Stata, NVivo, programming) to solve organisational and community challenges. Bilingual (English/French) with extensive cross-cultural management experience.
            </p>
            <a href="#services" className="btn btn-outline anim-fade-in-up delay-300" onClick={(e) => handleSmoothScroll(e, "#services")}>
              <FaArrowRight /> Explore services
            </a>
          </div>
        </div>
      </section>

      {/* ═════════ SERVICES ═════════ */}
      <section className="section" id="services" style={{ background: "rgba(20,17,13,0.5)" }}>
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}>
              <SectionMark n="02" label="What I Do" />
            </div>
            <h2 className="section-title anim-fade-in-up delay-100 mx-auto" style={{ maxWidth: 760 }}>
              Six ways I can <em>upgrade your mission.</em>
            </h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto" style={{ maxWidth: 660 }}>
              The same precision SICP Digital applies to web experiences, I apply to supply chains, research, and organisational strategy.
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

      {/* ═════════ PACKAGES ═════════ */}
      <section className="section" id="packages">
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}>
              <SectionMark n="03" label="Engagement Models" />
            </div>
            <h2 className="section-title anim-fade-in-up delay-100">Choose your <em>engagement.</em></h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto">
              Flexible engagements for organisations, institutions, and individuals.
            </p>
          </div>
          <div className="packages-horizontal">
            {packages.map((pkg, idx) => (
              <TiltCard key={idx} className={`package-card${pkg.featured ? " featured" : ""}`}>
                {pkg.featured && <div className="stair-popular-badge">Popular</div>}
                <h3>{pkg.title}</h3>
                <p style={{ color: "var(--text-muted)", marginBottom: 22, fontSize: "0.92rem" }}>{pkg.tag}</p>
                <ul style={{ listStyle: "none", marginBottom: 26 }}>
                  {pkg.items.map((item, i) => (
                    <li key={i} style={{
                      padding: "10px 0", display: "flex", alignItems: "center", gap: 12,
                      borderBottom: "1px solid var(--border-subtle)",
                      color: "var(--text-secondary)", fontSize: "0.92rem",
                    }}>
                      <FaCheckCircle style={{ color: "var(--accent-3)", fontSize: "0.8rem" }} />
                      {item}
                    </li>
                  ))}
                </ul>
                <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", marginBottom: 22, lineHeight: 1.7 }}>{pkg.desc}</p>
                <a href="#contact" className={`btn ${pkg.featured ? "btn-primary" : "btn-outline"}`} onClick={(e) => handleSmoothScroll(e, "#contact")}>
                  Get started
                </a>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════ WORK / EXPERIENCE ═════════ */}
      <section className="section" id="work" style={{ background: "rgba(20,17,13,0.5)" }}>
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}>
              <SectionMark n="04" label="Experience" />
            </div>
            <h2 className="section-title anim-fade-in-up delay-100">A record of <em>measurable impact.</em></h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto">
              Leadership across NGO operations, medical logistics, and nationwide data collection.
            </p>
          </div>
          <div className="timeline">
            {experience.map((job, idx) => (
              <div key={idx} className={`tl-item anim-fade-in-up delay-${(idx + 1) * 100}`}>
                <div className="tl-dot"></div>
                <div className="tl-years">{job.years}</div>
                <div className="tl-role">{job.role}</div>
                <div className="tl-org">{job.org} · {job.place}</div>
                <ul className="tl-ul">
                  {job.bullets.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════ EDUCATION ═════════ */}
      <section className="section" id="education">
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}>
              <SectionMark n="05" label="Education" />
            </div>
            <h2 className="section-title anim-fade-in-up delay-100"><em>Academic</em> foundation.</h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto">
              From logistics management in Nairobi to a PhD in Beijing.
            </p>
          </div>
          <div className="timeline">
            {education.map((edu, idx) => (
              <div key={idx} className={`tl-item anim-fade-in-up delay-${(idx + 1) * 100}`}>
                <div className="tl-dot"></div>
                <div className="tl-years">{edu.years}</div>
                <div className="tl-role">{edu.degree}</div>
                <div className="tl-org">{edu.school}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════ RESEARCH ═════════ */}
      <section className="section" id="research" style={{ background: "rgba(20,17,13,0.5)" }}>
        <div className="container">
          <div className="text-center">
            <div className="anim-fade-in-up" style={{ display: "inline-block" }}>
              <SectionMark n="06" label="Research & Publications" />
            </div>
            <h2 className="section-title anim-fade-in-up delay-100">Published <em>insights.</em></h2>
            <p className="section-subtitle anim-fade-in-up delay-200 mx-auto">
              Peer-reviewed work on gender, cooperatives, food value chains, and humanitarian logistics.
            </p>
          </div>
          <div className="pub-list">
            {publications.map((pub, idx) => (
              <div key={idx} className={`pub-card anim-fade-in-up delay-${(idx + 1) * 100}`}>
                <div className="pub-year">{pub.year}</div>
                <div>
                  <div className="pub-title">{pub.title}</div>
                  <div className="pub-meta">{pub.meta}</div>
                  {pub.co && <div className="pub-co">{pub.co}</div>}
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 70 }}>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "#fff", textAlign: "center", marginBottom: 28 }}>
              Certifications & <em style={{ color: "var(--accent-1)" }}>trainings</em>
            </h3>
            <div className="cert-list">
              {certifications.map((c, i) => (
                <div key={i} className={`cert-item anim-fade-in-up delay-${(i % 4 + 1) * 100}`}>
                  <FaAward />
                  <span>{c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═════════ TESTIMONIAL / QUOTE ═════════ */}
      <section className="section" id="quote">
        <div className="container text-center">
          <div className="anim-fade-in-up" style={{ display: "inline-block" }}>
            <SectionMark n="07" label="Philosophy" />
          </div>
          <FaQuoteLeft style={{ fontSize: "2rem", color: "var(--accent-1)", marginBottom: 20 }} />
          <h2 className="section-title anim-fade-in-up delay-100 mx-auto" style={{ maxWidth: 800, fontStyle: "italic", fontWeight: 500 }}>
            "Interdisciplinary scholar and logistics professional — turning complex supply chains and data into measurable community impact."
          </h2>
          <p className="section-subtitle anim-fade-in-up delay-200 mx-auto" style={{ marginTop: 20 }}>
            — Dr. Christophe Bisangwa
          </p>
        </div>
      </section>

      {/* ═════════ CONTACT ═════════ */}
      <section className="section" id="contact">
        <div className="container">
          <div className="contact-grid" style={{
            display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60,
            background: "var(--bg-card)", border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-lg)", padding: 60,
          }}>
            <div className="contact-info anim-fade-in-up">
              <SectionMark n="08" label="Contact" />
              <h2 style={{
                fontFamily: "var(--font-display)", fontSize: "2.2rem",
                fontWeight: 600, letterSpacing: "-0.03em",
                lineHeight: 1.1, color: "#fff", marginBottom: 16,
              }}>
                Let's build<br /><em style={{ color: "var(--accent-1)" }}>something lasting.</em>
              </h2>
              <p style={{ color: "var(--text-secondary)", marginBottom: 28, lineHeight: 1.75 }}>
                Reach out and I'll respond within 24 hours.
              </p>
              <a href="mailto:christophebisangwa@gmail.com" className="contact-email">christophebisangwa@gmail.com</a>
              <div style={{ marginTop: 32, display: "flex", gap: 14, flexWrap: "wrap" }}>
                <div className="contact-card">
                  <span style={{ display: "block", fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.18em", fontWeight: 700, marginBottom: 4 }}>Based in</span>
                  <strong style={{ color: "#fff" }}>Haikou, China · East Africa</strong>
                </div>
                <div className="contact-card">
                  <span style={{ display: "block", fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.18em", fontWeight: 700, marginBottom: 4 }}>Response time</span>
                  <strong style={{ color: "#fff" }}>Under 24 hours</strong>
                </div>
              </div>

              <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 10, fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                <span><FaPhone style={{ color: "var(--accent-3)", marginRight: 10 }} /> +86 137 1762 2593</span>
                <span><FaMapMarkerAlt style={{ color: "var(--accent-3)", marginRight: 10 }} /> 52 Yangshe Avenue, Haikou</span>
                <span><FaGlobe style={{ color: "var(--accent-3)", marginRight: 10 }} /> www.sicpcharity.org</span>
              </div>
            </div>

            <form className="contact-form anim-fade-in-up delay-200" onSubmit={handleSubmit}
              style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <input type="text" name="name" placeholder="Your name *" required
                value={formData.name} onChange={handleChange} disabled={isLoading}
                className="cosmic-input" />
              <input type="email" name="email" placeholder="Email *" required
                value={formData.email} onChange={handleChange} disabled={isLoading}
                className="cosmic-input" />
              <input type="text" name="subject" placeholder="Subject *" required
                value={formData.subject} onChange={handleChange} disabled={isLoading}
                className="cosmic-input" />
              <textarea name="message" placeholder="Your message… *" required
                value={formData.message} onChange={handleChange} disabled={isLoading}
                className="cosmic-input" style={{ minHeight: 150, resize: "vertical" }}></textarea>
              <button type="submit" className="btn btn-primary" disabled={isLoading}>
                {isLoading ? "Sending..." : "Send message ✦"}
              </button>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", textAlign: "center", marginTop: 4 }}>
                Or email directly: <a href="mailto:christophebisangwa@gmail.com" style={{ color: "var(--accent-3)" }}>christophebisangwa@gmail.com</a>
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* ═════════ FOOTER ═════════ */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <a href="#home" className="navbar-logo" onClick={(e) => handleSmoothScroll(e, "#home")} style={{ marginBottom: 8 }}>
                <div className="logo-symbol">CB</div>
                <span className="logo-text">
                  <span className="sicp">Christophe</span>
                  <span className="digital">Bisangwa</span>
                </span>
              </a>
              <p>
                Scholar, logistics specialist, and CEO. <em style={{ color: "var(--accent-3)" }}>Turning complex systems into community impact.</em>
              </p>
            </div>
            <div>
              <h5>Explore</h5>
              <ul>
                <li><a href="#home" onClick={(e) => handleSmoothScroll(e, "#home")}>Home</a></li>
                <li><a href="#about" onClick={(e) => handleSmoothScroll(e, "#about")}>About</a></li>
                <li><a href="#services" onClick={(e) => handleSmoothScroll(e, "#services")}>Services</a></li>
                <li><a href="#work" onClick={(e) => handleSmoothScroll(e, "#work")}>Experience</a></li>
              </ul>
            </div>
            <div>
              <h5>Research</h5>
              <ul>
                <li><a href="#research" onClick={(e) => handleSmoothScroll(e, "#research")}>Publications</a></li>
                <li><a href="#education" onClick={(e) => handleSmoothScroll(e, "#education")}>Education</a></li>
                <li><a href="#research" onClick={(e) => handleSmoothScroll(e, "#research")}>Certifications</a></li>
                <li><a href="#quote" onClick={(e) => handleSmoothScroll(e, "#quote")}>Philosophy</a></li>
              </ul>
            </div>
            <div>
              <h5>Connect</h5>
              <ul>
                <li><a href="mailto:christophebisangwa@gmail.com">Email</a></li>
                <li><a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
                <li><a href="https://github.com/" target="_blank" rel="noopener noreferrer">GitHub</a></li>
                <li><a href="https://www.sicpcharity.org" target="_blank" rel="noopener noreferrer">SICP Charity</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 <strong style={{ color: "#fff" }}>Dr. Christophe Bisangwa</strong>. All rights reserved.</span>
            <span>
              Built by <a href="#home">SICP Digital</a> · <a href="mailto:christophebisangwa@gmail.com">Contact</a>
            </span>
          </div>
        </div>
      </footer>

      {/* Back to top */}
      <div className={`back-to-top${scrollY > 600 ? " visible" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top">
        <FaRocket />
      </div>

      <ToastContainer position="bottom-right" autoClose={3000} />
    </div>
  );
}
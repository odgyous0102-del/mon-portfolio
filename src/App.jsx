import { useState, useEffect, useRef, useCallback } from "react";

// ===== DATA =====
const THEMES = [
  { primary: "#00f3ff", secondary: "#9d4edd", accent: "#ff00ea" },
  { primary: "#00ff87", secondary: "#60efff", accent: "#0061ff" },
  { primary: "#ff00ea", secondary: "#ff7300", accent: "#fadb5f" },
  { primary: "#ff0055", secondary: "#0066ff", accent: "#00ffcc" },
];

const STATS = [
  { icon: "💻", value: "15+", label: "Projets Complétés" },
  { icon: "🎓", value: "8+", label: "Langages Maîtrisés" },
  { icon: "🛠️", value: "10+", label: "Technologies Utilisées" },
  { icon: "⭐", value: "100%", label: "Satisfaction" },
];

const SKILLS = [
  { icon: "💻", title: "Langages", badges: ["PHP", "Python", "JavaScript", "C#", "HTML/CSS"] },
  { icon: "📦", title: "Frameworks", badges: ["Laravel", "Next.js", "Spring Boot","React"] },
  { icon: "🗄️", title: "Bases de données", badges: ["MySQL", "SQL"] },
  { icon: "🔧", title: "Outils", badges: ["Git / GitHub", "Visual Studio Code", "Visual Studio"] },
  { icon: "📐", title: "Méthodes", badges: ["MVC", "POO"] },
];

const PROJECTS = [
  {
    icon: "🛒",
    title: "E-Commerce Platform",
    desc: "Plateforme de commerce électronique complète avec panier, paiement et gestion d'utilisateurs.",
    tech: ["PHP Natif", "MySQL"],
  },
  {
    icon: "🚗",
    title: "Vehicle Tracking System",
    desc: "Application de vente de véhicules.",
    tech: ["PHP Natif", "MySQL"],
  },
  {
    icon: "🎓",
    title: "Student Management Application",
    desc: "Application de gestion des étudiants.",
    tech: ["Java", "MySQL"],
  },
  {
    icon: "💼",
    title: "Recruitment Platform",
    desc: "Plateforme de recrutement avec éditeur riche, commentaires et système de catégories.",
    tech: ["PHP", "MySQL", "JavaScript"],
  },
  {
    icon: "👥",
    title: "Social Network",
    desc: "Réseau social avec profils, messages privés, notifications et fil d'actualité.",
    tech: ["Laravel", "MySQL", "Bootstrap"],
  },
  {
    icon: "👔",
    title: "RecrutePro",
    desc: "Plateforme de recrutement complète et moderne.",
    tech: ["Laravel", "MySQL", "Bootstrap"],
  },
];

const EMOJIS = ["🚀", "🎮", "💻", "🔧", "🎨", "🎯", "⚡", "🌟", "💡", "🎪", "🎭", "🎸", "🏆", "🎲", "🎰", "🎤"];

// ===== MEMORY GAME HOOK =====
function useMemoryGame(cardCount = 8) {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [message, setMessage] = useState("");
  const [won, setWon] = useState(false);
  const [totalCards, setTotalCards] = useState(cardCount);
  const timerRef = useRef(null);
  const startRef = useRef(null);

  const shuffle = useCallback((count) => {
    const pairs = EMOJIS.slice(0, count / 2);
    const all = [...pairs, ...pairs];
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    return all.map((emoji, idx) => ({ id: idx, emoji, flipped: false, matched: false }));
  }, []);

  const startTimer = useCallback(() => {
    clearInterval(timerRef.current);
    startRef.current = Date.now();
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);
  }, []);

  const reset = useCallback((count) => {
    const c = count ?? cardCount;
    setTotalCards(c);
    setCards(shuffle(c));
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setElapsed(0);
    setIsLocked(false);
    setMessage("");
    setWon(false);
    startTimer();
  }, [shuffle, startTimer, cardCount]);

  useEffect(() => {
    const t = setTimeout(() => reset(cardCount), 0);
    return () => { clearTimeout(t); clearInterval(timerRef.current); };
  }, [reset, cardCount]);

  const flipCard = useCallback((id) => {
    if (isLocked || flipped.length >= 2) return;
    if (flipped.includes(id) || matched.includes(id)) return;

    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setIsLocked(true);
      const [a, b] = newFlipped;
      const cardA = cards.find(c => c.id === a);
      const cardB = cards.find(c => c.id === b);
      const newMoves = moves + 1;
      setMoves(newMoves);

      if (cardA.emoji === cardB.emoji) {
        const newMatched = [...matched, a, b];
        setMatched(newMatched);
        setMessage("✨ Paire trouvée !");
        setFlipped([]);
        setIsLocked(false);
        if (newMatched.length === totalCards) {
          clearInterval(timerRef.current);
          setWon(true);
          setMessage(`🎉 Bravo ! ${newMoves} mouvements en ${elapsed}s !`);
        }
      } else {
        setMessage("❌ Pas de correspondance !");
        setTimeout(() => {
          setFlipped([]);
          setIsLocked(false);
          setMessage("");
        }, 1000);
      }
    }
  }, [isLocked, flipped, matched, cards, moves, totalCards, elapsed]);

  return { cards, flipped, matched, moves, elapsed, message, won, totalCards, flipCard, reset };
}

// ===== COMPONENTS =====

function Navbar({ activeSection, lightMode, setLightMode, theme }) {
  const navItems = [
    { href: "experiences", label: "Expériences" },
    { href: "accueil", label: "Accueil" },
    { href: "a-propos", label: "À Propos" },
    { href: "competences", label: "Compétences" },
    { href: "projets", label: "Projets" },
    { href: "contact", label: "Contact" },
  ];

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };
  const fg = lightMode ? "#1e293b" : "#e2e8f0";
  return (
    <nav style={{
      background: lightMode ? "rgba(248,250,252,0.95)" : "rgba(4,5,8,0.85)",
      backdropFilter: "blur(20px)",
      borderBottom: lightMode ? "1px solid rgba(0,0,0,0.08)" : "1px solid rgba(255,255,255,0.08)",
      padding: "1.2rem 0",
      position: "sticky",
      top: 0,
      zIndex: 1000,
    }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{
          fontSize: "1.5rem", fontWeight: 800, display: "flex", alignItems: "center", gap: 10,
          background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>
          ⌨️ OY Portfolio
        </div>
        <ul style={{ display: "flex", listStyle: "none", gap: "1.5rem", flexWrap: "wrap", alignItems: "center", margin: 0, padding: 0 }}>
          {navItems.map(({ href, label }) => (
            <li key={href}>
              <button onClick={() => scrollTo(href)} style={{
                background: "none", border: "none", cursor: "pointer",
                color: activeSection === href ? theme.primary : fg,
                fontWeight: 500, fontSize: "1rem", fontFamily: "inherit",
                textShadow: activeSection === href ? `0 0 10px ${theme.primary}80` : "none",
                transition: "all 0.3s",
              }}>{label}</button>
            </li>
          ))}
          <li>
            <button onClick={() => setLightMode(v => !v)} title="Mode Sombre / Clair" style={{
              background: "none", border: "none", cursor: "pointer", fontSize: "1.2rem",
              color: fg, transition: "all 0.3s",
            }}>{lightMode ? "🌙" : "☀️"}</button>
          </li>
        </ul>
      </div>
    </nav>
  );
}

function Hero({ theme, lightMode }) {
  const [imageError, setImageError] = useState(false);
  const fg = lightMode ? "#1e293b" : "#fff";
  const muted = lightMode ? "#475569" : "#94a3b8";
  return (
    <section id="accueil" style={{ padding: "120px 20px", minHeight: "calc(100vh - 80px)", display: "flex", alignItems: "center" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", width: "100%" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
          <div>
            <h1 style={{ fontSize: "3.5rem", marginBottom: "1.5rem", lineHeight: 1.1, color: fg }}>
              Salut, je suis{" "}
              <span style={{
                background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary}, ${theme.accent})`,
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                backgroundSize: "200% auto",
                animation: "gradientFlow 5s ease infinite",
              }}>OUEDRAOGO YOUSSOUF</span>
            </h1>
            <p style={{ fontSize: "1.6rem", fontWeight: 300, color: muted, marginBottom: "1.5rem" }}>
              Étudiant en Informatique | Spécialisé en Programmation
            </p>
            <p style={{ fontSize: "1.1rem", color: muted, marginBottom: "3rem", lineHeight: 1.8, maxWidth: 500 }}>
              Passionné par le développement logiciel et les nouvelles technologies. Je crée des solutions innovantes et performantes.
            </p>
            <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
              <button onClick={() => document.getElementById("projets")?.scrollIntoView({ behavior: "smooth" })}
                style={{
                  padding: "14px 35px", borderRadius: 30, border: "none", cursor: "pointer",
                  background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
                  color: "#000", fontWeight: 600, fontSize: "1rem", fontFamily: "inherit",
                  boxShadow: `0 0 20px ${theme.primary}66`, transition: "all 0.3s",
                }}>Voir mes projets</button>
              <button onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
                style={{
                  padding: "14px 35px", borderRadius: 30, border: "1px solid rgba(255,255,255,0.1)",
                  cursor: "pointer", background: "rgba(255,255,255,0.03)", color: "#e2e8f0",
                  fontWeight: 600, fontSize: "1rem", fontFamily: "inherit", transition: "all 0.3s",
                }}>Me contacter</button>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <div style={{ position: "relative", width: 300, height: 300 }}>
              <div style={{
                position: "absolute", inset: "-5%", borderRadius: "50%",
                background: `conic-gradient(from 0deg, transparent, ${theme.primary}, transparent 30%)`,
                animation: "rotate 4s linear infinite", filter: "blur(10px)",
              }} />
              <div style={{
                position: "absolute", inset: "-5%", borderRadius: "50%",
                background: `conic-gradient(from 180deg, transparent, ${theme.secondary}, transparent 30%)`,
                animation: "rotate 6s linear infinite reverse", filter: "blur(10px)",
              }} />
              <div style={{
                position: "relative", width: "100%", height: "100%", borderRadius: "50%",
                overflow: "hidden", border: "2px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center",
                justifyContent: "center", zIndex: 2,
              }}>
                {!imageError ? (
                  <img
                    src="/youssouf.jpeg"
                    alt="Youssouf"
                    onError={() => setImageError(true)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: "50%",
                    }}
                  />
                ) : (
                  <span style={{ fontSize: "6rem" }}>👤</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stats({ theme, lightMode }) {
  const [counted, setCounted] = useState(false);
  const [values, setValues] = useState(STATS.map(() => 0));
  const ref = useRef();
  const muted = lightMode ? "#475569" : "#94a3b8";

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !counted) {
        setCounted(true);
        STATS.forEach((s, i) => {
          const target = parseInt(s.value);
          if (!target) return;
          let cur = 0;
          const step = target / 30;
          const id = setInterval(() => {
            cur += step;
            if (cur >= target) { clearInterval(id); setValues(v => { const n = [...v]; n[i] = target; return n; }); }
            else setValues(v => { const n = [...v]; n[i] = Math.ceil(cur); return n; });
          }, 30);
        });
      }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [counted]);

  return (
    <section ref={ref} style={{ padding: "40px 20px 80px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "2rem" }}>
        {STATS.map((s, i) => (
          <div key={i} style={{
            background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,255,255,0.08)", padding: "2.5rem 2rem",
            borderRadius: 24, textAlign: "center", transition: "all 0.4s",
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-10px)"; e.currentTarget.style.borderColor = `${theme.primary}4d`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
          >
            <div style={{ fontSize: "2.8rem", marginBottom: "1.5rem" }}>{s.icon}</div>
            <h3 style={{
              fontSize: "3rem", marginBottom: "0.5rem",
              background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              {parseInt(s.value) ? (counted ? values[i] + "+" : "0+") : s.value}
            </h3>
            <p style={{ color: muted, fontSize: "1rem", fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function MemoryGameSection({ theme, lightMode }) {
  const fg = lightMode ? "#1e293b" : "#fff";
  const muted = lightMode ? "#475569" : "#94a3b8";
  const { cards, flipped, matched, moves, elapsed, message, totalCards, flipCard, reset } = useMemoryGame(8);

  return (
    <section style={{ padding: "100px 20px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", fontSize: "2.5rem", marginBottom: "1rem", color: fg }}>🎮 Jeu Interactif — Trouvez les Paires</h2>
        <p style={{ textAlign: "center", color: muted, fontSize: "1.2rem", marginBottom: "3rem" }}>
          Testez votre mémoire ! Cliquez sur les cartes pour trouver les paires.
        </p>
        <div style={{ background: "rgba(255,255,255,0.03)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.08)", padding: "3rem", borderRadius: 24 }}>
          <div style={{ display: "flex", justifyContent: "center", gap: "2rem", marginBottom: "2rem", flexWrap: "wrap" }}>
            {[{ label: "Mouvements", value: moves }, { label: "Paires trouvées", value: matched.length / 2 }, { label: "Temps", value: elapsed + "s" }].map(({ label, value }) => (
              <div key={label} style={{ background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.08)", padding: "1rem 2rem", borderRadius: 16, textAlign: "center", minWidth: 140 }}>
                <span style={{ display: "block", fontSize: "0.85rem", color: muted, textTransform: "uppercase", marginBottom: 6 }}>{label}</span>
                <span style={{ display: "block", fontSize: "2rem", fontWeight: 700, color: theme.primary }}>{value}</span>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: `repeat(${totalCards === 8 ? 4 : 4}, 1fr)`, gap: "1rem", maxWidth: totalCards === 8 ? 400 : 600, margin: "0 auto 2rem", perspective: 1000 }}>
            {cards.map((card) => {
              const isFlipped = flipped.includes(card.id) || matched.includes(card.id);
              return (
                <div key={card.id} onClick={() => flipCard(card.id)} style={{
                  aspectRatio: "1", cursor: matched.includes(card.id) ? "default" : "pointer",
                  position: "relative", transformStyle: "preserve-3d",
                  transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                  transition: "transform 0.6s cubic-bezier(0.4,0.2,0.2,1)",
                  opacity: matched.includes(card.id) ? 0.6 : 1,
                }}>
                  <div style={{
                    position: "absolute", inset: 0, backfaceVisibility: "hidden",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    borderRadius: 16, fontSize: "2rem",
                    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
                  }}>❓</div>
                  <div style={{
                    position: "absolute", inset: 0, backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)", display: "flex", alignItems: "center",
                    justifyContent: "center", borderRadius: 16, fontSize: "2rem",
                    background: `rgba(157,78,221,0.15)`, border: `1px solid ${theme.secondary}`,
                  }}>{card.emoji}</div>
                </div>
              );
            })}
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
            {[{ label: "🔄 Recommencer", count: totalCards }, { label: "Facile (8)", count: 8 }, { label: "Difficile (16)", count: 16 }].map(({ label, count }) => (
              <button key={label} onClick={() => reset(count)} style={{
                padding: "12px 24px", borderRadius: 30, border: "1px solid rgba(255,255,255,0.1)",
                cursor: "pointer", background: label.includes("Recommencer")
                  ? `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`
                  : "rgba(255,255,255,0.03)",
                color: label.includes("Recommencer") ? "#000" : "#e2e8f0",
                fontWeight: 600, fontSize: "0.95rem", fontFamily: "inherit",
              }}>{label}</button>
            ))}
          </div>

          {message && (
            <p style={{ textAlign: "center", fontSize: "1.2rem", fontWeight: 600, color: message.includes("❌") ? "#f87171" : theme.primary }}>
              {message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function About({ theme, lightMode }) {
  const fg = lightMode ? "#1e293b" : "#fff";
  const muted = lightMode ? "#475569" : "#94a3b8";
  return (
    <section id="a-propos" style={{ padding: "100px 20px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", fontSize: "2.5rem", marginBottom: "4rem", color: fg }}>À Propos de Moi</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4rem", alignItems: "flex-start" }}>
          <div>
            <h3 style={{ fontSize: "1.8rem", color: theme.primary, marginBottom: "1.5rem" }}>Qui suis-je ?</h3>
            <p style={{ color: muted, fontSize: "1.1rem", marginBottom: "2rem", lineHeight: 1.8 }}>
              Je suis OUEDRAOGO YOUSSOUF, étudiant passionné en informatique avec une spécialisation en programmation. Je suis motivé à développer mes compétences techniques et à créer des applications web et mobiles innovantes.
            </p>

            <h3 style={{ fontSize: "1.8rem", color: theme.primary, marginBottom: "1.5rem" }}>Formation</h3>
            <ul style={{ listStyle: "none", marginBottom: "2rem" }}>
              {[
                { school: "Institut Modern Athena de San-Pedro", year: "BEPC, 2017-2018" },
                { school: "Lycée Modern Inagohi de San-Pedro", year: "BAC D, 2021-2022" },
                { school: "Licence 3, Technologie du Génie Informatique", year: "2025-2026" },
              ].map((f, i) => (
                <li key={i} style={{
                  marginBottom: "1rem", padding: "1.5rem", background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16,
                  borderLeft: `4px solid ${theme.secondary}`, transition: "all 0.3s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateX(10px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; }}
                >
                  <strong style={{ display: "block", color: fg, marginBottom: "0.3rem" }}>{f.school}</strong>
                  <span style={{ color: theme.primary }}>{f.year}</span>
                </li>
              ))}
            </ul>

            <h3 style={{ fontSize: "1.8rem", color: theme.primary, marginBottom: "1.5rem" }}>Objectifs</h3>
            <ul style={{ listStyle: "none" }}>
              {["Devenir un développeur Full Stack compétent", "Contribuer à des projets open-source", "Travailler sur des solutions d'impact social"].map((g, i) => (
                <li key={i} style={{ marginBottom: "1.2rem", display: "flex", alignItems: "center", gap: "1rem", color: fg, fontSize: "1.1rem" }}>
                  <span style={{ color: theme.primary }}>✅</span> {g}
                </li>
              ))}
            </ul>
          </div>

          <div style={{
            background: "rgba(255,255,255,0.03)", backdropFilter: "blur(16px)",
            border: "1px solid rgba(255,255,255,0.08)", padding: "2.5rem",
            borderRadius: 24, position: "sticky", top: 120,
          }}>
            {[
              { label: "Localisation", value: "Burkina Faso" },
              { label: "Email", value: "odgyous0102@email.com" },
              { label: "Disponibilité", value: "À partir de 2026" },
              { label: "Expérience", value: "Étudiant / Débutant" },
            ].map((info, i, arr) => (
              <div key={i} style={{
                paddingBottom: i < arr.length - 1 ? "1.5rem" : 0,
                borderBottom: i < arr.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
                marginBottom: i < arr.length - 1 ? "1.5rem" : 0,
              }}>
                <span style={{ display: "block", fontSize: "0.85rem", color: muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: "0.4rem" }}>{info.label}</span>
                <span style={{ fontSize: "1.2rem", fontWeight: 600, color: fg }}>{info.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Skills({ theme, lightMode }) {
  const fg = lightMode ? "#1e293b" : "#fff";
  return (
    <section id="competences" style={{ padding: "100px 20px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", fontSize: "2.5rem", marginBottom: "4rem", color: fg }}>Compétences</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2rem" }}>
          {SKILLS.map((cat, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.08)", padding: "2.5rem",
              borderRadius: 24, transition: "all 0.3s",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; e.currentTarget.style.boxShadow = "0 10px 30px rgba(0,0,0,0.3)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.boxShadow = ""; }}
            >
              <h3 style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem", fontSize: "1.4rem", color: fg }}>
                <span style={{ fontSize: "1.8rem", color: theme.primary }}>{cat.icon}</span>
                {cat.title}
              </h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.8rem" }}>
                {cat.badges.map((badge, j) => (
                  <span key={j} style={{
                      background: `${theme.primary}0d`, border: `1px solid ${theme.primary}33`,
                      color: fg, padding: "0.6rem 1.2rem", borderRadius: 30,
                    fontSize: "0.95rem", fontWeight: 500, cursor: "default", transition: "all 0.3s",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background = theme.primary; e.currentTarget.style.color = "#000"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                      onMouseLeave={e => { e.currentTarget.style.background = `${theme.primary}0d`; e.currentTarget.style.color = fg; e.currentTarget.style.transform = ""; }}
                  >{badge}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Experiences({ theme, lightMode }) {
  const perso = [
    "Application Web : Création d'un système de gestion de véhicules (CRUD complet, authentification, base de données).",
    "Développement d'une plateforme web de recrutement permettant la gestion des offres d'emploi, des candidatures et des utilisateurs (admin, recruteur, candidat) avec Laravel, MySQL et JavaScript.",
  ];
  const collectifs = [
    "Application Web et application Java : Création d'un système de gestion immobilière (CRUD complet, authentification, base de données).",
  ];
  const listStyle = (theme, lightMode) => ({
    marginBottom: "1rem", padding: "1.8rem", background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16,
    borderLeft: `4px solid ${theme.primary}`, color: lightMode ? "#1e293b" : "#94a3b8", fontSize: "1.05rem",
    transition: "all 0.3s", lineHeight: 1.7,
  });

  return (
    <section id="experiences" style={{ padding: "100px 20px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", fontSize: "2.5rem", marginBottom: "4rem", color: lightMode ? "#1e293b" : "#fff" }}>Expériences</h2>
        <h3 style={{ fontSize: "1.8rem", color: theme.secondary, marginBottom: "2rem" }}>Projets personnels</h3>
        <ul style={{ listStyle: "none", marginBottom: "3rem" }}>
          {perso.map((e, i) => (
            <li key={i} style={listStyle(theme, lightMode)}
              onMouseEnter={el => { el.currentTarget.style.transform = "translateX(10px)"; el.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
              onMouseLeave={el => { el.currentTarget.style.transform = ""; el.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
            >{e}</li>
          ))}
        </ul>
        <h3 style={{ fontSize: "1.8rem", color: theme.secondary, marginBottom: "2rem" }}>Projets collectifs</h3>
        <ul style={{ listStyle: "none" }}>
          {collectifs.map((e, i) => (
            <li key={i} style={listStyle(theme, lightMode)}
              onMouseEnter={el => { el.currentTarget.style.transform = "translateX(10px)"; el.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
              onMouseLeave={el => { el.currentTarget.style.transform = ""; el.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
            >{e}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Projects({ theme, lightMode }) {
  const fg = lightMode ? "#1e293b" : "#fff";
  const muted = lightMode ? "#475569" : "#94a3b8";
  return (
    <section id="projets" style={{ padding: "100px 20px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", fontSize: "2.5rem", marginBottom: "4rem", color: fg }}>Mes Projets</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2.5rem" }}>
          {PROJECTS.map((p, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.08)", borderRadius: 24,
              overflow: "hidden", display: "flex", flexDirection: "column", transition: "all 0.4s",
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-10px)"; e.currentTarget.style.borderColor = `${theme.primary}4d`; e.currentTarget.style.boxShadow = `0 20px 40px rgba(0,0,0,0.5), 0 0 20px ${theme.primary}1a`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.boxShadow = ""; }}
            >
              <div style={{ height: 140, background: "rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3.5rem" }}>
                {p.icon}
              </div>
              <h3 style={{ padding: "1.8rem 1.8rem 0.5rem", fontSize: "1.3rem", color: fg }}>{p.title}</h3>
              <p style={{ padding: "0 1.8rem", color: muted, fontSize: "1rem", flexGrow: 1, lineHeight: 1.6 }}>{p.desc}</p>
              <div style={{ padding: "1.5rem 1.8rem", display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {p.tech.map((t, j) => (
                  <span key={j} style={{
                    background: `${theme.secondary}1a`, border: `1px solid ${theme.secondary}4d`,
                    color: fg, padding: "0.4rem 0.8rem", borderRadius: 6,
                    fontSize: "0.85rem", fontWeight: 600,
                  }}>{t}</span>
                ))}
              </div>
              <div style={{ padding: "1rem 1.8rem 1.8rem", display: "flex", gap: "1.5rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                {["💾 Code", "🔗 Démo"].map((label, j) => (
                  <a key={j} href="#" style={{ color: fg, textDecoration: "none", fontWeight: 600, transition: "all 0.3s" }}
                    onMouseEnter={e => { e.currentTarget.style.color = theme.primary; }}
                    onMouseLeave={e => { e.currentTarget.style.color = fg; }}
                  >{label}</a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact({ theme, lightMode }) {
  const [form, setForm] = useState({ nom: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = () => {
    if (form.nom && form.email && form.message) {
      setSent(true);
      setForm({ nom: "", email: "", message: "" });
      setTimeout(() => setSent(false), 3000);
    }
  };

  const inputStyle = {
    width: "100%", padding: "14px 20px", background: "rgba(0,0,0,0.2)",
    border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12,
    color: lightMode ? "#0f172a" : "#fff", fontSize: "1.05rem", fontFamily: "inherit",
    outline: "none", boxSizing: "border-box", transition: "all 0.3s",
  };

  return (
    <section id="contact" style={{ padding: "100px 20px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", fontSize: "2.5rem", marginBottom: "1.5rem", color: lightMode ? "#1e293b" : "#fff" }}>Me Contacter</h2>
        <p style={{ textAlign: "center", color: lightMode ? "#475569" : "#94a3b8", fontSize: "1.2rem", marginBottom: "4rem" }}>
          Vous avez une question ou une opportunité ? N'hésitez pas à me contacter !
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4rem", marginBottom: "4rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {[
              { icon: "✉️", title: "Email", value: "odgyous0102@email.com", href: "mailto:odgyous0102@email.com" },
              { icon: "📞", title: "Téléphone", value: "+226 04 35 58 76", href: "tel:+22604355876" },
              { icon: "📍", title: "Localisation", value: "Ouagadougou, Burkina Faso", href: null },
            ].map((item, i) => (
              <div key={i} style={{
                background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.08)", padding: "2rem",
                borderRadius: 24, display: "flex", alignItems: "center", gap: "1.5rem", transition: "all 0.3s",
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateX(10px)"; e.currentTarget.style.borderColor = `${theme.primary}33`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
              >
                <span style={{ fontSize: "2.2rem" }}>{item.icon}</span>
                <div>
                  <h3 style={{ color: lightMode ? "#1e293b" : "#fff", marginBottom: "0.3rem" }}>{item.title}</h3>
                  {item.href
                    ? <a href={item.href} style={{ color: lightMode ? "#475569" : "#94a3b8", textDecoration: "none", transition: "color 0.3s" }}
                        onMouseEnter={e => e.currentTarget.style.color = theme.primary}
                        onMouseLeave={e => e.currentTarget.style.color = (lightMode ? "#475569" : "#94a3b8")}
                      >{item.value}</a>
                    : <p style={{ color: lightMode ? "#475569" : "#94a3b8", margin: 0 }}>{item.value}</p>
                  }
                </div>
              </div>
            ))}
          </div>

          <div style={{ background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.08)", padding: "2.5rem", borderRadius: 24 }}>
            <div style={{ marginBottom: "1.5rem" }}>
              <input style={inputStyle} type="text" placeholder="Votre Nom" value={form.nom}
                onChange={e => setForm(f => ({ ...f, nom: e.target.value }))}
                onFocus={e => { e.currentTarget.style.borderColor = theme.primary; }}
                onBlur={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }}
              />
            </div>
            <div style={{ marginBottom: "1.5rem" }}>
              <input style={inputStyle} type="email" placeholder="Votre Email" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                onFocus={e => { e.currentTarget.style.borderColor = theme.primary; }}
                onBlur={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }}
              />
            </div>
            <div style={{ marginBottom: "1.5rem" }}>
              <textarea style={{ ...inputStyle, resize: "vertical", minHeight: 120 }} placeholder="Votre Message" value={form.message}
                onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                onFocus={e => { e.currentTarget.style.borderColor = theme.primary; }}
                onBlur={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }}
              />
            </div>
            <button onClick={handleSubmit} style={{
              width: "100%", padding: "14px", borderRadius: 30, border: "none", cursor: "pointer",
              background: sent ? "#22c55e" : `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
              color: "#000", fontWeight: 600, fontSize: "1rem", fontFamily: "inherit", transition: "all 0.3s",
            }}>
              {sent ? "✓ Message envoyé !" : "Envoyer le Message"}
            </button>
          </div>
        </div>

        <div style={{ textAlign: "center" }}>
          <h3 style={{ color: lightMode ? "#1e293b" : "#fff", marginBottom: "2rem", fontSize: "1.5rem" }}>Suivez-moi</h3>
          <div style={{ display: "flex", justifyContent: "center", gap: "1.5rem", flexWrap: "wrap" }}>
            {["🐙 GitHub", "💼 LinkedIn", "🐦 Twitter", "📸 Instagram"].map((s, i) => (
              <a key={i} href="#" style={{
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                padding: "0.8rem 1.6rem", background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.08)", color: "#e2e8f0",
                borderRadius: 30, textDecoration: "none", fontSize: "1rem", fontWeight: 500,
                transition: "all 0.3s",
              }}
                onMouseEnter={e => { e.currentTarget.style.color = theme.primary; e.currentTarget.style.borderColor = theme.primary; e.currentTarget.style.transform = "translateY(-5px)"; }}
                onMouseLeave={e => { e.currentTarget.style.color = (lightMode ? "#1e293b" : "#e2e8f0"); e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.transform = ""; }}
              >{s}</a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ===== MAIN APP =====
export default function App() {
  const [lightMode, setLightMode] = useState(false);
  const [themeIndex] = useState(0);
  const [activeSection, setActiveSection] = useState("accueil");
  const theme = THEMES[themeIndex];

  useEffect(() => {
    const onScroll = () => {
      const sections = ["accueil", "a-propos", "competences", "experiences", "projets", "contact"];
      let current = "accueil";
      sections.forEach(id => {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 200) current = id;
      });
      setActiveSection(current);
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const bg = lightMode
    ? { backgroundColor: "#f8fafc", color: "#1e293b" }
    : { backgroundColor: "#07090e", color: "#e2e8f0" };

  return (
    <div style={{
      ...bg,
      fontFamily: "'Outfit', 'Segoe UI', sans-serif",
      lineHeight: 1.6,
      backgroundImage: lightMode
        ? "none"
        : `radial-gradient(circle at 15% 50%, ${theme.secondary}14 0%, transparent 50%), radial-gradient(circle at 85% 30%, ${theme.primary}14 0%, transparent 50%)`,
      backgroundAttachment: "fixed",
      minHeight: "100vh",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        @keyframes gradientFlow { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        @keyframes rotate { 100%{transform:rotate(360deg)} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::placeholder { color: rgba(255,255,255,0.3); }
        @media (max-width: 768px) {
          #hero-grid { grid-template-columns: 1fr !important; }
          #about-grid { grid-template-columns: 1fr !important; }
          #contact-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <Navbar
        activeSection={activeSection}
        lightMode={lightMode}
        setLightMode={setLightMode}
        theme={theme}
      />
      <Hero theme={theme} lightMode={lightMode} />
      <Stats theme={theme} lightMode={lightMode} />
      <MemoryGameSection theme={theme} lightMode={lightMode} />
      <About theme={theme} lightMode={lightMode} />
      <Skills theme={theme} lightMode={lightMode} />
      <Experiences theme={theme} lightMode={lightMode} />
      <Projects theme={theme} lightMode={lightMode} />
      <Contact theme={theme} lightMode={lightMode} />

      <footer style={{
        background: lightMode ? "rgba(0,0,0,0.04)" : "rgba(0,0,0,0.5)",
        borderTop: lightMode ? "1px solid rgba(0,0,0,0.06)" : "1px solid rgba(255,255,255,0.08)",
        textAlign: "center", padding: "2.5rem 20px", color: lightMode ? "#475569" : "#94a3b8", marginTop: "4rem",
      }}>
        © 2026 OUEDRAOGO YOUSSOUF. Tous les droits réservés.
      </footer>
    </div>
  );
}

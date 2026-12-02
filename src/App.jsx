import { useState, useMemo, useEffect, useRef } from "react";
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  Container,
  Fab,
  Tooltip,
  Divider,
  useMediaQuery,
} from "@mui/material";

import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { Brightness4, Brightness7 } from "@mui/icons-material";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Skills from "./components/Skills.jsx";
import Certifications from "./components/Certifications.jsx";
import Projects from "./components/Projects.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";
import ChatBot from "./components/ChatBot.jsx";
import Form from "./components/Form.jsx";

import { translations } from "./i18n";

const ACCENT = "#1976d2";
const SCROLL_OFFSET = "80px";

// Textos de respaldo por si todavía no existen en i18n
const FALLBACK_LABELS = {
  es: { whatsapp: "Chatea por WhatsApp", theme: "Cambiar tema", lang: "Cambiar idioma" },
  en: { whatsapp: "Chat on WhatsApp", theme: "Switch theme", lang: "Switch language" },
};

// Aparece una sola vez al entrar en pantalla. Respeta prefers-reduced-motion.
function Reveal({ children }) {
  const ref = useRef(null);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduceMotion) {
      setVisible(true);
      return;
    }
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduceMotion]);

  return (
    <Box
      ref={ref}
      sx={{
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "translateY(16px)",
        transition: reduceMotion ? "none" : "opacity 0.5s ease, transform 0.5s ease",
      }}
    >
      {children}
    </Box>
  );
}

function App() {
  const [mode, setMode] = useState(() => localStorage.getItem("themeMode") || "dark");
  const [lang, setLang] = useState(() => localStorage.getItem("lang") || "es");

  // Persistencia
  useEffect(() => {
    localStorage.setItem("themeMode", mode);
  }, [mode]);

  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  // Carga la fuente (si ya la tienes en index.html, puedes borrar este efecto)
  useEffect(() => {
    if (document.getElementById("app-font")) return;
    const link = document.createElement("link");
    link.id = "app-font";
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap";
    document.head.appendChild(link);
  }, []);

  // Mantiene la sección visible al rotar el dispositivo
  useEffect(() => {
    let timeoutId;

    const handleOrientation = () => {
      const sections = document.querySelectorAll("section[id]");
      let currentId = null;

      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (rect.top >= 0 && rect.top < window.innerHeight / 2) {
          currentId = section.id;
          break;
        }
      }
      if (!currentId) return;

      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        requestAnimationFrame(() => {
          document
            .getElementById(currentId)
            ?.scrollIntoView({ behavior: "auto", block: "start" });
        });
      }, 150);
    };

    window.addEventListener("orientationchange", handleOrientation);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("orientationchange", handleOrientation);
    };
  }, []);

  const t = translations[lang] || translations["es"];
  const labels = {
    ...FALLBACK_LABELS[lang === "en" ? "en" : "es"],
    ...(t?.tooltips || {}),
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { main: ACCENT },
          secondary: { main: "#ffeb3b" },
          background: {
            default: mode === "dark" ? "#0a0a0a" : "#F1F5F9",
            paper: mode === "dark" ? "#121212" : "#ffffff",
          },
          text: {
            primary: mode === "dark" ? "#ffffff" : "#0f172a",
          },
          divider: mode === "dark" ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
        },
        typography: {
          fontFamily: '"Plus Jakarta Sans", Manrope, Poppins, Roboto, sans-serif',
          h2: { fontWeight: 700 },
          h4: { fontWeight: 600 },
        },
        shape: {
          borderRadius: 12,
        },
      }),
    [mode]
  );

  // "card" = sección en tarjeta, "plain" = sobre el fondo, para dar ritmo.
  // Contact y Form van juntos en una sola sección.
  const sections = useMemo(
    () => [
      { id: "about", variant: "plain", render: (t) => <About t={t} /> },
      { id: "projects", variant: "card", render: (t) => <Projects t={t} /> },
      { id: "skills", variant: "plain", render: (t) => <Skills t={t} /> },
      { id: "certifications", variant: "card", render: (t) => <Certifications t={t} /> },
      {
        id: "contact",
        variant: "card",
        render: (t) => (
          <>
            <Contact t={t} />
            <Divider sx={{ my: { xs: 4, md: 5 } }} />
            {/* Ancla para enlaces antiguos a #form */}
            <Box id="form" sx={{ scrollMarginTop: SCROLL_OFFSET }}>
              <Form t={t} />
            </Box>
          </>
        ),
      },
    ],
    []
  );

  const floatingButtonSx = (theme) => ({
    width: 48,
    height: 48,
    color: "#fff",
    boxShadow: "none",
    bgcolor: theme.palette.mode === "dark" ? theme.palette.grey[900] : theme.palette.primary.main,
    border: `1px solid ${
      theme.palette.mode === "dark" ? "rgba(255,255,255,0.12)" : "transparent"
    }`,
    transition: "transform 0.2s ease, background-color 0.2s ease",
    "&:hover": {
      bgcolor:
        theme.palette.mode === "dark" ? theme.palette.grey[800] : theme.palette.primary.dark,
    },
    "&:active": { transform: "scale(0.95)" },
  });

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box
        sx={(theme) => ({
          minHeight: "100vh",
          overflowX: "hidden",
          bgcolor: theme.palette.background.default,
        })}
      >
        <Navbar mode={mode} setMode={setMode} t={t} lang={lang} />

        <Hero mode={mode} setMode={setMode} t={t} lang={lang} setLang={setLang} />

        <Container
          maxWidth="lg"
          disableGutters
          sx={{
            py: { xs: 4, md: 8 },
            px: { xs: 1.5, sm: 2, md: 3, lg: 4 },
          }}
        >
          {sections.map(({ id, variant, render }, index) => {
            const isCard = variant === "card";
            const isLast = index === sections.length - 1;

            return (
              <Reveal key={id}>
                <Box
                  component="section"
                  id={id}
                  sx={(theme) => ({
                    scrollMarginTop: SCROLL_OFFSET,
                    mb: isLast ? 0 : { xs: 4, md: 6 },
                    p: { xs: 3, md: 5 },
                    ...(isCard
                      ? {
                          borderRadius: "18px",
                          border: `1px solid ${theme.palette.divider}`,
                          background:
                            theme.palette.mode === "dark"
                              ? `radial-gradient(ellipse at 15% 0%, ${ACCENT}26 0%, transparent 55%), #101216`
                              : `radial-gradient(ellipse at 15% 0%, ${ACCENT}12 0%, transparent 55%), #ffffff`,
                          boxShadow:
                            theme.palette.mode === "light"
                              ? "0 2px 8px rgba(15,23,42,0.06), 0 12px 32px rgba(15,23,42,0.04)"
                              : "0 2px 8px rgba(0,0,0,0.4)",
                        }
                      : {
                          px: { xs: 1, md: 2 },
                        }),
                  })}
                >
                  {render(t)}
                </Box>
              </Reveal>
            );
          })}
        </Container>

        <Footer t={t} />

        {/* WhatsApp */}
        <Tooltip title={labels.whatsapp} placement="left">
          <Fab
            aria-label="whatsapp"
            sx={{
              position: "fixed",
              bottom: 16,
              right: 16,
              zIndex: 1000,
              bgcolor: "#25D366",
              "&:hover": { bgcolor: "#1ebe5c" },
            }}
            onClick={() => window.open("https://wa.me/593997979099", "_blank", "noopener")}
          >
            <WhatsAppIcon sx={{ fontSize: 32, color: "#fff" }} />
          </Fab>
        </Tooltip>

        {/* Controles: tema + idioma agrupados en un solo lugar */}
        <Box
          sx={{
            position: "fixed",
            top: 90,
            right: 16,
            zIndex: 1200,
            display: "flex",
            flexDirection: "column",
            gap: 1,
          }}
        >
          <Tooltip title={labels.theme} placement="left">
            <Fab
              aria-label="tema"
              onClick={() => setMode((prev) => (prev === "light" ? "dark" : "light"))}
              sx={floatingButtonSx}
            >
              {mode === "light" ? <Brightness4 /> : <Brightness7 />}
            </Fab>
          </Tooltip>

          <Tooltip title={labels.lang} placement="left">
            <Fab
              aria-label="idioma"
              disableRipple
              onClick={() => setLang((prev) => (prev === "es" ? "en" : "es"))}
              sx={(theme) => ({
                ...floatingButtonSx(theme),
                fontWeight: 800,
                fontSize: "0.9rem",
                letterSpacing: "1px",
              })}
            >
              {lang === "es" ? "EN" : "ES"}
            </Fab>
          </Tooltip>
        </Box>

        <ChatBot t={t} lang={lang} />
      </Box>
    </ThemeProvider>
  );
}

export default App;

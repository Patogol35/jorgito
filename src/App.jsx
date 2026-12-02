import { useState, useMemo, useEffect, useRef } from "react";
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  Paper,
  Container,
  Fab,
  Tooltip,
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
    const node = ref.current;
    if (reduceMotion || !node || typeof IntersectionObserver === "undefined") {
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
      { threshold: 0.06 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduceMotion]);

  return (
    <Box
      ref={ref}
      sx={{
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "translateY(14px)",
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
          primary: { main: "#1976d2" },
          secondary: { main: "#ffeb3b" },
          background: {
            default: mode === "dark" ? "#0a0a0a" : "#E8F1F8",
            paper: mode === "dark" ? "#121212" : "#ffffff",
          },
          text: {
            primary: mode === "dark" ? "#ffffff" : "#0f172a",
          },
        },
        typography: {
          fontFamily: '"Plus Jakarta Sans", Manrope, Poppins, Roboto, sans-serif',
          h2: { fontWeight: 700 },
          h4: { fontWeight: 600 },
        },
        shape: { borderRadius: 12 },
      }),
    [mode]
  );

  const sections = useMemo(
    () => [
      { id: "about", color: "#2e7d32", Component: About },
      { id: "projects", color: "#1976d2", Component: Projects },
      { id: "skills", color: "#00897b", Component: Skills },
      { id: "certifications", color: "#6D5BD0", Component: Certifications },
      { id: "contact", color: "#d32f2f", Component: Contact },
      { id: "form", color: "#fb8c00", Component: Form },
    ],
    []
  );

  // Estilo común de los botones flotantes (cápsula de vidrio)
  const fabSx = (theme) => ({
    width: 46,
    height: 46,
    minHeight: 46,
    color: theme.palette.mode === "dark" ? "#fff" : theme.palette.primary.main,
    bgcolor: "transparent",
    boxShadow: "none",
    fontWeight: 800,
    fontSize: "0.85rem",
    letterSpacing: "1px",
    transition: "transform 0.2s ease, background-color 0.2s ease",
    "&:hover": {
      bgcolor:
        theme.palette.mode === "dark" ? "rgba(255,255,255,0.10)" : "rgba(25,118,210,0.10)",
    },
    "&:active": { transform: "scale(0.94)" },
  });

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box
        sx={(theme) => ({
          minHeight: "100vh",
          overflowX: "hidden",
          background:
            theme.palette.mode === "dark"
              ? `radial-gradient(ellipse at 50% -10%, rgba(25,118,210,0.14) 0%, transparent 55%), #0a0a0a`
              : "linear-gradient(135deg, #E8F1F8 0%, #D4E1EC 100%)",
          backgroundAttachment: "fixed",
        })}
      >
        <Navbar mode={mode} setMode={setMode} t={t} lang={lang} />

        <Hero mode={mode} setMode={setMode} t={t} lang={lang} setLang={setLang} />

        <Container
          maxWidth="lg"
          disableGutters
          sx={{
            py: { xs: 4, md: 7 },
            px: { xs: 1.5, sm: 2, md: 3, lg: 4 },
          }}
        >
          {sections.map(({ id, color, Component }) => (
            <Reveal key={id}>
              <Paper
                component="section"
                id={id}
                elevation={0}
                sx={(theme) => {
                  const dark = theme.palette.mode === "dark";
                  return {
                    position: "relative",
                    overflow: "hidden",
                    mb: { xs: 3, md: 4 },
                    p: { xs: 3, md: 5 },
                    borderRadius: "20px",
                    scrollMarginTop: SCROLL_OFFSET,

                    // Fondo: superficie sólida + brillo suave del color de la sección
                    background: dark
                      ? `radial-gradient(ellipse at 15% 0%, ${color}38 0%, transparent 55%),
                         radial-gradient(ellipse at 100% 100%, ${color}20 0%, transparent 45%),
                         #101216`
                      : `radial-gradient(ellipse at 15% 0%, ${color}1f 0%, transparent 55%),
                         #ffffff`,

                    border: `1px solid ${color}${dark ? "44" : "38"}`,

                    boxShadow: dark
                      ? `0 10px 30px -14px ${color}66, 0 2px 8px rgba(0,0,0,0.4)`
                      : `0 10px 30px -14px ${color}55, 0 2px 6px rgba(15,23,42,0.06)`,

                    // Franja de color en el borde superior
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 3,
                      background: `linear-gradient(90deg, ${color} 0%, ${color}00 70%)`,
                    },

                    // Hover: solo el borde y el brillo, sin mover la sección
                    transition: "border-color 0.3s ease, box-shadow 0.3s ease",
                    "&:hover": {
                      borderColor: `${color}99`,
                      boxShadow: dark
                        ? `0 14px 40px -12px ${color}88, 0 2px 8px rgba(0,0,0,0.5)`
                        : `0 14px 40px -12px ${color}77, 0 2px 6px rgba(15,23,42,0.08)`,
                    },
                  };
                }}
              >
                <Component t={t} />
              </Paper>
            </Reveal>
          ))}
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

        {/* Cápsula de vidrio: tema + idioma */}
        <Box
          sx={(theme) => ({
            position: "fixed",
            top: 90,
            right: 16,
            zIndex: 1200,
            display: "flex",
            flexDirection: "column",
            gap: 0.5,
            p: 0.5,
            borderRadius: 999,
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            bgcolor:
              theme.palette.mode === "dark" ? "rgba(18,18,18,0.7)" : "rgba(255,255,255,0.75)",
            border: `1px solid ${
              theme.palette.mode === "dark" ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.10)"
            }`,
            boxShadow:
              theme.palette.mode === "dark"
                ? "0 6px 20px rgba(0,0,0,0.5)"
                : "0 6px 20px rgba(15,23,42,0.12)",
          })}
        >
          <Tooltip title={labels.theme} placement="left">
            <Fab
              aria-label="tema"
              onClick={() => setMode((prev) => (prev === "light" ? "dark" : "light"))}
              sx={fabSx}
            >
              {mode === "light" ? <Brightness4 /> : <Brightness7 />}
            </Fab>
          </Tooltip>

          <Tooltip title={labels.lang} placement="left">
            <Fab
              aria-label="idioma"
              disableRipple
              onClick={() => setLang((prev) => (prev === "es" ? "en" : "es"))}
              sx={fabSx}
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

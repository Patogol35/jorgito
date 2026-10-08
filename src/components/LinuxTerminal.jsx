import { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Chip,
  Divider,
  Stack,
  Typography,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

export default function LinuxTerminal({ t, lang, onClose }) {
  const inputRef = useRef(null);
  const terminalRef = useRef(null);

  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [currentPath, setCurrentPath] = useState("/home/jorge");

  const terminal = t?.terminal;

  const green = "#7ee787";
  const blue = "#79c0ff";
  const muted = "rgba(255,255,255,0.7)";
  const mono = "monospace";

  const commands = useMemo(
    () => [
      "help",
      "clear",
      "ls",
      "cd",
      "pwd",
      "tree",
      "find",
      "cat",
      "touch",
      "mkdir",
      "rm",
      "head",
      "tail",
      "wc",
      "whoami",
      "id",
      "hostname",
      "uname",
      "uptime",
      "df",
      "free",
      "ping",
      "curl",
      "ip",
      "ifconfig",
      "which",
      "grep",
      "man",
      "about",
      "skills",
      "projects",
      "contact",
      "neofetch",
      "echo",
      "history",
      "date",
      "exit",
    ],
    []
  );

  const text = (key, fallback = "") =>
    terminal?.messages?.[key] || fallback;

  const addOutput = (command, output) =>
    setHistory((prev) => [
      ...prev,
      {
        type: "command",
        path: currentPath,
        command,
      },
      {
        type: "output",
        content: output,
      },
    ]);

  const saveCommand = (command) => {
    setCommandHistory((prev) => [...prev, command]);
    setHistoryIndex(-1);
  };

  const executeCommand = (raw) => {
    const fullCommand = raw.trim();

    if (!fullCommand) return;

    const [command, ...args] = fullCommand.split(/\s+/);
    const cmd = command.toLowerCase();

    if (cmd === "clear") {
      setHistory([]);
      saveCommand(fullCommand);
      return;
    }

    saveCommand(fullCommand);

    let output = "";

    switch (cmd) {
      /* =========================
         HELP
      ========================== */

      case "help":
        output = (
          <Box>
            <Typography
              sx={{
                mb: 1,
                color: "#fff",
                fontFamily: mono,
              }}
            >
              {terminal?.messages?.available ||
                "Available commands:"}
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "100px 1fr",
                  sm: "180px 1fr",
                },
                gap: "5px 15px",
              }}
            >
              {commands.map((item) => (
                <Box key={item} sx={{ display: "contents" }}>
                  <Typography
                    sx={{
                      color: green,
                      fontFamily: mono,
                    }}
                  >
                    {item}
                  </Typography>

                  <Typography
                    sx={{
                      color: muted,
                      fontFamily: mono,
                    }}
                  >
                    {terminal?.commands?.[item] || ""}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        );
        break;

      /* =========================
         FILE SYSTEM
      ========================== */

      case "ls": {
        if (currentPath === "/home/jorge") {
          output =
            "about.txt    skills.txt    projects    contact.txt";
        } else if (currentPath === "/home/jorge/projects") {
          output = [
            "weather-app.txt",
            "ecommerce.txt",
            "ai-chess.txt",
            "quiz.txt",
            "calculator.txt",
            "chatbot.txt",
          ].join("    ");
        } else {
          output = "";
        }

        break;
      }

      case "pwd":
        output = currentPath;
        break;

      case "cd": {
        const target = args[0];

        if (!target || target === "~") {
          setCurrentPath("/home/jorge");
        } else if (
          target === ".." &&
          currentPath === "/home/jorge/projects"
        ) {
          setCurrentPath("/home/jorge");
        } else if (
          target === "projects" &&
          currentPath === "/home/jorge"
        ) {
          setCurrentPath("/home/jorge/projects");
        } else if (
          [
            "home",
            "jorge",
            "/home",
            "/home/jorge",
          ].includes(target)
        ) {
          setCurrentPath("/home/jorge");
        } else if (
          target === "/home/jorge/projects"
        ) {
          setCurrentPath("/home/jorge/projects");
        } else {
          output = `${text(
            "unknownDirectory",
            "Directory not found:"
          )} ${target}`;
        }

        break;
      }

      case "tree":
        output = (
          <Box
            sx={{
              whiteSpace: "pre-wrap",
              fontFamily: mono,
              color: muted,
              lineHeight: 1.6,
            }}
          >
            {currentPath === "/home/jorge"
              ? `.
├── about.txt
├── skills.txt
├── projects
│   ├── weather-app.txt
│   ├── ecommerce.txt
│   ├── ai-chess.txt
│   ├── quiz.txt
│   ├── calculator.txt
│   └── chatbot.txt
└── contact.txt`
              : `.
├── weather-app.txt
├── ecommerce.txt
├── ai-chess.txt
├── quiz.txt
├── calculator.txt
└── chatbot.txt`}
          </Box>
        );
        break;

      case "find": {
        const search = args.join(" ").toLowerCase();

        const files = [
          "about.txt",
          "skills.txt",
          "contact.txt",
          "weather-app.txt",
          "ecommerce.txt",
          "ai-chess.txt",
          "quiz.txt",
          "calculator.txt",
          "chatbot.txt",
        ];

        const results = search
          ? files.filter((file) =>
              file.toLowerCase().includes(search)
            )
          : files;

        output =
          results.length > 0
            ? results.join("\n")
            : `find: '${search}': No files found`;

        break;
      }

      /* =========================
         FILE COMMANDS
      ========================== */

      case "cat": {
        const file = args[0];

        if (!file) {
          output = text(
            "missingFile",
            "Please specify a file."
          );
        } else if (
          ["about.txt", "skills.txt", "contact.txt"].includes(
            file
          )
        ) {
          output = text(
            `${file.replace(".txt", "")}Content`
          );
        } else {
          output =
            terminal?.messages?.projectContent?.[file] ||
            `${text(
              "unknownFile",
              "File not found:"
            )} ${file}`;
        }

        break;
      }

      case "touch":
        if (!args[0]) {
          output = "touch: missing file operand";
        } else {
          output = `Created file: ${args[0]}`;
        }
        break;

      case "mkdir":
        if (!args[0]) {
          output = "mkdir: missing operand";
        } else {
          output = `Created directory: ${args[0]}`;
        }
        break;

      case "rm":
        if (!args[0]) {
          output = "rm: missing operand";
        } else {
          output = `rm: removed '${args[0]}'`;
        }
        break;

      case "head": {
        const file = args[0];

        if (!file) {
          output = "head: missing file operand";
        } else {
          output =
            terminal?.messages?.projectContent?.[file] ||
            `head: cannot open '${file}' for reading`;
        }

        break;
      }

      case "tail": {
        const file = args[0];

        if (!file) {
          output = "tail: missing file operand";
        } else {
          output =
            terminal?.messages?.projectContent?.[file] ||
            `tail: cannot open '${file}' for reading`;
        }

        break;
      }

      case "wc": {
        const file = args[0];

        if (!file) {
          output = "wc: missing file operand";
        } else {
          const content =
            terminal?.messages?.projectContent?.[file] ||
            "";

          const lines = content
            ? String(content).split("\n").length
            : 0;

          const words = content
            ? String(content)
                .trim()
                .split(/\s+/).length
            : 0;

          const chars = String(content).length;

          output = `${lines} ${words} ${chars} ${file}`;
        }

        break;
      }

      /* =========================
         SYSTEM
      ========================== */

      case "whoami":
        output = text("whoami", "jorge");
        break;

      case "id":
        output =
          "uid=1000(jorge) gid=1000(jorge) groups=1000(jorge),27(sudo)";
        break;

      case "hostname":
        output = "portfolio-linux";
        break;

      case "uname":
        output =
          "Portfolio Linux 6.8.0 x86_64 GNU/Linux";
        break;

      case "uptime":
        output = "up 3 days, 14 hours, 27 minutes";
        break;

      case "df":
        output = (
          <Box
            sx={{
              whiteSpace: "pre-wrap",
              fontFamily: mono,
            }}
          >
            {`Filesystem      Size  Used Avail Use%
/               50G   18G   32G  36%
/home           20G  7.2G  12.8G  36%`}
          </Box>
        );
        break;

      case "free":
        output = (
          <Box
            sx={{
              whiteSpace: "pre-wrap",
              fontFamily: mono,
            }}
          >
            {`              total        used        free
Mem:           8Gi        3.1Gi       4.9Gi
Swap:          2Gi        0Gi          2Gi`}
          </Box>
        );
        break;

      /* =========================
         NETWORK
      ========================== */

      case "ping": {
        const host = args[0] || "localhost";

        output = (
          <Box
            sx={{
              whiteSpace: "pre-wrap",
              fontFamily: mono,
            }}
          >
            {`PING ${host} (${host})
64 bytes from ${host}: icmp_seq=1 ttl=64 time=12.4 ms
64 bytes from ${host}: icmp_seq=2 ttl=64 time=11.8 ms
64 bytes from ${host}: icmp_seq=3 ttl=64 time=12.1 ms

--- ${host} ping statistics ---
3 packets transmitted, 3 received, 0% packet loss`}
          </Box>
        );

        break;
      }

      case "curl": {
        const url = args[0];

        if (!url) {
          output = "curl: try 'curl <url>'";
        } else {
          output = `HTTP/1.1 200 OK

Connected to ${url}
Portfolio response received.`;
        }

        break;
      }

      case "ip":
        output = (
          <Box
            sx={{
              whiteSpace: "pre-wrap",
              fontFamily: mono,
            }}
          >
            {`1: lo: <LOOPBACK,UP>
    inet 127.0.0.1/8
2: eth0: <BROADCAST,MULTICAST,UP>
    inet 192.168.1.100/24`}
          </Box>
        );
        break;

      case "ifconfig":
        output = (
          <Box
            sx={{
              whiteSpace: "pre-wrap",
              fontFamily: mono,
            }}
          >
            {`eth0
    inet 192.168.1.100
    netmask 255.255.255.0
    status: UP

lo
    inet 127.0.0.1
    netmask 255.0.0.0
    status: UP`}
          </Box>
        );
        break;

      /* =========================
         UTILITIES
      ========================== */

      case "which": {
        const target = args[0];

        const available = [
          "ls",
          "cd",
          "pwd",
          "cat",
          "echo",
          "grep",
          "find",
          "ping",
          "curl",
          "git",
          "node",
          "npm",
        ];

        if (!target) {
          output = "which: missing argument";
        } else if (available.includes(target)) {
          output = `/usr/bin/${target}`;
        } else {
          output = `${target} not found`;
        }

        break;
      }

      case "grep": {
        const search = args[0];

        if (!search) {
          output = "grep: missing pattern";
        } else {
          output = `Searching for '${search}'...

${search} found in portfolio data.`;
        }

        break;
      }

      case "man": {
        const target = args[0];

        if (!target) {
          output =
            "What manual page do you want?\nTry: man ls";
        } else if (commands.includes(target)) {
          output = `${target} - portfolio terminal command

Usage:
  ${target} [options]

This command is simulated for the interactive portfolio terminal.`;
        } else {
          output = `No manual entry for ${target}`;
        }

        break;
      }

      /* =========================
         PORTFOLIO
      ========================== */

      case "about":
        output = text("aboutContent");
        break;

      case "skills":
        output = text("skillsContent");
        break;

      case "projects":
        output = (
          <Box>
            {terminal?.messages?.projectFiles?.map(
              (file) => (
                <Typography
                  key={file}
                  sx={{
                    color: green,
                    fontFamily: mono,
                    lineHeight: 1.8,
                  }}
                >
                  {file}
                </Typography>
              )
            )}
          </Box>
        );
        break;

      case "contact":
        output = text("contactContent");
        break;

      /* =========================
         NEOFETCH
      ========================== */

      case "neofetch":
        output = (
          <Box
            sx={{
              whiteSpace: "pre-wrap",
              fontFamily: mono,
              lineHeight: 1.5,
            }}
          >
            {`       .--.
      |o_o |
      |:_/ |
     //   \\ \\
    (|     | )
   /'\\_   _/\\
   \\___)=(___/

${terminal?.messages?.neofetch?.os ||
  "OS: Portfolio Linux"}
${terminal?.messages?.neofetch?.host ||
  "Host: Jorge's Portfolio"}
${terminal?.messages?.neofetch?.shell ||
  "Shell: portfolio-shell"}
${terminal?.messages?.neofetch?.user ||
  "User: jorge"}
${terminal?.messages?.neofetch?.language ||
  "Language:"} ${
              lang === "es" ? "Español" : "English"
            }`}
          </Box>
        );
        break;

      /* =========================
         BASIC
      ========================== */

      case "echo":
        output = args.join(" ");
        break;

      case "history":
        output = commandHistory.map((item, i) => (
          <Typography
            key={`${item}-${i}`}
            sx={{
              color: muted,
              fontFamily: mono,
              lineHeight: 1.7,
            }}
          >
            {i + 1} {item}
          </Typography>
        ));
        break;

      case "date":
        output = new Date().toLocaleString(
          lang === "es" ? "es-ES" : "en-US"
        );
        break;

      case "exit":
        onClose();
        return;

      default:
        output = `${text(
          "unknownCommand",
          "Command not found:"
        )} ${cmd}`;
    }

    addOutput(fullCommand, output);
  };

  /* =========================
     INPUT
  ========================== */

  const handleSubmit = (e) => {
    e.preventDefault();

    executeCommand(input);
    setInput("");
  };

  const handleKeyDown = (e) => {
    /* Arrow Up */
    if (e.key === "ArrowUp") {
      e.preventDefault();

      if (!commandHistory.length) return;

      const index =
        historyIndex === -1
          ? commandHistory.length - 1
          : Math.max(0, historyIndex - 1);

      setHistoryIndex(index);
      setInput(commandHistory[index]);
    }

    /* Arrow Down */
    if (e.key === "ArrowDown") {
      e.preventDefault();

      if (historyIndex === -1) return;

      const index = historyIndex + 1;

      if (index >= commandHistory.length) {
        setHistoryIndex(-1);
        setInput("");
      } else {
        setHistoryIndex(index);
        setInput(commandHistory[index]);
      }
    }

    /* Tab autocomplete */
    if (e.key === "Tab") {
      e.preventDefault();

      const matches = commands.filter((cmd) =>
        cmd.startsWith(input.toLowerCase())
      );

      if (matches.length === 1) {
        setInput(matches[0]);
      }
    }
  };

  /* =========================
     AUTO SCROLL
  ========================== */

  useEffect(() => {
    terminalRef.current?.scrollTo({
      top: terminalRef.current.scrollHeight,
      left: 0,
      behavior: "smooth",
    });

    inputRef.current?.focus();
  }, [history]);

  useEffect(() => {
    if (!terminalRef.current) return;

    terminalRef.current.scrollLeft = 0;
    terminalRef.current.scrollTop = 0;

    inputRef.current?.focus();
  }, []);

  /* =========================
     QUICK COMMANDS
  ========================== */

  const quickCommands = [
    [
      "about",
      terminal?.quickCommands?.about || "About me",
    ],
    [
      "skills",
      terminal?.quickCommands?.skills || "Technologies",
    ],
    [
      "projects",
      terminal?.quickCommands?.projects || "Projects",
    ],
    [
      "contact",
      terminal?.quickCommands?.contact || "Contact",
    ],
  ];

  return (
    <Box
      sx={{
        width: "min(100%, 1100px)",
        maxWidth: "100%",
        mx: "auto",
        p: { xs: 0, sm: 1 },
      }}
    >
      <Box
        sx={{
          width: "100%",
          overflow: "hidden",
          borderRadius: { xs: 0, sm: 2 },
          border: "1px solid rgba(255,255,255,0.12)",
          bgcolor: "#0d1117",
          boxShadow:
            "0 25px 70px rgba(0,0,0,0.5)",
        }}
      >
        {/* HEADER */}

        <Box
          sx={{
            height: 46,
            px: 1.5,
            display: "flex",
            alignItems: "center",
            bgcolor: "#161b22",
            borderBottom:
              "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <Stack direction="row" spacing={1}>
            {[
              "#ff5f57",
              "#febc2e",
              "#28c840",
            ].map((color) => (
              <Box
                key={color}
                sx={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  bgcolor: color,
                }}
              />
            ))}
          </Stack>

          <Typography
            sx={{
              flex: 1,
              mx: 1,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              textAlign: "center",
              color: "rgba(255,255,255,0.65)",
              fontSize: {
                xs: 13,
                sm: 15,
              },
              fontFamily: mono,
            }}
          >
            jorge@portfolio —{" "}
            {terminal?.title || "terminal"}
          </Typography>

          <IconButton
            onClick={onClose}
            size="small"
            aria-label="Cerrar terminal"
            sx={{
              color: "rgba(255,255,255,0.6)",
              "&:hover": {
                color: "#fff",
              },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

          {/* TERMINAL */}

        <Box
          ref={terminalRef}
          onClick={() =>
            inputRef.current?.focus()
          }
          sx={{
            width: "100%",
            height: {
              xs: "calc(100dvh - 116px)",
              sm: 560,
            },
            minHeight: 0,

            "@media (orientation: landscape) and (max-height: 600px)":
              {
                height:
                  "calc(100dvh - 106px)",
              },

            overflowY: "auto",
            overflowX: "hidden",
            boxSizing: "border-box",
            p: {
              xs: 1.5,
              sm: 2.5,
            },
            color: "#e6edf3",
            fontFamily: mono,
            fontSize: {
              xs: 12,
              sm: 14,
            },
            lineHeight: 1.55,

            WebkitOverflowScrolling:
              "touch",
            touchAction: "pan-y",
            overscrollBehavior:
              "contain",

            "& .MuiTypography-root": {
              fontSize: "inherit",
            },

            "&::-webkit-scrollbar": {
              width: 7,
              height: 7,
            },

            "&::-webkit-scrollbar-thumb": {
              bgcolor:
                "rgba(255,255,255,0.18)",
              borderRadius: 10,
            },
          }}
        >
          {/* WELCOME */}

          <Box sx={{ mb: 2 }}>
            <Typography
              sx={{
                color: green,
                fontFamily: mono,
              }}
            >
              $ ./welcome.sh
            </Typography>

            {[
              [
                "welcome",
                "Welcome to my interactive terminal.",
              ],
              [
                "description",
                "Explore my portfolio using commands.",
              ],
              [
                "help",
                "Type 'help' to see the available commands.",
              ],
            ].map(([key, fallback]) => (
              <Typography
                key={key}
                sx={{
                  color:
                    key === "welcome"
                      ? "rgba(255,255,255,0.85)"
                      : "rgba(255,255,255,0.6)",
                  fontFamily: mono,
                }}
              >
                {terminal?.[key] || fallback}
              </Typography>
            ))}
          </Box>

          <Divider
            sx={{
              borderColor:
                "rgba(255,255,255,0.08)",
              mb: 2,
            }}
          />

          {/* QUICK COMMANDS */}

          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            flexWrap="wrap"
            sx={{ mb: 2 }}
          >
            {quickCommands.map(
              ([command, label]) => (
                <Chip
                  key={command}
                  label={label}
                  onClick={() =>
                    executeCommand(command)
                  }
                  size="small"
                  variant="outlined"
                  sx={{
                    color: green,
                    borderColor:
                      "rgba(126,231,135,0.3)",
                    bgcolor:
                      "rgba(126,231,135,0.06)",
                    fontFamily: mono,
                    "&:hover": {
                      bgcolor:
                        "rgba(126,231,135,0.12)",
                    },
                  }}
                />
              )
            )}
          </Stack>

          {/* HISTORY */}

          {history.map((item, index) =>
            item.type === "command" ? (
              <Box
                key={index}
                sx={{
                  mt: 1,
                  overflowWrap:
                    "anywhere",
                  wordBreak:
                    "break-word",
                }}
              >
                <Typography
                  component="span"
                  sx={{
                    color: green,
                    fontFamily: mono,
                  }}
                >
                  jorge@portfolio:
                </Typography>

                <Typography
                  component="span"
                  sx={{
                    color: blue,
                    fontFamily: mono,
                  }}
                >
                  {item.path}
                </Typography>

                <Typography
                  component="span"
                  sx={{
                    color: "#fff",
                    fontFamily: mono,
                    ml: 0.5,
                  }}
                >
                  $ {item.command}
                </Typography>
              </Box>
            ) : (
              <Box
                key={index}
                sx={{
                  mt: 0.5,
                  mb: 1,
                  whiteSpace: "pre-wrap",
                  overflowWrap:
                    "anywhere",
                  wordBreak:
                    "break-word",
                  color: muted,
                  fontFamily: mono,
                }}
              >
                {item.content}
              </Box>
            )
          )}

          {/* INPUT */}

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              display: "flex",
              alignItems: "flex-start",
              mt: 1,
              width: "100%",
            }}
          >
            <Typography
              component="span"
              sx={{
                color: green,
                fontFamily: mono,
              }}
            >
              jorge@portfolio:
            </Typography>

            <Typography
              component="span"
              sx={{
                color: blue,
                fontFamily: mono,
                ml: 0.5,
              }}
            >
              {currentPath}
            </Typography>

            <Typography
              component="span"
              sx={{
                color: "#fff",
                fontFamily: mono,
                ml: 0.5,
                mr: 0.8,
              }}
            >
              $
            </Typography>

            <Box
              component="input"
              ref={inputRef}
              value={input}
              onChange={(e) =>
                setInput(e.target.value)
              }
              onKeyDown={handleKeyDown}
              autoComplete="off"
              spellCheck="false"
              sx={{
                flex: 1,
                minWidth: 0,
                border: 0,
                outline: 0,
                bgcolor: "transparent",
                color: "#fff",
                fontFamily: mono,
                fontSize: "inherit",
                lineHeight: "inherit",
                caretColor: green,
              }}
            />
          </Box>
        </Box>

        {/* FOOTER */}

        <Box
          sx={{
            px: {
              xs: 1.5,
              sm: 2.5,
            },
            py: 1,
            display: "flex",
            alignItems: "center",
            justifyContent:
              "space-between",
            gap: 1,
            bgcolor: "#161b22",
            borderTop:
              "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <Typography
            sx={{
              minWidth: 0,
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow:
                "ellipsis",
              color:
                "rgba(255,255,255,0.4)",
              fontSize: 10,
              fontFamily: mono,
            }}
          >
            {terminal?.hints ||
              "↑ ↓ history · Tab autocomplete · Enter execute"}
          </Typography>

          <Chip
            label={
              terminal?.helpButton ||
              "Help"
            }
            size="small"
            onClick={() =>
              executeCommand("help")
            }
            sx={{
              flexShrink: 0,
              color: green,
              bgcolor:
                "rgba(126,231,135,0.08)",
              fontFamily: mono,
              fontSize: 10,
            }}
          />
        </Box>
      </Box>
    </Box>
  );
          }

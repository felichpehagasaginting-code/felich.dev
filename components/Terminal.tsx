'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { introAudio } from '@/lib/introAudio';

type Command = {
  text: string;
  output: React.ReactNode;
  path: string;
};

type FileNode = {
  type: 'file';
  content: React.ReactNode;
};

type DirectoryNode = {
  type: 'dir';
  children: Record<string, FileNode | DirectoryNode>;
};

type VFSNode = FileNode | DirectoryNode;

const VFS: Record<string, VFSNode> = {
  'about.md': {
    type: 'file',
    content: (
      <div className="space-y-1">
        <p className="text-[var(--term-text)] font-bold">Felich Pehagasa Ginting</p>
        <p className="text-[var(--term-dim)]">D4 Software Engineering Technology student (Semester 3) at Politeknik Kelapa Sawit Citra Widya Edukasi.</p>
        <p className="text-[var(--term-dim)]">Focused on intelligent AI-driven systems, flight simulation physics, and hardware diagnostics.</p>
      </div>
    )
  },
  'resume.md': {
    type: 'file',
    content: (
      <div className="space-y-2">
        <p className="text-[var(--term-text)] font-bold">[ EXPERIENCE / EDUCATION ]</p>
        <p className="text-[var(--term-dim)]">• <span className="text-[var(--term-accent)]">Politeknik Kelapa Sawit CWE</span> (2025 – Present · GPA 3.89) - D4 Teknologi Rekayasa Perangkat Lunak (BPDPKS Scholar)</p>
        <p className="text-[var(--term-dim)]">• <span className="text-[var(--term-accent)]">4tune.labs</span> (2026 – Present) - Founder &amp; Lead Engineer (Software &amp; Hardware Diagnostics)</p>
        <p className="text-[var(--term-dim)]">• <span className="text-[var(--term-accent)]">DPM Politeknik CWE — Komisi I</span> (2025 – 2026) - Student Legislator &amp; SmartPemira Lead Dev</p>
        <p className="text-[var(--term-dim)]">• <span className="text-[var(--term-accent)]">Widya Science Community</span> (2025 – 2026) - Research Dept. (Lomba Riset Sawit BPDP YOLOv8)</p>
        <p className="text-[var(--term-dim)]">• <span className="text-[var(--term-accent)]">Red Hat Student Ambassador</span> (2026) - Politeknik CWE</p>
      </div>
    )
  },
  'secret.txt': {
    type: 'file',
    content: <span className="text-[var(--warning)] italic">&quot;The best way to predict the future is to invent it.&quot; - ZhenYu</span>
  },
  'contact.md': {
    type: 'file',
    content: (
      <div className="flex flex-col gap-1">
        <span>Email: <a href="mailto:felichpehagasa@gmail.com" className="text-[var(--term-accent)] hover:underline">felichpehagasa@gmail.com</a></span>
        <span>GitHub: <a href="https://github.com/felichpehagasaginting-code" target="_blank" rel="noopener noreferrer" className="text-[var(--term-accent)] hover:underline">github.com/felichpehagasaginting-code</a></span>
        <span>Instagram: <a href="https://instagram.com/fel.comp" className="text-[var(--term-accent)] hover:underline">@fel.comp</a></span>
        <span>LinkedIn: <a href="https://www.linkedin.com/in/felich-pehagasa-ginting-b6a8a32a6/" target="_blank" rel="noopener noreferrer" className="text-[var(--term-accent)] hover:underline">Felich Ginting</a></span>
      </div>
    )
  },
  'projects': {
    type: 'dir',
    children: {
      'nusantara-skies.md': {
        type: 'file',
        content: (
          <div>
            <span className="text-[var(--term-accent)] font-bold">Nusantara Skies</span>
            <p className="text-[var(--term-dim)] mt-1">Indonesian flight simulation featuring 6-DOF aerodynamics, national airport networks, and Unity 6 / Three.js rendering.</p>
          </div>
        )
      },
      '4tune-labs.md': {
        type: 'file',
        content: (
          <div>
            <span className="text-[var(--term-accent)] font-bold">4tune.labs</span>
            <p className="text-[var(--term-dim)] mt-1">Hardware diagnostics & electronics engineering lab: board-level diagnostics, thermal profiling, micro-soldering, and power rails (VPH_PWR).</p>
          </div>
        )
      },
      'felys.md': {
        type: 'file',
        content: (
          <div>
            <span className="text-[var(--term-accent)] font-bold">Felys AI Desktop Assistant</span>
            <p className="text-[var(--term-dim)] mt-1">Autonomous multimodal desktop companion with streaming Gemini AI, SM-2 episodic memory, and local automation.</p>
          </div>
        )
      },
      'fintech.md': {
        type: 'file',
        content: (
          <div>
            <span className="text-[var(--success)] font-bold">FinTech Dashboard</span>
            <p className="text-[var(--term-dim)] mt-1">A real-time financial tracking dashboard built with Next.js and Firebase. Supports bank statement parsing and analytics.</p>
          </div>
        )
      },
      'aiml.md': {
        type: 'file',
        content: (
          <div>
            <span className="text-[var(--term-accent)] font-bold">AI/ML Platform</span>
            <p className="text-[var(--term-dim)] mt-1">A data-engineering platform for model optimization and training monitoring. Integrated with Gemini and Claude APIs.</p>
          </div>
        )
      },
      'smart-pemira.md': {
        type: 'file',
        content: (
          <div>
            <span className="text-[var(--term-accent)] font-bold">SmartPemira — Poltek CWE</span>
            <p className="text-[var(--term-dim)] mt-1">Campus e-voting system built under DPM Komisi I with verified student ballots and atomic Firestore tallying.</p>
          </div>
        )
      },
      'nettas-2026.md': {
        type: 'file',
        content: (
          <div>
            <span className="text-[var(--term-accent)] font-bold">NETTAS 2026 Collaborative Portal</span>
            <p className="text-[var(--term-dim)] mt-1">Event portal and operational hub for NETTAS 2026 national engineering &amp; tech summit.</p>
          </div>
        )
      },
      'portfolio.md': {
        type: 'file',
        content: (
          <div>
            <span className="text-[var(--term-accent)] font-bold">Felich.dev</span>
            <p className="text-[var(--term-dim)] mt-1">This website! Next.js 16 portfolio featuring Framer Motion, Lenis scroll, Three.js, Upstash Redis rate limiting, and Firebase.</p>
          </div>
        )
      }
    }
  },
  'skills': {
    type: 'dir',
    children: {
      'frontend.md': {
        type: 'file',
        content: <p className="text-[var(--term-dim)]">Next.js, React, Flutter, HTML5, CSS3, JavaScript, TypeScript, TailwindCSS, Bootstrap, Framer Motion, Vite, Redux, Zustand, GSAP, Canvas API, Three.js, MapLibre GL, Web Audio API, Svelte, React Query.</p>
      },
      'backend.md': {
        type: 'file',
        content: <p className="text-[var(--term-dim)]">Node.js, Bun, Express, Python, Go, C#, C/C++, Java, PHP, Laravel, Prisma, Sanity CMS, Rust, PyTorch, TensorFlow, tRPC.</p>
      },
      'database.md': {
        type: 'file',
        content: <p className="text-[var(--term-dim)]">SQL, PostgreSQL, MySQL, MongoDB, Firebase, Supabase, Redis.</p>
      },
      'tools.md': {
        type: 'file',
        content: <p className="text-[var(--term-dim)]">Git, GitHub, Docker, VS Code, Postman, npm, Vercel, Vitest, Playwright, Gemini AI, YOLOv8, MAX78000FTHR, Claude, Linux, Cloudflare, Langflow, Unity 6, Model Context Protocol, Hardware Diagnostics.</p>
      }
    }
  }
};

const resolveVFSPath = (pathStr: string, currentDir: string) => {
  if (pathStr === '') return { node: resolveVFSPathNode(currentDir), path: currentDir };

  let segments: string[] = [];
  if (pathStr.startsWith('~') || pathStr.startsWith('/')) {
    segments = pathStr.replace(/^~?\/+/, '').split('/').filter(Boolean);
  } else {
    const base = currentDir.replace(/^~?\/+/, '').split('/').filter(Boolean);
    segments = [...base, ...pathStr.split('/')].filter(Boolean);
  }

  const resolvedSegments: string[] = [];
  for (const seg of segments) {
    if (seg === '.') continue;
    if (seg === '..') {
      resolvedSegments.pop();
    } else {
      resolvedSegments.push(seg);
    }
  }

  let current: VFSNode = { type: 'dir', children: VFS };
  let pathString = '~';
  for (const seg of resolvedSegments) {
    if (current.type !== 'dir') return null;
    const next: VFSNode | undefined = current.children[seg];
    if (!next) return null;
    current = next;
    pathString += '/' + seg;
  }
  return { node: current, path: pathString };
};

const resolveVFSPathNode = (pathStr: string): VFSNode | null => {
  const segments = pathStr.replace(/^~?\/+/, '').split('/').filter(Boolean);
  let current: VFSNode = { type: 'dir', children: VFS };
  for (const seg of segments) {
    if (current.type !== 'dir') return null;
    const next: VFSNode | undefined = current.children[seg];
    if (!next) return null;
    current = next;
  }
  return current;
};

export default function Terminal() {
  const [input, setInput] = useState('');
  const [currentPath, setCurrentPath] = useState('~');
  const [history, setHistory] = useState<Command[]>([
    {
      text: 'whoami',
      output: 'Felich - Software Engineer, AI Enthusiast, Fullstack Developer, Open-Source Contributor.',
      path: '~'
    }
  ]);
  const [cmdHistory, setCmdHistory] = useState<string[]>(['whoami']);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const commands = [
    'help', 'whoami', 'skills', 'projects', 'contact', 'fetch', 'echo', 'date',
    'clear', 'ls', 'cat', 'matrix', 'whois', 'ai', 'socials', 'repo', 'theme',
    'cd', 'pwd', 'sudo', 'unlock-elite'
  ];

  const getSuggestion = (inputVal: string, currentDir: string): string => {
    if (!inputVal) return '';

    const trimmed = inputVal.trimStart();
    const parts = trimmed.split(/\s+/);

    if (parts.length === 1 && !trimmed.endsWith(' ')) {
      const cmdPrefix = parts[0].toLowerCase();
      const match = commands.find(c => c.startsWith(cmdPrefix));
      if (match && match !== cmdPrefix) {
        return inputVal + match.slice(cmdPrefix.length);
      }
    } else if (parts.length >= 2) {
      const cmd = parts[0].toLowerCase();
      if (cmd === 'cd' || cmd === 'cat') {
        const fullArg = trimmed.slice(cmd.length).trimStart();
        if (!fullArg) {
          const resolved = resolveVFSPath('', currentDir);
          if (resolved && resolved.node && resolved.node.type === 'dir') {
            const keys = Object.keys(resolved.node.children);
            if (keys.length > 0) {
              return inputVal + keys[0];
            }
          }
          return '';
        }

        const lastSlashIdx = fullArg.lastIndexOf('/');
        let dirPart = '';
        let filePrefix = fullArg;
        if (lastSlashIdx !== -1) {
          dirPart = fullArg.slice(0, lastSlashIdx + 1);
          filePrefix = fullArg.slice(lastSlashIdx + 1);
        }

        const resolved = resolveVFSPath(dirPart, currentDir);
        if (resolved && resolved.node && resolved.node.type === 'dir') {
          const match = Object.keys(resolved.node.children).find(k =>
            k.toLowerCase().startsWith(filePrefix.toLowerCase())
          );
          if (match && match.toLowerCase() !== filePrefix.toLowerCase()) {
            return inputVal + match.slice(filePrefix.length);
          }
        }
      }
    }
    return '';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const nextIndex = historyIndex + 1;
      if (nextIndex < cmdHistory.length) {
        setHistoryIndex(nextIndex);
        setInput(cmdHistory[cmdHistory.length - 1 - nextIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = historyIndex - 1;
      if (nextIndex >= 0) {
        setHistoryIndex(nextIndex);
        setInput(cmdHistory[cmdHistory.length - 1 - nextIndex]);
      } else {
        setHistoryIndex(-1);
        setInput('');
      }
    } else if (e.key === 'Tab' || e.key === 'ArrowRight') {
      const suggestion = getSuggestion(input, currentPath);
      if (suggestion) {
        e.preventDefault();
        introAudio.playTick(0.8);
        setInput(suggestion);
      } else if (e.key === 'Tab') {
        e.preventDefault();
      }
    }
  };

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    introAudio.playTick(1.0);
    const fullCmd = input.trim();
    const cmdParts = fullCmd.split(' ');
    const cmd = cmdParts[0].toLowerCase();
    const args = cmdParts.slice(1);
    let output: React.ReactNode = '';

    setCmdHistory([...cmdHistory, fullCmd]);
    setHistoryIndex(-1);

    switch (cmd) {
      case 'help':
        output = (
          <div className="flex flex-col gap-2 text-[var(--term-dim)]">
            <div className="text-[var(--term-text)] font-bold border-b border-[var(--term-border)] pb-1 flex justify-between items-center">
              <span>SYSTEM DOCUMENTATION (v2.6)</span>
              <span className="text-[10px] text-[var(--term-dim)] font-normal">felich.dev/help</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
              <div className="flex flex-col">
                <span className="text-primary font-bold mt-2 mb-1 underline">Core Commands</span>
                <span className="text-[var(--term-accent)]">whoami  <span className="text-[var(--term-dim)]">- Identity summary</span></span>
                <span className="text-[var(--term-accent)]">skills  <span className="text-[var(--term-dim)]">- Technical stack overview</span></span>
                <span className="text-[var(--term-accent)]">projects<span className="text-[var(--term-dim)]">- Featured work overview</span></span>
                <span className="text-[var(--term-accent)]">socials <span className="text-[var(--term-dim)]">- Digital presence</span></span>
                <span className="text-[var(--term-accent)]">contact <span className="text-[var(--term-dim)]">- Communication info</span></span>
              </div>

              <div className="flex flex-col">
                <span className="text-primary font-bold mt-2 mb-1 underline">File System</span>
                <span className="text-[var(--term-accent)]">ls      <span className="text-[var(--term-dim)]">- List directory contents</span></span>
                <span className="text-[var(--term-accent)]">cd &lt;dir&gt;<span className="text-[var(--term-dim)]">- Change active directory</span></span>
                <span className="text-[var(--term-accent)]">cat &lt;file&gt;<span className="text-[var(--term-dim)]">- Read content of a file</span></span>
                <span className="text-[var(--term-accent)]">pwd     <span className="text-[var(--term-dim)]">- Show current directory path</span></span>
                <span className="text-[var(--term-accent)]">clear   <span className="text-[var(--term-dim)]">- Flush terminal history</span></span>
              </div>

              <div className="flex flex-col">
                <span className="text-primary font-bold mt-2 mb-1 underline">Intelligence</span>
                <span className="text-[var(--term-accent)]">ai      <span className="text-[var(--term-dim)]">- Gemini Insight</span></span>
                <span className="text-[var(--term-accent)]">matrix  <span className="text-[var(--term-dim)]">- Decrypt reality</span></span>
                <span className="text-[var(--term-accent)]">whois   <span className="text-[var(--term-dim)]">- Domain lookup</span></span>
              </div>

              <div className="flex flex-col">
                <span className="text-primary font-bold mt-2 mb-1 underline">Utilities</span>
                <span className="text-[var(--term-accent)]">fetch   <span className="text-[var(--term-dim)]">- System overview fetch</span></span>
                <span className="text-[var(--term-accent)]">date    <span className="text-[var(--term-dim)]">- Runtime clock</span></span>
                <span className="text-[var(--term-accent)]">echo    <span className="text-[var(--term-dim)]">- Output argument string</span></span>
                <span className="text-[var(--term-accent)]">sudo    <span className="text-[var(--term-dim)]">- Elevated access</span></span>
              </div>
            </div>

            <div className="mt-2 p-2 bg-[var(--bg-muted)] rounded border border-[var(--term-border)] text-[10px]">
              <span className="text-[var(--warning)] font-bold">PRO TIP:</span> Type prefix & use <kbd className="text-[var(--term-text)] px-1 bg-[var(--bg-surface)] rounded">Tab</kbd> or <kbd className="text-[var(--term-text)] px-1 bg-[var(--bg-surface)] rounded">→</kbd> for autocomplete.
            </div>
          </div>
        );
        break;
      case 'socials':
        output = (
          <div className="flex flex-col gap-1">
            <span className="text-[var(--term-accent)]">Instagram: <a href="https://instagram.com/fel.comp" className="underline">@fel.comp</a></span>
            <span className="text-[var(--term-accent)]">LinkedIn: <a href="https://www.linkedin.com/in/felich-pehagasa-ginting-b6a8a32a6/" target="_blank" rel="noopener noreferrer" className="underline">Felich Ginting</a></span>
          </div>
        );
        break;
      case 'repo':
        output = (
          <div className="flex items-center gap-2">
            <span className="text-[var(--term-accent)]">Git Repository:</span>
            <a href="https://github.com/felichpehagasaginting-code/felich.dev" target="_blank" rel="noopener noreferrer" className="text-[var(--term-accent)] underline">felichpehagasaginting-code/felich.dev</a>
          </div>
        );
        break;
      case 'theme':
        output = (
          <div className="flex flex-col gap-1">
            <span className="text-[var(--term-accent)] font-bold">[ SYSTEM THEMES ]</span>
            <span>1. <span className="text-[var(--term-text)] font-bold">Noir Silver</span> (Default · Graphite Silver)</span>
            <span>2. <span className="text-[var(--term-accent)]">Vanilla</span> (Light Cream)</span>
            <span>3. <span className="text-[var(--term-accent)]">Lavender</span> (Soft Purple)</span>
            <span className="text-[10px] mt-1 opacity-70">Use the UI toggle to switch instantly.</span>
          </div>
        );
        break;
      case 'unlock-elite':
        output = (
          <div className="text-primary font-black animate-pulse">
            [!] ACCESS GRANTED. ELITE PROTOCOLS INITIALIZED. 🏆
            <div className="text-[10px] text-[var(--term-dim)] mt-1 font-mono">
              You&apos;ve discovered the hidden layer of felich.dev.
              The system is now running at 110% capacity.
            </div>
          </div>
        );
        break;
      case 'ls':
        const lsResolved = resolveVFSPath(args[0] || '', currentPath);
        if (lsResolved && lsResolved.node && lsResolved.node.type === 'dir') {
          output = (
            <div className="flex flex-wrap gap-4 font-bold">
              {Object.entries(lsResolved.node.children).map(([name, node]) => (
                <span
                  key={name}
                  className={node.type === 'dir' ? 'text-[var(--term-accent)]' : 'text-[var(--term-text)]'}
                >
                  {name}{node.type === 'dir' ? '/' : ''}
                </span>
              ))}
            </div>
          );
        } else {
          output = `ls: ${args[0] || ''}: No such directory`;
        }
        break;
      case 'cd':
        const targetPath = args[0] || '~';
        const cdResolved = resolveVFSPath(targetPath, currentPath);
        if (cdResolved && cdResolved.node) {
          if (cdResolved.node.type === 'dir') {
            setCurrentPath(cdResolved.path);
            output = '';
          } else {
            output = `cd: not a directory: ${targetPath}`;
          }
        } else {
          output = `cd: no such file or directory: ${targetPath}`;
        }
        break;
      case 'cat':
        if (!args[0]) {
          output = 'cat: no file specified';
        } else {
          const catResolved = resolveVFSPath(args[0], currentPath);
          if (catResolved && catResolved.node) {
            if (catResolved.node.type === 'file') {
              output = catResolved.node.content;
            } else {
              output = `cat: ${args[0]}: Is a directory`;
            }
          } else {
            output = `cat: ${args[0]}: No such file or directory`;
          }
        }
        break;
      case 'pwd':
        output = currentPath;
        break;
      case 'ai':
        const insights = [
          "Gemini says: Your current stack is optimal for high-scale applications.",
          "Gemini says: Consider optimizing your 3D assets for mobile performance.",
          "Gemini says: Next.js 14 Server Actions are the future of data mutation.",
          "Gemini says: Don't forget to implement proper error boundaries in your React components."
        ];
        output = (
          <div className="text-[var(--term-accent)]">
            <div className="italic mb-1 opacity-70">Connecting to Gemini API...</div>
            <div className="font-bold">「 {insights[Math.floor(Math.random() * insights.length)]} 」</div>
          </div>
        );
        break;
      case 'matrix':
        output = (
          <div className="text-[var(--success)] font-mono text-[10px] leading-tight animate-pulse space-y-1">
            <div className="text-[var(--term-text)] mb-2 font-bold">[!] VIRTUAL REALITY INTERFACE INITIALIZED</div>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="opacity-80">
                {Array.from({ length: 40 }).map(() => (Math.random() > 0.5 ? '1' : '0')).join('')}
              </div>
            ))}
            <div className="text-[var(--term-text)] mt-2 animate-bounce">Wake up, Neo... The matrix has you.</div>
          </div>
        );
        break;
      case 'whois':
        output = 'Domain: felich.dev | Registered to: Felich P. Ginting | Location: Indonesia';
        break;
      case 'whoami':
        output = 'Felich - Software Engineer, AI Enthusiast, Fullstack Developer, Open-Source Contributor.';
        break;
      case 'skills':
        output = (
          <div className="space-y-1">
            <p>technical stack directory. Explore with:</p>
            <p className="text-[var(--term-accent)]">cd skills</p>
            <p className="text-[var(--term-accent)]">ls</p>
            <p className="text-[var(--term-accent)]">cat frontend.md</p>
          </div>
        );
        break;
      case 'projects':
        output = (
          <div className="space-y-1">
            <p>featured work directory. Explore with:</p>
            <p className="text-[var(--term-accent)]">cd projects</p>
            <p className="text-[var(--term-accent)]">ls</p>
            <p className="text-[var(--term-accent)]">cat fintech.md</p>
          </div>
        );
        break;
      case 'contact':
        output = (
          <div className="space-y-1">
            <p>technical contact info. Explore with:</p>
            <p className="text-[var(--term-accent)]">cat contact.md</p>
          </div>
        );
        break;
      case 'date':
        output = new Date().toString();
        break;
      case 'fetch':
        output = (
          <div className="flex gap-6 items-start py-1">
            <div className="text-primary font-bold hidden sm:block whitespace-pre leading-[1.1]">
              {`
    ──────┐
    │ ┌───┘
    │ └───┐
    │ ┌───┘
    │ │
    └─┘
              `}
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-primary font-black uppercase tracking-wider">felich@portfolio</span>
                <span className="text-[var(--term-dim)]">|</span>
                <span className="text-[var(--term-dim)] text-[10px]">v2.6.0-stable</span>
              </div>
              <div className="h-[1px] w-full bg-gradient-to-r from-primary/50 to-transparent mb-2" />

              <div className="grid grid-cols-[85px_1fr] gap-x-2 text-[11px] sm:text-xs">
                <span className="text-[var(--term-dim)] uppercase font-bold tracking-tighter">OS</span>
                <span className="text-[var(--term-text)] font-medium">LiquidOS (Next.js 16 App Router)</span>

                <span className="text-[var(--term-dim)] uppercase font-bold tracking-tighter">HOST</span>
                <span className="text-[var(--term-text)]">Felich-Workstation-Pro</span>

                <span className="text-[var(--term-dim)] uppercase font-bold tracking-tighter">KERNEL</span>
                <span className="text-[var(--term-text)]">React-Server-Edge</span>

                <span className="text-[var(--term-dim)] uppercase font-bold tracking-tighter">UPTIME</span>
                <span className="text-[var(--term-text)]">∞ (Digital Immortality)</span>

                <span className="text-[var(--term-dim)] uppercase font-bold tracking-tighter">SHELL</span>
                <span className="text-[var(--term-text)]">zsh-antigravity 5.9</span>

                <span className="text-[var(--term-dim)] uppercase font-bold tracking-tighter">THEME</span>
                <span className="text-primary font-semibold">Noir Silver</span>

                <span className="text-[var(--term-dim)] uppercase font-bold tracking-tighter">MEMORY</span>
                <span className="text-[var(--term-text)]">Cloud-Sync Enabled</span>
              </div>

              <div className="flex gap-1.5 mt-3">
                {[
                  'bg-[#FF5F57]', 'bg-[#FEBC2E]', 'bg-[#28C840]',
                  'bg-[#3B82F6]', 'bg-[#8B5CF6]', 'bg-[#EC4899]'
                ].map((bg, idx) => (
                  <div
                    key={idx}
                    className={`w-3.5 h-3.5 rounded-full ${bg} shadow-lg border border-[var(--term-border)]`}
                  />
                ))}
              </div>
            </div>
          </div>
        );
        break;
      case 'clear':
        setHistory([]);
        setInput('');
        return;
      case 'sudo':
        if (args[0] === 'rm' && args[1] === '-rf' && args[2] === '/') {
          output = <span className="text-[var(--danger)]">Critical Error: System protection prevents absolute destruction. 🛡️</span>;
        } else {
          output = <span className="text-[var(--warning)]">Permission denied. Password for &apos;felich&apos; is encrypted with 256-bit AES.</span>;
        }
        break;
      default:
        if (cmd.startsWith('echo')) {
          output = args.join(' ');
        } else {
          output = <span className="text-[var(--danger)]">Command not found: {cmd}. Type &apos;help&apos; for available commands.</span>;
        }
    }

    setHistory([...history, { text: fullCmd, output, path: currentPath }]);
    setInput('');
  };

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto scroll to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [history]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="w-full max-w-2xl mx-auto rounded-xl overflow-hidden border border-[var(--term-border)] bg-[var(--term-bg)] backdrop-blur-xl shadow-2xl font-mono text-xs sm:text-sm"
    >
      {/* Terminal Header - Apple Style */}
      <div className="bg-[var(--term-header)] backdrop-blur-md px-4 py-2 flex items-center justify-between border-b border-[var(--term-border)] select-none h-10">
        <div className="flex gap-2 w-16">
          <div className="group relative w-3 h-3 rounded-full bg-[#FF5F57] border border-[#E0443E] cursor-pointer active:scale-95 transition-all">
            <span className="absolute inset-0 flex items-center justify-center text-[8px] text-black/40 opacity-0 group-hover:opacity-100">✕</span>
          </div>
          <div className="group relative w-3 h-3 rounded-full bg-[#FEBC2E] border border-[#D89F24] cursor-pointer active:scale-95 transition-all">
            <span className="absolute inset-0 flex items-center justify-center text-[8px] text-black/40 opacity-0 group-hover:opacity-100">−</span>
          </div>
          <div className="group relative w-3 h-3 rounded-full bg-[#28C840] border border-[#24AA35] cursor-pointer active:scale-95 transition-all">
            <span className="absolute inset-0 flex items-center justify-center text-[8px] text-black/40 opacity-0 group-hover:opacity-100">⤢</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[var(--term-dim)] font-medium text-[11px]">
          <svg className="w-3.5 h-3.5 text-[var(--term-accent)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <span className="opacity-80">guest — felich — zsh — 80×24</span>
        </div>

        <div className="w-16 hidden sm:block"></div>
      </div>

      {/* Terminal Body */}
      <div
        ref={containerRef}
        data-lenis-prevent
        className="p-5 h-80 overflow-y-auto scrollbar-hide text-[var(--term-text)] relative overscroll-contain"
        onClick={() => inputRef.current?.focus()}
      >
        {/* Subtle Scanline Effect */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] z-10 bg-[length:100%_2px,3px_100%] opacity-20" />

        <div className="mb-4 text-[var(--term-dim)] text-[11px] font-mono leading-relaxed">
          Last login: {mounted ? new Date().toDateString() : '---'} on ttys001
          <br />
          <span className="text-primary/70">Welcome to Felich Interactive Shell (zsh)</span>
        </div>

        {history.map((cmd, i) => (
          <div key={i} className="mb-4 relative z-20">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[var(--term-accent)] font-bold">➜</span>
              <span className="text-[var(--term-accent)] font-bold">{cmd.path}</span>
              <span className="text-[var(--term-text)] ml-1">{cmd.text}</span>
            </div>
            <div className="pl-5 text-[var(--term-dim)] border-l border-[var(--term-border)] ml-[7px] py-1">
              {cmd.output}
            </div>
          </div>
        ))}

        <form onSubmit={handleCommand} className="flex items-center gap-2 relative z-20 pb-8">
          <span className="text-[var(--term-accent)] font-bold animate-pulse">➜</span>
          <span className="text-[var(--term-accent)] font-bold">{currentPath}</span>
          <div className="relative flex-1 ml-1 h-[18px] flex items-center">
            {/* Visual autocomplete ghost text overlay */}
            <div className="absolute inset-y-0 left-0 w-full pointer-events-none flex items-center font-mono whitespace-pre text-xs sm:text-sm select-none">
              <span className="text-[var(--term-text)]">{input}</span>
              <span className="text-[var(--term-dim)]/70">{getSuggestion(input, currentPath).slice(input.length)}</span>
            </div>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
              }}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent outline-none text-transparent border-none focus:ring-0 p-0 caret-transparent font-mono select-none text-xs sm:text-sm"
              autoComplete="off"
              spellCheck="false"
              aria-label="Terminal Input"
              title="Terminal Input"
              placeholder="Enter command..."
            />
            {/* macOS Style Bar Cursor */}
            <motion.div
              animate={{ opacity: [1, 1, 0, 0] }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear", times: [0, 0.5, 0.5, 1] }}
              className="absolute top-0 w-2 h-[18px] bg-primary/60"
              style={{ left: `${input.length}ch` }}
            />
          </div>
        </form>
      </div>
    </motion.div>
  );
}

'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, ExternalLink, Award } from 'lucide-react';
import Link from 'next/link';
import { introAudio } from '@/lib/introAudio';

interface TimelineEvent {
  type: 'leadership' | 'education';
  year: string;
  title: string;
  subtitle: string;
  location: string;
  period: string;
  description: string;
  tags?: string[];
  link?: string;
}

const timelineData: TimelineEvent[] = [
  {
    type: 'leadership',
    year: '2026',
    title: '4tune.labs — Founder & Lead Engineer',
    subtitle: 'Software Engineering & Hardware Diagnostics Venture',
    location: 'Bekasi / Remote',
    period: '2026 – Present',
    description:
      'Founded an independent engineering studio delivering zero-middleman full-stack Next.js platforms, AI integrations, and board-level laptop/smartphone hardware repair.',
    tags: ['Venture Studio', 'Next.js', 'AI Integration', 'Micro-soldering'],
    link: '/projects?slug=4tune-labs',
  },
  {
    type: 'leadership',
    year: '2026',
    title: 'Dewan Perwakilan Mahasiswa (DPM) — Komisi I',
    subtitle: 'Student Legislator & Lead Engineer (SmartPemira)',
    location: 'Politeknik CWE',
    period: '2025 – 2026',
    description:
      'Served on Legislative Commission I overseeing campus governance regulations and architected SmartPemira-PoltekCWE, an end-to-end digital e-voting platform for student elections.',
    tags: ['Governance', 'SmartPemira', 'TypeScript', 'Firestore'],
    link: '/projects?slug=smart-pemira',
  },
  {
    type: 'leadership',
    year: '2026',
    title: 'NETTAS 2026 — Talkshow Moderator & Event Division',
    subtitle: 'National Engineering & Tech Summit',
    location: 'Politeknik CWE',
    period: '2026',
    description:
      'Moderated national-scale technical talkshow sessions, coordinated event operations, and built the NETTAS 2026 Collaborative Portal.',
    tags: ['Public Speaking', 'Event Operations', 'Collaborative Portal'],
    link: '/projects?slug=nettas-2026',
  },
  {
    type: 'leadership',
    year: '2026',
    title: 'Sekolah Legislatif Nasional — Cobra Team Leader',
    subtitle: 'Ketua Tim Delegasi (DPM UMJ & DPD RI)',
    location: 'National Level',
    period: '2026',
    description:
      'Led the Cobra delegation team in national parliamentary simulations, legislative drafting workshops, and constitutional policy debates hosted by DPM UMJ and DPD RI.',
    tags: ['Legislative Drafting', 'Delegation Lead', 'Policy Debate'],
  },
  {
    type: 'leadership',
    year: '2026',
    title: 'Sekolah Legislatif 2026 — Koordinator Acara',
    subtitle: 'Event Coordinator',
    location: 'Politeknik CWE',
    period: '2026',
    description:
      'Directed end-to-end rundown, speaker curation, and parliamentary simulation sessions for campus legislative cadre training.',
    tags: ['Event Leadership', 'Cadre Training', 'Governance'],
  },
  {
    type: 'leadership',
    year: '2025',
    title: 'Widya Science Community — Dept. Riset & Pengembangan',
    subtitle: 'Research & Development Member',
    location: 'Politeknik CWE',
    period: '2025 – 2026',
    description:
      'Selected proposer for Lomba Riset Sawit BPDP 2026 (Edge-Vision YOLOv8 & MAX78000FTHR FFB Maturity Grading) and 3rd Place winner in Battle of the Brain 2025.',
    tags: ['Edge AI', 'YOLOv8', 'MAX78000FTHR', 'Agri-Tech Research'],
  },
  {
    type: 'education',
    year: '2025',
    title: 'Politeknik Kelapa Sawit Citra Widya Edukasi',
    subtitle: 'D4 Teknologi Rekayasa Perangkat Lunak (TRPL) — GPA 3.89',
    location: 'Bekasi, Indonesia',
    period: '2025 – Present',
    description:
      'Full scholarship recipient of Beasiswa SDM Sawit BPDPKS. Focused on software architecture, Edge AI computer vision, and full-stack systems engineering.',
    tags: ['BPDPKS Scholar', 'GPA 3.89', 'Red Hat Student Ambassador'],
  },
  {
    type: 'education',
    year: '2022',
    title: 'SMA Negeri 13 Medan',
    subtitle: 'Mathematics & Natural Sciences (MIPA) & OSIS (2023)',
    location: 'Medan, Indonesia',
    period: '2022 – 2025',
    description:
      'Silver Medalist in OSN Mathematics (2022) and active member of OSIS SMA Negeri 13 Medan (2023), organizing student academic and leadership initiatives.',
    tags: ['OSN Silver Medal', 'OSIS 2023', 'MIPA'],
  },
];

export default function CareerTimeline() {
  const [filterType, setFilterType] = useState<'all' | 'leadership' | 'education'>('all');

  const filteredEvents = timelineData.filter((event) => {
    if (filterType === 'all') return true;
    return event.type === filterType;
  });

  return (
    <div className="space-y-8">
      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => {
            introAudio.playTick(1.0);
            setFilterType('all');
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
            filterType === 'all'
              ? 'bg-[var(--brand)] text-[var(--brand-contrast)] font-bold shadow-xs'
              : 'bg-[var(--bg-muted)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-default)]'
          }`}
        >
          All Milestones ({timelineData.length})
        </button>
        <button
          onClick={() => {
            introAudio.playTick(1.0);
            setFilterType('leadership');
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
            filterType === 'leadership'
              ? 'bg-[var(--brand)] text-[var(--brand-contrast)] font-bold shadow-xs'
              : 'bg-[var(--bg-muted)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-default)]'
          }`}
        >
          🏛️ Leadership &amp; Ventures ({timelineData.filter((e) => e.type === 'leadership').length})
        </button>
        <button
          onClick={() => {
            introAudio.playTick(1.0);
            setFilterType('education');
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
            filterType === 'education'
              ? 'bg-[var(--brand)] text-[var(--brand-contrast)] font-bold shadow-xs'
              : 'bg-[var(--bg-muted)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-default)]'
          }`}
        >
          🎓 Education &amp; Degree ({timelineData.filter((e) => e.type === 'education').length})
        </button>
      </div>

      {/* Timeline List */}
      <div className="relative pl-6 md:pl-8 border-l border-[var(--border-default)] space-y-8">
        <AnimatePresence mode="popLayout">
          {filteredEvents.map((event, index) => {
            const isInternal = event.link?.startsWith('/');

            return (
              <motion.div
                key={event.title}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="relative group"
              >
                {/* Dot */}
                <div className="absolute -left-[31px] md:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-[var(--bg-surface)] border-2 border-[var(--brand)] flex items-center justify-center shadow-xs text-[var(--brand)] group-hover:scale-110 transition-transform">
                  {event.type === 'education' ? (
                    <GraduationCap className="w-3 h-3" />
                  ) : (
                    <Award className="w-3 h-3" />
                  )}
                </div>

                {/* Card Container */}
                <div className="p-5 md:p-6 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--brand)] hover:shadow-md transition-all space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-[var(--brand-bg)] text-[var(--brand)] uppercase tracking-wider">
                        {event.period}
                      </span>
                      <span className="text-xs font-mono text-[var(--text-muted)]">
                        {event.location}
                      </span>
                    </div>

                    {event.link &&
                      (isInternal ? (
                        <Link
                          href={event.link}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline"
                        >
                          <span>Related Project</span>
                          <ExternalLink size={12} />
                        </Link>
                      ) : (
                        <a
                          href={event.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline"
                        >
                          <span>Explore</span>
                          <ExternalLink size={12} />
                        </a>
                      ))}
                  </div>

                  <div>
                    <h3 className="text-base md:text-lg font-bold text-[var(--text-primary)]">
                      {event.title}
                    </h3>
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      {event.subtitle}
                    </p>
                  </div>

                  <p className="text-xs md:text-sm text-[var(--text-muted)] leading-relaxed">
                    {event.description}
                  </p>

                  {event.tags && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {event.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 text-[10px] font-mono rounded bg-[var(--bg-muted)] text-[var(--text-muted)] border border-[var(--border-default)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

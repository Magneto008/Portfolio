"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { CategoryColor, IconName, PortfolioData, ProjectItem } from "@/data/portfolio";
import { BadgeIcon } from "@/components/Icons";

interface SearchEntry {
  type: "PROJECT" | "SECTION";
  title: string;
  subtitle: string;
  cat: CategoryColor;
  icon: IconName;
  keywords: string;
  projectId?: string;
  target?: string;
}

interface SearchModalProps {
  isOpen: boolean;
  data: PortfolioData;
  onClose: () => void;
  onOpenProject: (projectId: string) => void;
  onJumpToTarget: (selector: string) => void;
}

export function SearchModal({
  isOpen,
  data,
  onClose,
  onOpenProject,
  onJumpToTarget
}: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const catalog = useMemo<SearchEntry[]>(() => {
    const projectEntries: SearchEntry[] = data.projects.map((p) => {
      const cat = data.categories.find((c) => c.id === p.categoryId) ?? data.categories[0];
      return {
        type: "PROJECT",
        title: p.title,
        subtitle: `${p.stack.join(" · ")} — ${p.summary}`,
        cat: cat.cat,
        icon: cat.icon,
        keywords: `${p.title} ${p.summary} ${p.stack.join(" ")} ${cat.title}`.toLowerCase(),
        projectId: p.id
      };
    });

    const sectionEntries: SearchEntry[] = [
      {
        type: "SECTION",
        title: "Core Capabilities",
        subtitle: "Quick jump overview",
        cat: "yellow",
        icon: "bolt",
        target: "#quick-heading",
        keywords: "core capabilities quick jump overview"
      },
      {
        type: "SECTION",
        title: "Technical Skills & Toolchain",
        subtitle: "STM32, ESP32, Embedded C, Linux, Protocols",
        cat: "orange",
        icon: "code",
        target: "#skills",
        keywords: "technical skills toolchain stm32 esp32 embedded c linux protocols"
      },
      {
        type: "SECTION",
        title: "Experience — Digiklug Solutions",
        subtitle: "Software Development Intern (Dec 2025 – Feb 2026)",
        cat: "mint",
        icon: "briefcase",
        target: "#experience",
        keywords: "experience digiklug solutions software development intern"
      },
      {
        type: "SECTION",
        title: "Education — CDAC & B.E. E&TC",
        subtitle: "PG-DESD Bangalore, B.E. & Diploma Ratnagiri",
        cat: "career",
        icon: "graduation",
        target: "#education",
        keywords: "education cdac bangalore pg-desd be diploma ratnagiri"
      },
      {
        type: "SECTION",
        title: "Engineering Focus",
        subtitle: "Hardware-software problem solving",
        cat: "acid",
        icon: "shield",
        target: "#about",
        keywords: "engineering focus philosophy overview"
      },
      {
        type: "SECTION",
        title: "Contact & Links",
        subtitle: "Email, Phone, GitHub, LinkedIn, Resume",
        cat: "cyan",
        icon: "mail",
        target: "#contact",
        keywords: "contact links email phone github linkedin resume"
      }
    ];

    return [...projectEntries, ...sectionEntries];
  }, [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? catalog.filter((item) => item.keywords.includes(q)) : catalog;
  }, [catalog, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIdx(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  function selectEntry(entry: SearchEntry | undefined) {
    if (!entry) return;
    onClose();
    if (entry.projectId) {
      onOpenProject(entry.projectId);
    } else if (entry.target) {
      onJumpToTarget(entry.target);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!filtered.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((prev) => (prev + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      selectEntry(filtered[selectedIdx]);
    }
  }

  return (
    <div
      id="search-modal"
      className={`modal-overlay ${isOpen ? "is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box">
        <div className="modal-head">
          <span id="search-modal-title" className="mono-label">
            SEARCH PORTFOLIO
          </span>
          <button id="search-close-btn" className="modal-close" type="button" aria-label="Close search" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="search-input-wrap">
          <input
            ref={inputRef}
            id="search-input"
            className="search-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search projects, skills, or sections..."
            autoComplete="off"
          />
        </div>
        <div id="search-results" className="search-results">
          {filtered.length === 0 ? (
            <div className="workspace-empty">
              No matches for &ldquo;{query}&rdquo;. Try &ldquo;ESP32&rdquo;, &ldquo;STM32&rdquo;, &ldquo;Linux&rdquo;, or &ldquo;PostgreSQL&rdquo;.
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={`${item.type}-${item.title}`}
                type="button"
                className={`search-row ${idx === selectedIdx ? "is-selected" : ""}`}
                onClick={() => selectEntry(item)}
              >
                <span className="search-row-left">
                  <span className="cat-badge cat-badge--sm" data-cat={item.cat}>
                    <BadgeIcon name={item.icon} />
                  </span>
                  <span className="search-row-text">
                    <div className="search-row-title">{item.title}</div>
                    <div className="search-row-sub">{item.subtitle}</div>
                  </span>
                </span>
                <span className="mono-label search-row-type">{item.type}</span>
              </button>
            ))
          )}
        </div>
        <div className="modal-foot">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> Navigate
          </span>
          <span>
            <kbd>Enter</kbd> Open
          </span>
          <span>
            <kbd>Esc</kbd> Close
          </span>
        </div>
      </div>
    </div>
  );
}

interface ProjectModalProps {
  project: ProjectItem | null;
  data: PortfolioData;
  isBookmarked: boolean;
  onClose: () => void;
  onToggleBookmark: (projectId: string) => void;
}

export function ProjectModal({
  project,
  data,
  isBookmarked,
  onClose,
  onToggleBookmark
}: ProjectModalProps) {
  const cat = project ? data.categories.find((c) => c.id === project.categoryId) ?? data.categories[0] : null;

  return (
    <div
      id="project-modal"
      className={`modal-overlay ${project ? "is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box modal-box--wide">
        <div className="modal-head">
          <span id="pm-kicker" className="mono-label">
            {project && cat ? `${cat.title.toUpperCase()} · ${project.meta}` : "PROJECT CASE STUDY"}
          </span>
          <button id="pm-close-btn" className="modal-close" type="button" aria-label="Close project modal" onClick={onClose}>
            ×
          </button>
        </div>
        {project && cat ? (
          <div className="project-modal-body" id="pm-body">
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
              <div>
                <h2 id="pm-title" className="project-modal-title">
                  {project.title}
                </h2>
                <p style={{ margin: "6px 0 0", color: "var(--ink-2)", fontSize: 15 }}>{project.summary}</p>
              </div>
              <span className="pill pill--cat" data-cat={cat.cat}>
                {cat.title}
              </span>
            </div>

            <div className="project-metrics">
              {project.metrics.map((m) => (
                <div key={m.label} className="metric-box">
                  <div className="mono-label">{m.label}</div>
                  <div className="metric-val">{m.value}</div>
                </div>
              ))}
            </div>

            <div>
              <div className="mono-label" style={{ marginBottom: 6 }}>
                ENGINEERING NOTES
              </div>
              <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: "var(--ink-2)" }}>{project.details}</p>
            </div>

            <div>
              <div className="mono-label" style={{ marginBottom: 8 }}>
                TECH STACK
              </div>
              <div className="skill-pills">
                {project.stack.map((t) => (
                  <span key={t} className="skill-pill">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, paddingTop: 8, borderTop: "1.5px solid var(--line-soft)" }}>
              <Link href={`/projects/${project.slug}`} className="btn btn--yellow" onClick={onClose}>
                Full Page Case Study ↗
              </Link>
              <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn">
                Source Code ↗
              </a>
              <button type="button" className="btn" id="pm-bookmark-btn" onClick={() => onToggleBookmark(project.id)}>
                {isBookmarked ? "★ Bookmarked" : "☆ Bookmark"}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

interface ResumeModalProps {
  isOpen: boolean;
  data: PortfolioData;
  onClose: () => void;
  onCopyEmail: () => void;
  onDownloadResume: () => void;
}

export function ResumeModal({
  isOpen,
  data,
  onClose,
  onCopyEmail,
  onDownloadResume
}: ResumeModalProps) {
  const { profile, experience, projects, education, skills } = data;

  return (
    <div
      id="resume-modal"
      className={`modal-overlay ${isOpen ? "is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box modal-box--wide">
        <div className="modal-head">
          <span id="rm-title" className="mono-label">
            RESUME / CURRICULUM VITAE
          </span>
          <button id="rm-close-btn" className="modal-close" type="button" aria-label="Close resume modal" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="project-modal-body" id="rm-body">
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <h2 className="project-modal-title">{profile.name}</h2>
              <p style={{ margin: "6px 0 0", color: "var(--ink-2)", fontWeight: 600 }}>
                {profile.role} · {profile.location}
              </p>
              <p style={{ margin: "4px 0 0", color: "var(--ink-3)", fontSize: 13 }}>
                {profile.email} · {profile.phone}
              </p>
            </div>
            <span className="pill pill--mint">{profile.availabilityPill}</span>
          </div>

          <div>
            <div className="mono-label" style={{ marginBottom: 6 }}>
              PROFESSIONAL SUMMARY
            </div>
            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: "var(--ink-2)" }}>{profile.lead}</p>
          </div>

          <div>
            <div className="mono-label" style={{ marginBottom: 8 }}>
              EXPERIENCE
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {experience.map((e) => (
                <div key={`${e.role}-${e.company}`} className="metric-box">
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6, marginBottom: 4 }}>
                    <strong>
                      {e.role} · {e.company}
                    </strong>
                    <span className="mono-label">{e.period}</span>
                  </div>
                  <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>{e.summary}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mono-label" style={{ marginBottom: 8 }}>
              KEY PROJECTS
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {projects.slice(0, 2).map((p) => (
                <div key={p.id} className="metric-box">
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6, marginBottom: 4 }}>
                    <strong>{p.title}</strong>
                    <span className="mono-label">{p.meta}</span>
                  </div>
                  <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>{p.details}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mono-label" style={{ marginBottom: 8 }}>
              EDUCATION
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {education.map((ed) => (
                <div key={ed.degree} className="metric-box">
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
                    <strong>{ed.degree}</strong>
                    <span className="mono-label">{ed.period}</span>
                  </div>
                  <div style={{ fontSize: 13, color: "var(--ink-2)" }}>{ed.school}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mono-label" style={{ marginBottom: 8 }}>
              TECHNICAL SKILLS
            </div>
            <div className="skill-pills">
              {skills
                .flatMap((s) => s.items)
                .slice(0, 18)
                .map((item) => (
                  <span key={item} className="skill-pill">
                    {item}
                  </span>
                ))}
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, paddingTop: 8, borderTop: "1.5px solid var(--line-soft)" }}>
            <a
              href={profile.resumeFile}
              download={profile.resumeFileName}
              className="btn btn--yellow"
              id="rm-print-btn"
              onClick={onDownloadResume}
            >
              Download Resume (PDF) ↓
            </a>
            <button type="button" className="btn" id="rm-copy-email" onClick={onCopyEmail}>
              Copy Email
            </button>
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn">
              GitHub ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

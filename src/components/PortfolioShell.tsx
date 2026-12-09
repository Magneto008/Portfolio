"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PortfolioData, ProjectItem } from "@/data/portfolio";
import { BadgeIcon, MicrocontrollerLogo } from "@/components/Icons";
import { ProjectModal, ResumeModal, SearchModal } from "@/components/PortfolioModals";

const STORAGE_KEYS = {
  theme: "portfolio-theme",
  recent: "portfolio-recent-projects",
  bookmarks: "portfolio-bookmarked-projects",
  sidebarCollapsed: "portfolio-sidebar-collapsed"
};

const DEFAULT_BOOKMARKS = ["proj-led-display", "proj-digiklug"];

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorageJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function PortfolioShell({ data }: { data: PortfolioData }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("hero");
  const [activeMode, setActiveMode] = useState<"work" | "stack">("work");
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [bookmarkIds, setBookmarkIds] = useState<string[]>(DEFAULT_BOOKMARKS);

  const [searchOpen, setSearchOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  const [openFaqs, setOpenFaqs] = useState<Record<number, boolean>>({ 0: true });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Contact form state (backed by /api/contact)
  const [cfName, setCfName] = useState("");
  const [cfEmail, setCfEmail] = useState("");
  const [cfMessage, setCfMessage] = useState("");
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState<{ ok: boolean; text: string; mailtoUrl?: string } | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2400);
  }, []);

  // Hydrate persisted client preferences after mount
  useEffect(() => {
    const savedTheme = window.localStorage.getItem(STORAGE_KEYS.theme);
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
    if (window.localStorage.getItem(STORAGE_KEYS.sidebarCollapsed) === "1") {
      setIsCollapsed(true);
    }
    setRecentIds(readStorageJson<string[]>(STORAGE_KEYS.recent, []));
    setBookmarkIds(readStorageJson<string[]>(STORAGE_KEYS.bookmarks, DEFAULT_BOOKMARKS));
  }, []);

  // Global keyboard shortcuts (Ctrl+K, Ctrl+O, Escape)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "o") {
        e.preventDefault();
        setResumeOpen(true);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setResumeOpen(false);
        setActiveProjectId(null);
        setIsMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const projectMap = useMemo(() => {
    const map = new Map<string, ProjectItem>();
    for (const p of data.projects) {
      map.set(p.id, p);
    }
    return map;
  }, [data.projects]);

  const categoryMap = useMemo(() => {
    const map = new Map(data.categories.map((c) => [c.id, c]));
    return map;
  }, [data.categories]);

  const activeProject = activeProjectId ? projectMap.get(activeProjectId) ?? null : null;

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, next);
    } catch {}
    showToast(`Switched to ${next} mode`);
  }

  function toggleCollapse() {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEYS.sidebarCollapsed, next ? "1" : "0");
      } catch {}
      return next;
    });
  }

  function jumpToTarget(selector: string) {
    document.querySelector(selector)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openProject(projectId: string) {
    setActiveProjectId(projectId);
    setRecentIds((prev) => {
      const next = [projectId, ...prev.filter((id) => id !== projectId)].slice(0, 6);
      writeStorageJson(STORAGE_KEYS.recent, next);
      return next;
    });
  }

  function toggleBookmark(projectId: string) {
    setBookmarkIds((prev) => {
      const exists = prev.includes(projectId);
      const next = exists ? prev.filter((id) => id !== projectId) : [projectId, ...prev];
      writeStorageJson(STORAGE_KEYS.bookmarks, next);
      showToast(exists ? "Removed from bookmarks" : "Bookmarked project");
      return next;
    });
  }

  function handleCopyEmail() {
    navigator.clipboard?.writeText(data.profile.email).catch(() => {});
    showToast(`Copied ${data.profile.email}`);
  }

  async function handleContactSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormSubmitting(true);
    setFormStatus(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cfName,
          email: cfEmail,
          message: cfMessage
        })
      });

      const payload = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
        mailtoUrl?: string;
      };

      if (!res.ok || !payload.ok) {
        const errText = payload.error || "Please check all fields and try again.";
        setFormStatus({ ok: false, text: errText });
        showToast(errText);
        return;
      }

      setFormStatus({
        ok: true,
        text: payload.message || "Inquiry validated!",
        mailtoUrl: payload.mailtoUrl
      });
      showToast("Inquiry validated — opening mail draft");
      setCfName("");
      setCfEmail("");
      setCfMessage("");
      if (payload.mailtoUrl) {
        window.location.href = payload.mailtoUrl;
      }
    } catch {
      setFormStatus({ ok: false, text: "Network error while sending message." });
      showToast("Network error while sending message");
    } finally {
      setFormSubmitting(false);
    }
  }

  const recentProjects = recentIds.map((id) => projectMap.get(id)).filter((p): p is ProjectItem => Boolean(p));
  const bookmarkedProjects = bookmarkIds.map((id) => projectMap.get(id)).filter((p): p is ProjectItem => Boolean(p));

  const { profile, heroCard, quickActions, categories, skills, experience, education, about, workflow, faqs } = data;

  return (
    <>
      <div className="app-shell">
        <div
          id="mobile-backdrop"
          className={`mobile-backdrop ${isMobileOpen ? "is-open" : ""}`}
          aria-hidden="true"
          onClick={() => setIsMobileOpen(false)}
        />

        {/* LEFT NAVIGATION SIDEBAR */}
        <aside id="sidebar" className={`sidebar ${isCollapsed ? "is-collapsed" : ""} ${isMobileOpen ? "is-mobile-open" : ""}`} aria-label="Main navigation">
          <div className="sidebar-top">
            <a href="#hero" className="brand" aria-label="Go to top">
              <MicrocontrollerLogo />
              <span className="brand-name" id="sidebar-brand">
                {profile.brand}
              </span>
            </a>
            <button
              id="sidebar-collapse-btn"
              className="collapse-btn"
              type="button"
              title="Toggle sidebar"
              aria-label="Toggle sidebar"
              onClick={toggleCollapse}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M9 3v18" />
              </svg>
            </button>
          </div>

          <div className="sidebar-search-wrap">
            <button id="sidebar-search-btn" className="sidebar-search" type="button" aria-label="Open command search" onClick={() => setSearchOpen(true)}>
              <span className="sidebar-search-left">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <span className="sidebar-search-text">Search...</span>
              </span>
              <span className="kbd-group" aria-hidden="true">
                <kbd>Ctrl</kbd>
                <kbd>K</kbd>
              </span>
            </button>
          </div>

          <div className="sidebar-scroll">
            <nav className="nav-list" aria-label="Primary sections">
              <a
                href="#hero"
                className={`nav-item ${activeNav === "hero" ? "is-active" : ""}`}
                data-nav="hero"
                title="Home"
                onClick={() => {
                  setActiveNav("hero");
                  setIsMobileOpen(false);
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
                  <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                </svg>
                <span className="nav-label">Home</span>
              </a>
              <a
                href="#workspace"
                className={`nav-item ${activeNav === "workspace" ? "is-active" : ""}`}
                data-nav="workspace"
                title="Recent"
                onClick={() => {
                  setActiveNav("workspace");
                  setIsMobileOpen(false);
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                <span className="nav-label">Recent</span>
              </a>
              <a
                href="#workspace"
                className={`nav-item ${activeNav === "bookmarks" ? "is-active" : ""}`}
                data-nav="bookmarks"
                title="Bookmarks"
                onClick={() => {
                  setActiveNav("bookmarks");
                  setIsMobileOpen(false);
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                <span className="nav-label">Bookmarks</span>
              </a>
            </nav>

            <div className="sidebar-section-title">WORK &amp; STACK</div>
            <div id="sidebar-tree">
              {categories.map((cat) => {
                const items = data.projects.filter((p) => p.categoryId === cat.id);
                return (
                  <details key={cat.id} className="tree-group" open>
                    <summary
                      className="tree-summary"
                      data-scroll-target={`#cat-${cat.id}`}
                      title={cat.title}
                      onClick={(e) => {
                        if (isCollapsed) {
                          e.preventDefault();
                          jumpToTarget(`#cat-${cat.id}`);
                        }
                      }}
                    >
                      <span className="tree-summary-left">
                        <span className="cat-badge cat-badge--sm" data-cat={cat.cat}>
                          <BadgeIcon name={cat.icon} />
                        </span>
                        <span className="nav-label">{cat.title}</span>
                      </span>
                      <span className="tree-summary-right">
                        <span className="nav-count">{items.length}</span>
                        <svg className="nav-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </span>
                    </summary>
                    <div className="tree-children">
                      {items.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className="tree-link"
                          onClick={() => {
                            setIsMobileOpen(false);
                            openProject(p.id);
                          }}
                        >
                          {p.title}
                        </button>
                      ))}
                    </div>
                  </details>
                );
              })}

              <details className="tree-group">
                <summary
                  className="tree-summary"
                  data-scroll-target="#skills"
                  title="Stack & Timeline"
                  onClick={(e) => {
                    if (isCollapsed) {
                      e.preventDefault();
                      jumpToTarget("#skills");
                    }
                  }}
                >
                  <span className="tree-summary-left">
                    <span className="cat-badge cat-badge--sm" data-cat="orange">
                      <BadgeIcon name="bolt" />
                    </span>
                    <span className="nav-label">Stack &amp; Timeline</span>
                  </span>
                  <span className="tree-summary-right">
                    <span className="nav-count">5</span>
                    <svg className="nav-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </span>
                </summary>
                <div className="tree-children">
                  <a href="#skills" className="tree-link" onClick={() => setIsMobileOpen(false)}>
                    Technical Skills
                  </a>
                  <a href="#experience" className="tree-link" onClick={() => setIsMobileOpen(false)}>
                    Experience
                  </a>
                  <a href="#education" className="tree-link" onClick={() => setIsMobileOpen(false)}>
                    Education
                  </a>
                  <a href="#about" className="tree-link" onClick={() => setIsMobileOpen(false)}>
                    Philosophy
                  </a>
                  <a href="#faq" className="tree-link" onClick={() => setIsMobileOpen(false)}>
                    FAQ
                  </a>
                </div>
              </details>
            </div>
          </div>

          <div className="sidebar-footer">
            <a href="#contact" className="nav-item" title="Contact" onClick={() => setIsMobileOpen(false)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              <span className="nav-label">Contact</span>
            </a>
            <button id="sidebar-theme-btn" className="nav-item" type="button" title="Switch theme" onClick={toggleTheme}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
              <span className="nav-label">Switch theme</span>
            </button>
          </div>
        </aside>

        {/* MAIN COLUMN */}
        <div className="app-main">
          {/* DESKTOP HEADER BAR */}
          <header className="desktop-header">
            <div className="header-left">
              <span className="mono-label">PORTFOLIO</span>
              <span className="header-divider" aria-hidden="true" />
              <div className="header-hints">
                <button id="header-search-btn" className="header-hint-btn" type="button" onClick={() => setSearchOpen(true)}>
                  <span className="kbd-group">
                    <kbd>Ctrl</kbd>
                    <kbd>K</kbd>
                  </span>
                  <span>search</span>
                </button>
                <button id="header-resume-btn" className="header-hint-btn" type="button" onClick={() => setResumeOpen(true)}>
                  <span className="kbd-group">
                    <kbd>Ctrl</kbd>
                    <kbd>O</kbd>
                  </span>
                  <span>open resume</span>
                </button>
              </div>
            </div>

            <div className="header-right">
              <div className="mode-switch" role="group" aria-label="View mode">
                <button
                  className={`mode-switch-btn ${activeMode === "work" ? "is-active" : ""}`}
                  type="button"
                  onClick={() => {
                    setActiveMode("work");
                    jumpToTarget("#projects-root");
                  }}
                >
                  WORK
                </button>
                <button
                  className={`mode-switch-btn ${activeMode === "stack" ? "is-active" : ""}`}
                  type="button"
                  onClick={() => {
                    setActiveMode("stack");
                    jumpToTarget("#skills");
                  }}
                >
                  STACK
                </button>
              </div>
              <a href="#contact" className="pill pill--mint">
                <span className="status-dot" aria-hidden="true" />
                <span id="header-availability">{profile.availabilityPill}</span>
              </a>
              <button
                id="header-theme-btn"
                className="icon-btn"
                type="button"
                title="Toggle color theme"
                aria-label="Toggle color theme"
                onClick={toggleTheme}
              >
                {theme === "dark" ? (
                  <svg id="theme-icon-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                ) : (
                  <svg id="theme-icon-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
              </button>
            </div>
          </header>

          {/* MOBILE HEADER BAR */}
          <header className="mobile-header">
            <div className="brand">
              <button id="mobile-menu-btn" className="icon-btn" type="button" aria-label="Open menu" onClick={() => setIsMobileOpen(true)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
              <MicrocontrollerLogo />
              <span className="brand-name" id="mobile-brand">
                {profile.brand}
              </span>
            </div>
            <div className="header-right">
              <button id="mobile-search-btn" className="icon-btn" type="button" aria-label="Search" onClick={() => setSearchOpen(true)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </button>
              <button id="mobile-theme-btn" className="icon-btn" type="button" aria-label="Toggle color theme" onClick={toggleTheme}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              </button>
            </div>
          </header>

          {/* MAIN SCROLLABLE BODY */}
          <main id="main-scroll" className="main-scroll">
            <div className="home-container">
              {/* 1. HERO */}
              <section id="hero" className="hero-grid">
                <div>
                  <div className="hero-eyebrow">
                    <span className="hero-eyebrow-label">
                      <span className="eyebrow-dot" aria-hidden="true" />
                      <span className="mono-label" id="hero-eyebrow-text">
                        {profile.eyebrow}
                      </span>
                    </span>
                    <span className="pill pill--yellow" id="hero-status-pill">
                      {profile.statusBadge}
                    </span>
                  </div>

                  <h1 className="hero-title">
                    <span id="hero-line-1">{profile.headlineLine1}</span>
                    <br />
                    <em id="hero-line-2">{profile.headlineHighlight}</em>
                  </h1>

                  <p className="hero-lead" id="hero-lead">
                    {profile.lead}
                  </p>

                  <div className="hero-cta-row">
                    <button id="hero-find-btn" className="btn btn--yellow" type="button" onClick={() => setSearchOpen(true)}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                      <span>Find a project</span>
                      <span className="kbd-group">
                        <kbd>Ctrl</kbd>
                        <kbd>K</kbd>
                      </span>
                    </button>
                    <a href="#about" className="btn">
                      Read overview
                    </a>
                  </div>
                </div>

                {/* Signature Yellow Hero Card */}
                <div className="hero-card" id="hero-card">
                  <div className="hero-card-body">
                    <div className="hero-card-head">
                      <span className="hero-card-kicker" id="hero-card-kicker">
                        {heroCard.kicker}
                      </span>
                      <span className="hero-card-pill" id="hero-card-pill">
                        {heroCard.pill}
                      </span>
                    </div>
                    <h2 className="hero-card-title" id="hero-card-title">
                      {heroCard.title}
                    </h2>
                    <p className="hero-card-desc" id="hero-card-desc">
                      {heroCard.description}
                    </p>

                    <div className="stack-tags-row" id="hero-stack-chips">
                      {heroCard.stackFilters.map((tech) => {
                        const selected = activeFilter === tech;
                        return (
                          <button
                            key={tech}
                            type="button"
                            className={`stack-chip ${selected ? "is-selected" : ""}`}
                            onClick={() => {
                              const next = selected ? null : tech;
                              setActiveFilter(next);
                              if (next) jumpToTarget("#projects-root");
                            }}
                          >
                            {tech}
                          </button>
                        );
                      })}
                    </div>

                    <div className="hero-card-actions">
                      <button id="open-resume-btn" className="btn btn--dark" type="button" onClick={() => setResumeOpen(true)}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="16" y1="13" x2="8" y2="13" />
                          <line x1="16" y1="17" x2="8" y2="17" />
                        </svg>
                        <span id="hero-cta-label">{heroCard.ctaLabel}</span>
                      </button>
                      <span className="hero-card-hint" id="hero-cta-hint">
                        {heroCard.ctaHint}
                      </span>
                    </div>
                  </div>

                  <div className="hero-stats-bar" id="hero-stats-bar">
                    {profile.stats.map((s) => (
                      <div key={s.label} className="hero-stat">
                        <div className="hero-stat-label">{s.label}</div>
                        <div className="hero-stat-val">{s.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* 2. QUICK LINKS / CAPABILITIES */}
              <section aria-labelledby="quick-heading">
                <div className="section-head">
                  <div>
                    <div className="mono-label">JUMP TO</div>
                    <h2 id="quick-heading">Core Capabilities</h2>
                  </div>
                  <p className="section-sub">Quick navigation across areas of craft</p>
                </div>
                <div className="quick-grid" id="quick-grid">
                  {quickActions.map((q) => (
                    <a key={q.id} href={q.target} className="quick-card" data-cat={q.cat}>
                      <span className="quick-card-left">
                        <span className="cat-badge cat-badge--sm" data-cat={q.cat}>
                          <BadgeIcon name={q.icon} />
                        </span>
                        <span className="quick-card-title">{q.title}</span>
                      </span>
                      <span className="quick-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  ))}
                </div>
              </section>

              {/* 3. YOUR WORKSPACE (RECENT & BOOKMARKS) */}
              <section id="workspace" aria-labelledby="workspace-heading">
                <div className="section-head">
                  <div>
                    <div className="mono-label">LOCAL SESSION</div>
                    <h2 id="workspace-heading">Your Workspace</h2>
                  </div>
                  <p className="section-sub">Saved locally in your browser while you review</p>
                </div>

                <div className="workspace-grid">
                  <div className="workspace-card">
                    <div className="workspace-card-head">
                      <div className="workspace-card-title">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="9" />
                          <path d="M12 7v5l3 2" />
                        </svg>
                        <span>Recently inspected</span>
                      </div>
                      <button
                        id="clear-recent-btn"
                        className="mono-label"
                        type="button"
                        onClick={() => {
                          setRecentIds([]);
                          writeStorageJson(STORAGE_KEYS.recent, []);
                          showToast("Cleared recent history");
                        }}
                      >
                        CLEAR
                      </button>
                    </div>
                    <div id="recent-container">
                      {recentProjects.length === 0 ? (
                        <div className="workspace-empty">
                          Click any project card to inspect its architecture — your session history appears here.
                        </div>
                      ) : (
                        <div className="workspace-items">
                          {recentProjects.map((p) => {
                            const cat = categoryMap.get(p.categoryId) ?? categories[0];
                            return (
                              <button key={p.id} type="button" className="workspace-pill" onClick={() => openProject(p.id)}>
                                <span className="cat-badge cat-badge--sm" data-cat={cat.cat}>
                                  <BadgeIcon name={cat.icon} />
                                </span>
                                <span>{p.title}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="workspace-card">
                    <div className="workspace-card-head">
                      <div className="workspace-card-title">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                        <span>Bookmarked projects</span>
                      </div>
                      <span className="mono-label">PINNED</span>
                    </div>
                    <div id="bookmarks-container">
                      {bookmarkedProjects.length === 0 ? (
                        <div className="workspace-empty">Star any project card to pin it here for quick review.</div>
                      ) : (
                        <div className="workspace-items">
                          {bookmarkedProjects.map((p) => {
                            const cat = categoryMap.get(p.categoryId) ?? categories[0];
                            return (
                              <button key={p.id} type="button" className="workspace-pill" onClick={() => openProject(p.id)}>
                                <span className="cat-badge cat-badge--sm" data-cat={cat.cat}>
                                  <BadgeIcon name={cat.icon} />
                                </span>
                                <span>{p.title}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* 4. BROWSE BY DISCIPLINE */}
              <section aria-labelledby="disciplines-heading">
                <div className="section-head">
                  <div>
                    <div className="mono-label">DIRECTORY</div>
                    <h2 id="disciplines-heading">Browse by Discipline</h2>
                  </div>
                  <p className="section-sub">Hardware interfacing, firmware, Linux systems, and web dashboards</p>
                </div>
                <div className="cats-overview-grid" id="cats-overview-grid">
                  {categories.map((c) => {
                    const count = data.projects.filter((p) => p.categoryId === c.id).length;
                    return (
                      <a key={c.id} href={`#cat-${c.id}`} className="cat-overview-card" data-cat={c.cat}>
                        <div className="cat-overview-top">
                          <span className="cat-badge cat-badge--md" data-cat={c.cat}>
                            <BadgeIcon name={c.icon} />
                          </span>
                          <span className="pill">{count} PROJECTS</span>
                        </div>
                        <h3>{c.title}</h3>
                        <p>{c.subtitle}</p>
                      </a>
                    );
                  })}
                </div>
              </section>

              {/* Active Stack Filter Banner */}
              {activeFilter ? (
                <div id="active-filter-banner" className="filter-banner">
                  <span id="active-filter-label">Filtering projects by stack: {activeFilter}</span>
                  <button id="clear-filter-btn" className="btn btn--sm" type="button" onClick={() => setActiveFilter(null)}>
                    Clear filter ×
                  </button>
                </div>
              ) : null}

              {/* 5. NUMBERED PROJECT SECTIONS */}
              <div id="projects-root" style={{ display: "flex", flexDirection: "column", gap: 52 }}>
                {categories.map((cat) => {
                  const projects = data.projects.filter((p) => {
                    if (p.categoryId !== cat.id) return false;
                    if (!activeFilter) return true;
                    return p.stack.some((s) => s.toLowerCase() === activeFilter.toLowerCase());
                  });

                  return (
                    <section key={cat.id} id={`cat-${cat.id}`} className="cat-section">
                      <div className="cat-section-head">
                        <div className="cat-section-title-group">
                          <span className="cat-num">{cat.num}</span>
                          <span className="cat-badge cat-badge--md" data-cat={cat.cat}>
                            <BadgeIcon name={cat.icon} />
                          </span>
                          <div>
                            <h2>{cat.title}</h2>
                            <p className="cat-section-sub">{cat.subtitle}</p>
                          </div>
                        </div>
                        <span className="pill pill--cat" data-cat={cat.cat}>
                          {projects.length} PROJECTS
                        </span>
                      </div>

                      <div className="tool-cards-grid">
                        {projects.length === 0 ? (
                          <div className="workspace-empty" style={{ gridColumn: "1 / -1" }}>
                            No {cat.title} projects match &ldquo;{activeFilter}&rdquo;.
                          </div>
                        ) : (
                          projects.map((p) => {
                            const pinned = bookmarkIds.includes(p.id);
                            return (
                              <article
                                key={p.id}
                                className="tool-card"
                                data-cat={cat.cat}
                                tabIndex={0}
                                role="button"
                                aria-label={`Inspect ${p.title}`}
                                onClick={(e) => {
                                  if ((e.target as HTMLElement).closest("[data-bookmark]")) return;
                                  openProject(p.id);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    openProject(p.id);
                                  }
                                }}
                              >
                                <div>
                                  <div className="tool-card-top">
                                    <div>
                                      <div className="tool-card-meta">{p.meta}</div>
                                      <h3>{p.title}</h3>
                                    </div>
                                    <div className="tool-card-actions">
                                      <button
                                        type="button"
                                        data-bookmark={p.id}
                                        className={`bookmark-btn ${pinned ? "is-pinned" : ""}`}
                                        title={pinned ? "Remove bookmark" : "Bookmark project"}
                                        aria-label={`Bookmark ${p.title}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          toggleBookmark(p.id);
                                        }}
                                      >
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill={pinned ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                        </svg>
                                      </button>
                                      <span className="tool-card-arrow" aria-hidden="true">
                                        ↗
                                      </span>
                                    </div>
                                  </div>
                                  <p className="tool-card-desc">{p.summary}</p>
                                </div>
                                <div>
                                  <div className="tool-card-tags" style={{ marginBottom: 12 }}>
                                    {p.stack.map((t) => (
                                      <span key={t} className="mini-tag">
                                        {t}
                                      </span>
                                    ))}
                                  </div>
                                  <div className="tool-card-foot">
                                    <span>INSPECT CASE STUDY</span>
                                    <span>→</span>
                                  </div>
                                </div>
                              </article>
                            );
                          })
                        )}
                      </div>
                    </section>
                  );
                })}
              </div>

              {/* 6. TECH STACK SECTION (03) */}
              <section id="skills" className="cat-section" aria-labelledby="skills-heading">
                <div className="cat-section-head">
                  <div className="cat-section-title-group">
                    <span className="cat-num">03</span>
                    <span className="cat-badge cat-badge--md" data-cat="orange" aria-hidden="true">
                      <BadgeIcon name="bolt" />
                    </span>
                    <div>
                      <h2 id="skills-heading">Technical Skills &amp; Toolchain</h2>
                      <p className="cat-section-sub">Microcontrollers, Embedded C/C++, Linux OS internals, protocols, and web tooling.</p>
                    </div>
                  </div>
                  <span className="pill pill--cat" data-cat="orange">
                    4 DISCIPLINES
                  </span>
                </div>
                <div className="skills-grid" id="skills-grid">
                  {skills.map((g) => (
                    <div key={g.title} className="skill-group-card">
                      <div className="skill-group-head">
                        <h3>{g.title}</h3>
                        <span className="pill pill--cat" data-cat={g.cat}>
                          {g.badge}
                        </span>
                      </div>
                      <div className="skill-pills">
                        {g.items.map((item) => (
                          <span key={item} className="skill-pill">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 7. EXPERIENCE SECTION (04) */}
              <section id="experience" className="cat-section" aria-labelledby="exp-heading">
                <div className="cat-section-head">
                  <div className="cat-section-title-group">
                    <span className="cat-num">04</span>
                    <span className="cat-badge cat-badge--md" data-cat="mint" aria-hidden="true">
                      <BadgeIcon name="briefcase" />
                    </span>
                    <div>
                      <h2 id="exp-heading">Experience</h2>
                      <p className="cat-section-sub">Industry engineering internship and production software delivery.</p>
                    </div>
                  </div>
                  <span className="pill pill--cat" data-cat="mint">
                    INDUSTRY
                  </span>
                </div>
                <div className="experience-list" id="experience-list" style={{ gridTemplateColumns: "1fr" }}>
                  {experience.map((exp) => (
                    <article key={`${exp.role}-${exp.company}`} className="exp-card">
                      <div className="exp-top">
                        <div>
                          <h3>{exp.role}</h3>
                          <div className="exp-company">{exp.company}</div>
                        </div>
                        <span className="pill pill--cat" data-cat={exp.cat}>
                          {exp.period}
                        </span>
                      </div>
                      <p>{exp.summary}</p>
                    </article>
                  ))}
                </div>
              </section>

              {/* 8. EDUCATION SECTION (05) */}
              <section id="education" className="cat-section" aria-labelledby="edu-heading">
                <div className="cat-section-head">
                  <div className="cat-section-title-group">
                    <span className="cat-num">05</span>
                    <span className="cat-badge cat-badge--md" data-cat="career" aria-hidden="true">
                      <BadgeIcon name="graduation" />
                    </span>
                    <div>
                      <h2 id="edu-heading">Education</h2>
                      <p className="cat-section-sub">PG-DESD at CDAC Bangalore, B.E. in E&amp;TC, and Diploma in Digital Electronics.</p>
                    </div>
                  </div>
                  <span className="pill pill--cat" data-cat="career">
                    ACADEMICS
                  </span>
                </div>
                <div className="experience-list" id="education-list">
                  {education.map((edu) => (
                    <article key={edu.degree} className="exp-card">
                      <div className="exp-top">
                        <div>
                          <h3>{edu.degree}</h3>
                          <div className="exp-company">{edu.school}</div>
                        </div>
                        <span className="pill pill--cat" data-cat={edu.cat}>
                          {edu.period}
                        </span>
                      </div>
                      <p>{edu.details}</p>
                    </article>
                  ))}
                </div>
              </section>

              {/* 9. OVERVIEW / ENGINEERING PHILOSOPHY */}
              <section id="about" aria-labelledby="about-heading">
                <div className="section-head">
                  <div>
                    <div className="mono-label">OVERVIEW</div>
                    <h2 id="about-heading">Engineering Philosophy</h2>
                  </div>
                </div>
                <div className="about-grid" id="about-grid">
                  <div className="panel-card">
                    <h3>{about.title}</h3>
                    {about.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                  <div className="panel-card panel-card--tinted">
                    <div className="mono-label">HIGHLIGHTS</div>
                    <ul className="highlights-list">
                      {about.highlights.map((h) => (
                        <li key={h.label}>
                          <span className="yellow-bullet" aria-hidden="true" />
                          <div>
                            <strong>{h.label}:</strong> {h.text}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* 10. WORKFLOW (3 STEPS) */}
              <section id="workflow" aria-labelledby="workflow-heading">
                <div className="section-head">
                  <div>
                    <div className="mono-label">WORKFLOW</div>
                    <h2 id="workflow-heading">From hardware to production in 3 steps</h2>
                  </div>
                </div>
                <div className="steps-grid" id="steps-grid">
                  {workflow.map((step) => (
                    <div key={step.num} className="step-card">
                      <span className="step-num">{step.num}</span>
                      <h3>{step.title}</h3>
                      <p>{step.text}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* 11. FAQ */}
              <section id="faq" aria-labelledby="faq-heading">
                <div className="section-head">
                  <div>
                    <div className="mono-label">FAQ</div>
                    <h2 id="faq-heading">Common Questions</h2>
                  </div>
                </div>
                <div className="faq-list" id="faq-list">
                  {faqs.map((f, idx) => {
                    const isOpen = Boolean(openFaqs[idx]);
                    return (
                      <details
                        key={f.q}
                        className="faq-item"
                        open={isOpen}
                        onToggle={(e) => {
                          const openState = (e.currentTarget as HTMLDetailsElement).open;
                          setOpenFaqs((prev) => ({ ...prev, [idx]: openState }));
                        }}
                      >
                        <summary className="faq-summary">
                          <span>{f.q}</span>
                          <span className="faq-toggle-box" aria-hidden="true">
                            {isOpen ? "−" : "+"}
                          </span>
                        </summary>
                        <div className="faq-body">{f.a}</div>
                      </details>
                    );
                  })}
                </div>
              </section>

              {/* 12. CONTACT */}
              <section id="contact" aria-labelledby="contact-heading">
                <div className="section-head">
                  <div>
                    <div className="mono-label">GET IN TOUCH</div>
                    <h2 id="contact-heading">Let&apos;s Build Something</h2>
                  </div>
                  <p className="section-sub">Open to Embedded Systems / Firmware &amp; Full-Stack Engineer roles</p>
                </div>

                <div className="contact-grid" id="contact-grid">
                  <button type="button" className="contact-card" data-cat="yellow" id="copy-email-card" onClick={handleCopyEmail}>
                    <span className="cat-badge cat-badge--md" data-cat="yellow">
                      <BadgeIcon name="mail" />
                    </span>
                    <div>
                      <h3>Copy Email</h3>
                      <p>{profile.email}</p>
                    </div>
                    <span className="mono-label">CLICK TO COPY</span>
                  </button>
                  <a href={profile.github} target="_blank" rel="noopener noreferrer" className="contact-card" data-cat="lavender">
                    <span className="cat-badge cat-badge--md" data-cat="lavender">
                      <BadgeIcon name="github" />
                    </span>
                    <div>
                      <h3>GitHub</h3>
                      <p>Open-source repos &amp; code</p>
                    </div>
                    <span className="mono-label">VIEW PROFILE ↗</span>
                  </a>
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="contact-card" data-cat="blue">
                    <span className="cat-badge cat-badge--md" data-cat="blue">
                      <BadgeIcon name="linkedin" />
                    </span>
                    <div>
                      <h3>LinkedIn</h3>
                      <p>Work history &amp; connect</p>
                    </div>
                    <span className="mono-label">CONNECT ↗</span>
                  </a>
                  <button type="button" className="contact-card" data-cat="mint" id="contact-resume-card" onClick={() => setResumeOpen(true)}>
                    <span className="cat-badge cat-badge--md" data-cat="mint">
                      <BadgeIcon name="file" />
                    </span>
                    <div>
                      <h3>Resume / CV</h3>
                      <p>{profile.location}</p>
                    </div>
                    <span className="mono-label">INSPECT CV ↗</span>
                  </button>
                </div>

                <form id="contact-form" className="contact-form-card" noValidate onSubmit={handleContactSubmit}>
                  <div className="mono-label">QUICK MESSAGE · VALIDATED VIA /API/CONTACT</div>
                  <div className="contact-form-grid">
                    <div className="field-group">
                      <label className="mono-label" htmlFor="cf-name">
                        YOUR NAME
                      </label>
                      <input
                        id="cf-name"
                        className="field-input"
                        type="text"
                        placeholder="Recruiter / Hiring Manager"
                        value={cfName}
                        onChange={(e) => setCfName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="field-group">
                      <label className="mono-label" htmlFor="cf-email">
                        EMAIL ADDRESS
                      </label>
                      <input
                        id="cf-email"
                        className="field-input"
                        type="email"
                        placeholder="name@company.com"
                        value={cfEmail}
                        onChange={(e) => setCfEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="field-group field-group--full">
                      <label className="mono-label" htmlFor="cf-message">
                        ROLE OR PROJECT DETAILS
                      </label>
                      <textarea
                        id="cf-message"
                        className="field-input field-textarea"
                        placeholder="Tell me about the embedded, firmware, or full-stack role..."
                        value={cfMessage}
                        onChange={(e) => setCfMessage(e.target.value)}
                        required
                      />
                    </div>

                    {formStatus ? (
                      <div className={`field-group field-group--full form-status ${formStatus.ok ? "" : "form-status--error"}`}>
                        <span>
                          {formStatus.text}{" "}
                          {formStatus.mailtoUrl ? (
                            <a href={formStatus.mailtoUrl} style={{ textDecoration: "underline" }}>
                              Open mail draft →
                            </a>
                          ) : null}
                        </span>
                      </div>
                    ) : null}

                    <div
                      className="field-group field-group--full"
                      style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}
                    >
                      <span className="hero-card-hint">Validates via Next.js API and opens a pre-filled mail draft.</span>
                      <button className="btn btn--yellow" type="submit" disabled={formSubmitting}>
                        {formSubmitting ? "Validating..." : "Send Message →"}
                      </button>
                    </div>
                  </div>
                </form>
              </section>

              {/* 13. FOOTER */}
              <footer className="home-footer">
                <div>
                  <div className="footer-logo" id="footer-logo">
                    {profile.brand}.
                  </div>
                  <p className="footer-tagline" id="footer-tagline">
                    {profile.tagline}
                  </p>
                  <p className="footer-tagline" style={{ marginTop: 6, fontSize: 12 }}>
                    UI style inspired by{" "}
                    <a
                      href="https://jellykit.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ textDecoration: "underline", textUnderlineOffset: 3 }}
                    >
                      jellykit.org
                    </a>{" "}
                    · Palette from Sanzo Wada
                  </p>
                </div>
                <div className="footer-links">
                  <a href="#hero">Top</a>
                  <a href="#cat-embedded">Embedded</a>
                  <a href="#cat-software">Software &amp; APIs</a>
                  <a href="#skills">Skills</a>
                  <a href="#experience">Experience</a>
                  <a href="#education">Education</a>
                  <a href="#about">Overview</a>
                  <a href="#faq">FAQ</a>
                  <a href="#contact">Contact</a>
                </div>
              </footer>
            </div>
          </main>
        </div>
      </div>

      <SearchModal
        isOpen={searchOpen}
        data={data}
        onClose={() => setSearchOpen(false)}
        onOpenProject={openProject}
        onJumpToTarget={jumpToTarget}
      />

      <ProjectModal
        project={activeProject}
        data={data}
        isBookmarked={activeProject ? bookmarkIds.includes(activeProject.id) : false}
        onClose={() => setActiveProjectId(null)}
        onToggleBookmark={toggleBookmark}
      />

      <ResumeModal
        isOpen={resumeOpen}
        data={data}
        onClose={() => setResumeOpen(false)}
        onCopyEmail={handleCopyEmail}
        onDownloadResume={() => showToast(`Downloading ${profile.resumeFileName}`)}
      />

      <div id="toast" className={`toast ${toastMsg ? "is-visible" : ""}`} role="status" aria-live="polite">
        {toastMsg ?? ""}
      </div>
    </>
  );
}

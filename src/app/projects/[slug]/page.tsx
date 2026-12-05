import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PORTFOLIO_DATA, getCategoryById, getProjectBySlug } from "@/data/portfolio";
import { BadgeIcon, MicrocontrollerLogo } from "@/components/Icons";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PORTFOLIO_DATA.projects.map((project) => ({
    slug: project.slug
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  return {
    title: project.title,
    description: project.summary,
    keywords: [...project.stack, project.title, PORTFOLIO_DATA.profile.name],
    alternates: {
      canonical: `/projects/${project.slug}`
    },
    openGraph: {
      type: "article",
      title: `${project.title} — ${PORTFOLIO_DATA.profile.name}`,
      description: project.summary,
      url: `/projects/${project.slug}`
    }
  };
}

export default async function ProjectCaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const category = getCategoryById(project.categoryId);

  return (
    <div className="case-study-shell">
      <div className="case-study-container">
        <nav aria-label="Breadcrumb" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <Link href="/#projects-root" className="btn btn--sm">
            ← Back to Portfolio
          </Link>
          <Link href="/" className="brand">
            <MicrocontrollerLogo />
            <span className="brand-name">{PORTFOLIO_DATA.profile.brand}</span>
          </Link>
        </nav>

        <article className="case-study-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="cat-badge cat-badge--md" data-cat={category.cat}>
                <BadgeIcon name={category.icon} />
              </span>
              <span className="mono-label">
                {category.title} · {project.meta}
              </span>
            </div>
            <span className="pill pill--cat" data-cat={category.cat}>
              {category.title}
            </span>
          </div>

          <div>
            <h1 className="project-modal-title" style={{ fontSize: "clamp(26px, 4vw, 38px)" }}>
              {project.title}
            </h1>
            <p style={{ margin: "10px 0 0", fontSize: 16, color: "var(--ink-2)", lineHeight: 1.6 }}>
              {project.summary}
            </p>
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
            <div className="mono-label" style={{ marginBottom: 8 }}>
              ARCHITECTURE &amp; IMPLEMENTATION
            </div>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: "var(--ink-2)" }}>{project.details}</p>
          </div>

          <div>
            <div className="mono-label" style={{ marginBottom: 10 }}>
              KEY HIGHLIGHTS
            </div>
            <ul className="highlights-list">
              {project.highlights.map((item) => (
                <li key={item}>
                  <span className="yellow-bullet" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mono-label" style={{ marginBottom: 8 }}>
              TECH STACK
            </div>
            <div className="skill-pills">
              {project.stack.map((tech) => (
                <span key={tech} className="skill-pill">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, paddingTop: 12, borderTop: "1.5px solid var(--line-soft)" }}>
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn btn--yellow">
              View on GitHub ↗
            </a>
            <a
              href={PORTFOLIO_DATA.profile.resumeFile}
              download={PORTFOLIO_DATA.profile.resumeFileName}
              className="btn"
            >
              Download Resume (PDF) ↓
            </a>
          </div>
        </article>
      </div>
    </div>
  );
}

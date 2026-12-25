import { useEffect, useRef, useState } from "react";
import {
  content,
  safeUrl,
  type Link,
  type Project,
  type Media,
} from "./content";

const {
  profile,
  projects,
  approach,
  laboratory,
  hardware,
  skills,
  education,
  services,
  contacts,
  resume,
} = content;
const nav = [
  ["projects", "Проекты"],
  ["approach", "Подход"],
  ["tools", "Лаборатория"],
  ["about", "Обо мне"],
];
function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
      style={{ transform: "rotate(" + angle + "deg)" }}
    >
      <path d="M3 12h18m-8-8 8 8-8 8" />
    </svg>
  );
}
function Mark() {
  return (
    <svg viewBox="0 0 72 42" width="62" aria-hidden="true" fill="currentColor">
      <path d="M0 38 17 4h9L9 38Zm15 0L32 4h9L24 38Zm15 0L47 4h23l-4 8H52l-3 6h6c16 0 11 20-2 20zm13-7h10c4 0 5-6 1-6h-8Z" />
    </svg>
  );
}
function Header() {
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header
      className="wrap"
      onKeyDown={(event) => {
        if (event.key === "Escape" && expanded) {
          setExpanded(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setExpanded(false);
      }}
    >
      <a className="logo" href="#top" aria-label={profile.name + ", в начало"}>
        <Mark />
      </a>
      <button
        ref={toggle}
        type="button"
        aria-controls="nav"
        className="menu"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "Закрыть" : "Меню"}{" "}
        <span aria-hidden="true">{expanded ? "−" : "+"}</span>
      </button>
      <nav id="nav" aria-label="Разделы">
        {nav.map(([id, label]) => (
          <a key={id} href={"#" + id} onClick={() => setExpanded(false)}>
            {label}
          </a>
        ))}
      </nav>
      <a className="reach" href="#contacts" onClick={() => setExpanded(false)}>
        Связаться <Arrow angle={-45} />
      </a>
    </header>
  );
}

function Hero() {
  const art = useRef<HTMLDivElement>(null);
  return (
    <section
      className="cover wrap"
      aria-labelledby="name"
      onPointerMove={(e) => {
        if (
          !art.current ||
          e.pointerType !== "mouse" ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const r = e.currentTarget.getBoundingClientRect();
        art.current.style.transform =
          "translate(" +
          ((e.clientX - r.left) / r.width - 0.5) * 4 +
          "%, " +
          ((e.clientY - r.top) / r.height - 0.5) * 4 +
          "%)";
      }}
      onPointerLeave={() => {
        if (art.current) art.current.style.transform = "";
      }}
    >
      <div ref={art} className="fold" aria-hidden="true" />
      <div className="role">
        <i aria-hidden="true" />
        {profile.role}
      </div>
      <h1 id="name" aria-label={profile.name}>
        <svg aria-hidden="true" viewBox="0 0 1240 305" fill="currentColor">
          <text x="-6" y="138" textLength="564" lengthAdjust="spacingAndGlyphs">
            {profile.firstName.toUpperCase()}
          </text>
          <text
            x="-10"
            y="292"
            textLength="1250"
            lengthAdjust="spacingAndGlyphs"
          >
            {profile.lastName.toUpperCase()}
          </text>
        </svg>
      </h1>
      <div className="opening">
        <p>{profile.lead}</p>
        <a className="go" href="#projects">
          <span>
            <Arrow angle={90} />
          </span>
          Смотреть проекты
        </a>
      </div>
      <div className="endnote">
        <span>{profile.city}, Россия</span>
        <span>«Связи» / 3D-графика</span>
      </div>
    </section>
  );
}
function usableLinks(links: Link[]) {
  return links.flatMap((link) => {
    const href = safeUrl(link.url);
    return href && link.label.trim() ? [{ ...link, href }] : [];
  });
}
function LinkList({ links }: { links: Link[] }) {
  const usable = usableLinks(links);
  return usable.length > 0 ? (
    <ul className="link-list">
      {usable.map((link, index) => (
        <li key={index}>
          <a href={link.href}>{link.label}</a>
        </li>
      ))}
    </ul>
  ) : null;
}

function MediaFigure({
  media,
  position,
  project,
}: {
  media: Media;
  position: number;
  project: Project;
}) {
  const src = safeUrl(media.src);
  if (!src) return null;
  const caption = media.caption?.trim();
  const id = `${project.id}-media-${position}`;
  return (
    <figure className={`media-figure media-${media.type}`}>
      <div className="media-frame">
        {media.type === "image" ? (
          <a
            className="media-image-link"
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Открыть изображение: ${media.alt} (новая вкладка)`}
          >
            <img loading="lazy" decoding="async" src={src} alt={media.alt} />
            <span className="media-open" aria-hidden="true">
              Открыть
            </span>
          </a>
        ) : (
          <video
            controls
            playsInline
            preload="none"
            width={media.width}
            height={media.height}
            src={src}
            poster={media.poster ? safeUrl(media.poster) : undefined}
            aria-label={media.alt}
            aria-describedby={caption ? id : undefined}
          >
            {media.captions && safeUrl(media.captions) && (
              <track
                kind="captions"
                src={safeUrl(media.captions)}
                srcLang="ru"
                label="Русский"
              />
            )}
            Ваш браузер не воспроизводит этот формат видео.
          </video>
        )}
      </div>
      {(caption || media.type === "video") && (
        <figcaption id={id}>
          {caption}
          {media.type === "video" && (
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={"Открыть видео в новой вкладке. " + media.alt}
            >
              Открыть видео <Arrow angle={-45} />
            </a>
          )}
        </figcaption>
      )}
    </figure>
  );
}

function Sculpture({ project }: { project: Project }) {
  if (!project.illustration) return null;
  return (
    <figure
      className="object"
      data-art={project.illustration}
      aria-label={project.name}
    >
      <div aria-hidden="true" />
      <figcaption>Иллюстрация проекта {project.name} · концепт-арт</figcaption>
    </figure>
  );
}

function Work({ project: p, initial }: { project: Project; initial: boolean }) {
  const media = p.media.filter(
    (m) =>
      m.alt?.trim() && safeUrl(m.src) && ["image", "video"].includes(m.type),
  );
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function follow() {
      if (location.hash === "#project-" + p.id && ref.current) {
        ref.current.open = true;
        ref.current.scrollIntoView({ block: "start" });
      }
    }
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [p.id]);
  return (
    <details
      ref={ref}
      id={"project-" + p.id}
      name="project"
      open={initial}
      onToggle={(e) => {
        if (!e.currentTarget.open) {
          e.currentTarget
            .querySelectorAll("video")
            .forEach((video) => video.pause());
          return;
        }
        if (
          e.currentTarget.getBoundingClientRect().top < -6 &&
          document.activeElement === e.currentTarget.firstElementChild
        )
          e.currentTarget.scrollIntoView({ block: "start" });
      }}
    >
      <summary>
        <h3>{p.name}</h3>
        <span>{p.status}</span>
        <i aria-hidden="true" />
      </summary>
      <div className="description">
        {!media.length && <Sculpture project={p} />}
        <p className="discipline">{p.category}</p>
        {!!media.length && (
          <div className="gallery">
            {media.map((m, i) => (
              <MediaFigure media={m} position={i} project={p} key={i} />
            ))}
          </div>
        )}
        <p className="summary">{p.summary}</p>
        <p>{p.detail}</p>
        {!!p.stack.length && <p className="stack">{p.stack.join(" / ")}</p>}
        <LinkList links={p.links} />
      </div>
    </details>
  );
}
function Exhibition() {
  return (
    <section
      className="works wrap block"
      id="projects"
      aria-labelledby="works-title"
    >
      <h2 id="works-title">Проекты</h2>
      <div className="exhibit">
        <div className="stage" aria-hidden="true">
          {projects.map((p) => (
            <Sculpture key={p.id} project={p} />
          ))}
          <Mark />
        </div>
        <div className="index">
          {projects.map((p, i) => (
            <Work project={p} initial={i === 0} key={p.id} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section
      id="approach"
      className="process block"
      aria-labelledby="process-title"
    >
      <div className="wrap">
        <h2 id="process-title">Как я работаю</h2>
        <fieldset>
          <legend className="sr">Выберите этап работы</legend>
          {approach.map((step, i) => (
            <div className="phase" key={step.label}>
              <input
                id={"step" + i}
                className="sr"
                defaultChecked={!i}
                type="radio"
                name="step"
                aria-describedby={"text" + i}
              />
              <label htmlFor={"step" + i}>
                <span>0{i + 1}</span>
                {step.label}
              </label>
              <div className="phaseBody" id={"text" + i}>
                <svg
                  viewBox="0 0 460 240"
                  fill="none"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  {Array.from({ length: 42 }, (_, j) => {
                    const v = j / 41;
                    const y = 25 + v * 190;
                    const b = 110 * Math.sin((i + 1) * 0.75 + v * 3);
                    return (
                      <path
                        key={j}
                        d={`M2 ${y} C140 ${y} 110 ${120 + b} 230 ${120 + b} S330 ${220 - y * 0.85} 458 ${220 - y * 0.85}`}
                      />
                    );
                  })}
                </svg>
                <p>{step.description}</p>
              </div>
            </div>
          ))}
        </fieldset>
      </div>
    </section>
  );
}
function Lab() {
  return (
    <section className="wrap block" id="tools" aria-labelledby="lab-title">
      <div className="lab">
        <div>
          <h2 id="lab-title">
            Локальная
            <br />
            лаборатория
          </h2>
          <p>{laboratory.description}</p>
        </div>
        <div>
          <h3>{laboratory.primary}</h3>
          <p>{laboratory.history}</p>
          <dl>
            {hardware.map((h) => (
              <div key={h.label}>
                <dt>{h.label}</dt>
                <dd>{h.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <details className="toolkit">
        <summary>
          <h3>Технологии и инструменты</h3>
          <i aria-hidden="true" />
        </summary>
        <dl>
          {skills.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}
function Personal() {
  return (
    <section
      className="personal block"
      id="about"
      aria-labelledby="about-title"
    >
      <div className="wrap">
        <div className="bio">
          <div>
            <h2 id="about-title">Обо мне</h2>
            <p>
              {profile.name}
              <br />
              {profile.age} года, {profile.city}
            </p>
          </div>
          <div>
            <p>{profile.intro}</p>
            <p>{profile.focus}</p>
            <div className="study">
              <strong>{education.university}</strong>
              <br />
              {education.institute}
              <br />
              {education.major}, {education.year}
            </div>
          </div>
        </div>
        <div className="services">
          <h3>Чем могу помочь</h3>
          <ul>
            {services.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
function Contacts() {
  return (
    <footer id="contacts" className="wrap">
      <h2>На связи</h2>
      <div className="links">
        {usableLinks([...contacts, ...(resume ? [resume] : [])]).map((l) => (
          <a key={l.href} href={l.href}>
            <span>{l.label}</span>
            {l.detail || ""}
            <Arrow angle={-45} />
          </a>
        ))}
      </div>
      <div className="foot">
        <Mark />
        <span>{profile.name}</span>
        <a href="#top">
          Наверх <Arrow angle={-90} />
        </a>
      </div>
    </footer>
  );
}
export default function App() {
  return (
    <div id="top">
      <a className="skip" href="#main">
        К содержимому
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Exhibition />
        <Process />
        <Lab />
        <Personal />
      </main>
      <Contacts />
    </div>
  );
}

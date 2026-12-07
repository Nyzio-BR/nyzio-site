"use client";

import { useEffect, useState } from "react";
import { dicts, LAUNCH_DATE_ISO, type Dict, type Lang } from "@/lib/i18n";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function useCountdown(targetIso: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = new Date(targetIso).getTime() - now;
  if (diff <= 0) {
    return { days: "00", hours: "00", mins: "00", secs: "00", done: true };
  }
  return {
    days: pad(Math.floor(diff / 86400000)),
    hours: pad(Math.floor((diff % 86400000) / 3600000)),
    mins: pad(Math.floor((diff % 3600000) / 60000)),
    secs: pad(Math.floor((diff % 60000) / 1000)),
    done: false,
  };
}

type FormStatus = "idle" | "sending" | "success" | "duplicate" | "error";

function WaitlistForm({ t, lang }: { t: Dict; lang: Lang }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState<"new" | "existing" | "">("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    if (
      name.trim().length < 2 ||
      !EMAIL_RE.test(email.trim()) ||
      company.trim().length < 2 ||
      (projectType !== "new" && projectType !== "existing")
    ) {
      setMessage(t["wl.required"]);
      setStatus("error");
      return;
    }
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          project_type: projectType,
          description: description.trim(),
          language: lang,
        }),
      });
      if (res.status === 201) {
        setStatus("success");
        return;
      }
      if (res.status === 409) {
        setStatus("duplicate");
        return;
      }
      setMessage(t["wl.error"]);
      setStatus("error");
    } catch {
      setMessage(t["wl.error"]);
      setStatus("error");
    }
  }

  if (status === "success" || status === "duplicate") {
    return (
      <div className="wl-success" role="status">
        <h3>{t["wl.successTitle"]}</h3>
        <p>{status === "duplicate" ? t["wl.duplicate"] : t["wl.successMsg"]}</p>
      </div>
    );
  }

  return (
    <form className="wl-card" onSubmit={onSubmit} noValidate>
      <h3>{t["wl.title"]}</h3>
      <p className="wl-sub">{t["wl.intro"]}</p>
      <div className="field-row">
        <div className="field">
          <label htmlFor="wl-name">
            {t["wl.name"]} <span className="req">*</span>
          </label>
          <input
            id="wl-name"
            type="text"
            autoComplete="name"
            placeholder={t["wl.namePh"]}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="wl-email">
            {t["wl.email"]} <span className="req">*</span>
          </label>
          <input
            id="wl-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder={t["form.ph"]}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="wl-company">
          {t["wl.company"]} <span className="req">*</span>
        </label>
        <input
          id="wl-company"
          type="text"
          autoComplete="organization"
          placeholder={t["wl.companyPh"]}
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          required
        />
      </div>
      <div className="field">
        <span
          id="wl-type-label"
          style={{ display: "block", fontWeight: 600, fontSize: "14.5px", marginBottom: 6 }}
        >
          {t["wl.type"]} <span className="req">*</span>
        </span>
        <div className="type-cards" role="radiogroup" aria-labelledby="wl-type-label">
          <label className="type-card">
            <input
              type="radio"
              name="project_type"
              value="new"
              checked={projectType === "new"}
              onChange={() => setProjectType("new")}
            />
            <b>{t["wl.typeNew"].split(" — ")[0]}</b>
            {t["wl.typeNew"].split(" — ")[1] ?? ""}
          </label>
          <label className="type-card">
            <input
              type="radio"
              name="project_type"
              value="existing"
              checked={projectType === "existing"}
              onChange={() => setProjectType("existing")}
            />
            <b>{t["wl.typeExisting"].split(" — ")[0]}</b>
            {t["wl.typeExisting"].split(" — ")[1] ?? ""}
          </label>
        </div>
      </div>
      <div className="field">
        <label htmlFor="wl-desc">{t["wl.desc"]}</label>
        <textarea
          id="wl-desc"
          rows={3}
          maxLength={500}
          placeholder={t["wl.descPh"]}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      {/* Honeypot: humans never see it; bots fill it and get silently dropped. */}
      <div aria-hidden="true" style={{ display: "none" }}>
        <label htmlFor="wl-website">Website</label>
        <input id="wl-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="btn wl-submit" type="submit" disabled={status === "sending"}>
        {status === "sending" ? t["wl.sending"] : t["wl.submit"]}
      </button>
      <p className="form-note">{t["wl.privacy"]}</p>
      {status === "error" && message && (
        <div className="form-msg show wl-error" role="alert">
          {message}
        </div>
      )}
    </form>
  );
}

export default function Home() {
  const [lang, setLang] = useState<Lang>("pt");
  useEffect(() => {
    const nav = (navigator.language || "pt").slice(0, 2);
    if (nav === "en" || nav === "es") setLang(nav);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  }, [lang]);

  const t = dicts[lang];
  const cd = useCountdown(LAUNCH_DATE_ISO);

  return (
    <>
      <header>
        <div className="wrap nav">
          <a className="brand" href="#top" aria-label="Nyzio">
            <img className="brand-logo" src="/nyzio-logo-c.svg" alt="Nyzio" width={138} height={30} />
            <span>{t["brand.sub"]}</span>
          </a>
          <div className="nav-right">
            <nav className="nav-links" aria-label="Main">
              <a href="#caminhos">{t["nav.paths"]}</a>
              <a href="#como-funciona">{t["nav.how"]}</a>
              <a href="#projeto-existente">{t["nav.existing"]}</a>
              <a href="#sua-cloud">{t["nav.cloud"]}</a>
              <a href="#lista-de-espera">{t["nav.waitlist"]}</a>
            </nav>
            <div className="lang" role="group" aria-label="Language / Idioma / Idioma">
              {(["pt", "en", "es"] as Lang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  data-lang={l}
                  aria-pressed={lang === l}
                  onClick={() => setLang(l)}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <span className="soon-note">
              <b>●</b> <span>{t["nav.soon"]}</span>
            </span>
          </div>
        </div>
      </header>

      <main id="top">
        <div className="hero">
          <div className="wrap hero-inner">
            <div>
              <p className="eyebrow">
                <b>nyzio.com.br</b> · {t["hero.eyebrow"]}
              </p>
              <h1 dangerouslySetInnerHTML={{ __html: t["hero.title"] }} />
              <p className="lead" dangerouslySetInnerHTML={{ __html: t["hero.lead"] }} />
              <p className="founder" dangerouslySetInnerHTML={{ __html: t["hero.founder"] }} />

              <div className="countdown" aria-label="Countdown">
                <div className="count-label">
                  <b>{t["count.label"]}</b>
                  <span>{t["count.sub"]}</span>
                </div>
                <div className="count-grid" role="timer" aria-live="off">
                  <div className="count-box">
                    <b>{cd.days}</b>
                    <span>{t["count.days"]}</span>
                  </div>
                  <div className="count-box">
                    <b>{cd.hours}</b>
                    <span>{t["count.hours"]}</span>
                  </div>
                  <div className="count-box">
                    <b>{cd.mins}</b>
                    <span>{t["count.mins"]}</span>
                  </div>
                  <div className="count-box">
                    <b>{cd.secs}</b>
                    <span>{t["count.secs"]}</span>
                  </div>
                </div>
                {cd.done && (
                  <p style={{ margin: "10px 0 0", fontWeight: 700, color: "var(--accent)" }}>
                    {t["count.done"]}
                  </p>
                )}
              </div>

              <div className="hero-cta">
                <a className="btn btn-hero" href="#lista-de-espera">
                  {t["hero.cta"]}
                </a>
                <p className="hero-cta-note">
                  <b>{t["hero.ctaNote"].split(" · ")[0]}</b>
                  {t["hero.ctaNote"].includes(" · ")
                    ? ` · ${t["hero.ctaNote"].split(" · ")[1]}`
                    : ""}
                </p>
                <a className="fallback-link" href="mailto:contato@nyzio.com.br">
                  {t["hero.fallback"]}
                </a>
              </div>

              <div className="facts">
                <span>{t["fact.1"]}</span>
                <span>{t["fact.2"]}</span>
                <span>{t["fact.3"]}</span>
              </div>
            </div>

            <div className="console" aria-label="Pipeline example">
              <div className="console-top">
                <span>{t["console.top"]}</span>
                <span>{t["console.badge"]}</span>
              </div>
              <div className="console-body">
                <div className="connections">
                  <div className="conn-head">
                    <b>{t["conn.title"]}</b>
                    <span>{t["conn.web"]}</span>
                  </div>
                  <div className="conn-row">
                    <span className="conn-ico" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.5 19a4.5 4.5 0 0 0 .4-8.98 6.5 6.5 0 0 0-12.7 1.6A4 4 0 0 0 6 19h11.5z" />
                      </svg>
                    </span>
                    <div className="conn-meta">
                      <b>{t["conn.cloud"]}</b>
                      <span>{t["conn.cloudsub"]}</span>
                    </div>
                    <span className="conn-status">{t["conn.status"]}</span>
                  </div>
                  <div className="conn-row">
                    <span className="conn-ico" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="6" cy="6" r="2.5" />
                        <circle cx="6" cy="18" r="2.5" />
                        <circle cx="18" cy="8" r="2.5" />
                        <path d="M6 8.5v7" />
                        <path d="M18 10.5c0 4-4.5 4.5-8 5" />
                      </svg>
                    </span>
                    <div className="conn-meta">
                      <b>GitHub</b>
                      <span>{t["conn.ghsub"]}</span>
                    </div>
                    <span className="conn-status">{t["conn.status2"]}</span>
                  </div>
                  <p className="conn-note">{t["conn.note"]}</p>
                </div>
                <ul className="steps">
                  <li>
                    <span className="n">01</span>
                    <div>
                      <b>{t["s1.t"]}</b>
                      <p>{t["s1.d"]}</p>
                    </div>
                    <span className="st ok">{t["st.done"]}</span>
                  </li>
                  <li>
                    <span className="n">02</span>
                    <div>
                      <b>{t["s2.t"]}</b>
                      <p>{t["s2.d"]}</p>
                    </div>
                    <span className="st ok">{t["st.done2"]}</span>
                  </li>
                  <li>
                    <span className="n">03</span>
                    <div>
                      <b>{t["s3.t"]}</b>
                      <p>{t["s3.d"]}</p>
                    </div>
                    <span className="st run">{t["st.run"]}</span>
                  </li>
                  <li>
                    <span className="n">04</span>
                    <div>
                      <b>{t["s4.t"]}</b>
                      <p>{t["s4.d"]}</p>
                    </div>
                    <span className="st">{t["st.wait"]}</span>
                  </li>
                </ul>
              </div>
              <div className="console-foot">
                <span>
                  {t["cf.region"]}: <b>{t["cf.yours"]}</b>
                </span>
                <span>
                  {t["cf.code"]}: <b>{t["cf.codeval"]}</b>
                </span>
                <span>
                  {t["cf.cost"]}: <b>{t["cf.on"]}</b>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* TWO PATHS */}
        <section id="caminhos">
          <div className="wrap">
            <div className="section-head">
              <span className="kicker">{t["paths.kicker"]}</span>
              <h2>{t["paths.title"]}</h2>
              <p>{t["paths.intro"]}</p>
            </div>
            <div className="paths">
              <article>
                <span className="tag">{t["pathN.tag"]}</span>
                <h3>{t["pathN.title"]}</h3>
                <p>{t["pathN.desc"]}</p>
                <ul>
                  <li>{t["pathN.1"]}</li>
                  <li>{t["pathN.2"]}</li>
                  <li>{t["pathN.3"]}</li>
                  <li>{t["pathN.4"]}</li>
                </ul>
              </article>
              <article>
                <span className="tag">{t["pathE.tag"]}</span>
                <h3>{t["pathE.title"]}</h3>
                <p>{t["pathE.desc"]}</p>
                <ul>
                  <li>{t["pathE.1"]}</li>
                  <li>{t["pathE.2"]}</li>
                  <li>{t["pathE.3"]}</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* HOW */}
        <section id="como-funciona" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="section-head">
              <span className="kicker">{t["how.kicker"]}</span>
              <h2>{t["how.title"]}</h2>
              <p>{t["how.intro"]}</p>
            </div>
            <div className="how-list">
              <article>
                <span className="n">01</span>
                <h3>{t["how1.t"]}</h3>
                <p>{t["how1.d"]}</p>
              </article>
              <article>
                <span className="n">02</span>
                <h3>{t["how2.t"]}</h3>
                <p>{t["how2.d"]}</p>
              </article>
              <article>
                <span className="n">03</span>
                <h3>{t["how3.t"]}</h3>
                <p>{t["how3.d"]}</p>
              </article>
              <article>
                <span className="n">04</span>
                <h3>{t["how4.t"]}</h3>
                <p>{t["how4.d"]}</p>
              </article>
            </div>
          </div>
        </section>

        {/* DELIVER */}
        <section id="o-que-entrega" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="section-head">
              <span className="kicker">{t["del.kicker"]}</span>
              <h2>{t["del.title"]}</h2>
              <p>{t["del.intro"]}</p>
            </div>
            <div className="deliver">
              {([1, 2, 3, 4, 5, 6] as const).map((n) => (
                <article key={n}>
                  <span className="dn">{pad(n)}</span>
                  <div>
                    <h3>{t[`d${n}.t`]}</h3>
                    <p>{t[`d${n}.d`]}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* EXISTING PROJECT */}
        <section id="projeto-existente" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="section-head">
              <span className="kicker">{t["ex.kicker"]}</span>
              <h2>{t["ex.title"]}</h2>
              <p>{t["ex.intro"]}</p>
            </div>
            <div className="existing-wrap">
              <div className="audit">
                <h3>{t["audit.t"]}</h3>
                <p>{t["audit.d"]}</p>
                <ul>
                  {([1, 2, 3, 4, 5] as const).map((n) => (
                    <li key={n}>
                      <span>{t[`a${n}`]}</span>
                      <span>{t[`a${n}m`]}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="modes">
                {([1, 2, 3] as const).map((n) => (
                  <article key={n}>
                    <h4>{t[`m${n}.t`]}</h4>
                    <p>{t[`m${n}.d`]}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* BYOC */}
        <section id="sua-cloud" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="byoc">
              <div>
                <span className="kicker">{t["byoc.kicker"]}</span>
                <h2>{t["byoc.title"]}</h2>
                <p dangerouslySetInnerHTML={{ __html: t["byoc.desc"] }} />
                <p className="mono" style={{ marginTop: 16, fontSize: "12.5px", color: "#7f8f82" }}>
                  nyzio.com.br · {t["byoc.foot"]}
                </p>
              </div>
              <ul className="byoc-list">
                {([1, 2, 3, 4] as const).map((n) => (
                  <li key={n}>
                    <b>{t[`b${n}.t`]}</b>
                    <span>{t[`b${n}.d`]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* WHO IT IS FOR */}
        <section id="para-quem" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="section-head">
              <span className="kicker">{t["who.kicker"]}</span>
              <h2>{t["who.title"]}</h2>
              <p>{t["who.intro"]}</p>
            </div>
            <div className="who-grid">
              {([1, 2, 3] as const).map((n) => (
                <article key={n}>
                  <h3>{t[`who.${n}t`]}</h3>
                  <p>{t[`who.${n}d`]}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* WAITLIST */}
        <section id="lista-de-espera" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="section-head">
              <span className="kicker">{t["wl.kicker"]}</span>
              <h2>{t["wl.title"]}</h2>
              <p>{t["wl.intro"]}</p>
            </div>
            <div className="wl-grid">
              <div className="wl-first">
                <h3>{t["wl.firstTitle"]}</h3>
                <p>{t["wl.intro"]}</p>
                <ul>
                  <li>{t["wl.first1"]}</li>
                  <li>{t["wl.first2"]}</li>
                  <li>{t["wl.first3"]}</li>
                </ul>
              </div>
              <WaitlistForm t={t} lang={lang} />
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <div className="foot">
            <div>
              <a className="brand" href="#top" style={{ textDecoration: "none" }}>
                <img className="brand-logo" src="/nyzio-logo-c.svg" alt="Nyzio" width={138} height={30} />
                <span>{t["brand.sub2"]}</span>
              </a>
              <p>{t["foot.desc"]}</p>
            </div>
            <nav className="foot-links" aria-label="Footer">
              <a href="#caminhos">{t["nav.paths2"]}</a>
              <a href="#projeto-existente">{t["nav.existing2"]}</a>
              <a href="#sua-cloud">{t["nav.cloud2"]}</a>
              <a href="#lista-de-espera">{t["nav.waitlist2"]}</a>
              <a href="mailto:contato@nyzio.com.br">contato@nyzio.com.br</a>
            </nav>
          </div>
          <div className="foot-bottom">
            <span>© 2026 NYZIO · nyzio.com.br</span>
            <span>{t["foot.status"]}</span>
          </div>
        </div>
      </footer>
    </>
  );
}

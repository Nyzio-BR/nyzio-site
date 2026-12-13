"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  Check,
  Cloud,
  FileCode2,
  FlaskConical,
  Gauge,
  GitPullRequest,
  History,
  KeyRound,
  Mail,
  Power,
  Receipt,
  Rocket,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  Users,
  Wrench,
} from "lucide-react";
import { dicts, LAUNCH_DATE_ISO, type Dict, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Ícone do GitHub (branch) — o lucide-react atual não traz mais ícones de marca. */
function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="18" cy="8" r="2.5" />
      <path d="M6 8.5v7" />
      <path d="M18 10.5c0 4-4.5 4.5-8 5" />
    </svg>
  );
}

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
      <Card className="border-primary/60 bg-accent/40" role="status">
        <CardHeader>
          <CardTitle className="font-display text-xl">{t["wl.successTitle"]}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            {status === "duplicate" ? t["wl.duplicate"] : t["wl.successMsg"]}
          </p>
        </CardContent>
      </Card>
    );
  }

  const typeCard = (value: "new" | "existing", label: string) => {
    const [head, ...rest] = label.split(" — ");
    return (
      <label
        className={cn(
          "block cursor-pointer rounded-lg border bg-background p-4 text-sm leading-relaxed transition-colors",
          "hover:border-primary/50 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50",
          projectType === value
            ? "border-primary bg-accent/50 ring-[3px] ring-ring/25"
            : "border-input"
        )}
      >
        <input
          type="radio"
          name="project_type"
          value={value}
          checked={projectType === value}
          onChange={() => setProjectType(value)}
          className="sr-only"
        />
        <b className="mb-0.5 block text-[15px]">{head}</b>
        {rest.join(" — ")}
      </label>
    );
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="font-display text-xl">{t["wl.title"]}</CardTitle>
        <p className="text-sm text-muted-foreground">{t["wl.intro"]}</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="wl-name">
                {t["wl.name"]} <span className="text-primary">*</span>
              </Label>
              <Input
                id="wl-name"
                type="text"
                autoComplete="name"
                placeholder={t["wl.namePh"]}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="wl-email">
                {t["wl.email"]} <span className="text-primary">*</span>
              </Label>
              <Input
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
          <div className="grid gap-2">
            <Label htmlFor="wl-company">
              {t["wl.company"]} <span className="text-primary">*</span>
            </Label>
            <Input
              id="wl-company"
              type="text"
              autoComplete="organization"
              placeholder={t["wl.companyPh"]}
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <span id="wl-type-label" className="text-sm font-semibold">
              {t["wl.type"]} <span className="text-primary">*</span>
            </span>
            <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-labelledby="wl-type-label">
              {typeCard("new", t["wl.typeNew"])}
              {typeCard("existing", t["wl.typeExisting"])}
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="wl-desc">{t["wl.desc"]}</Label>
            <Textarea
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
          <Button type="submit" size="xl" className="w-full" disabled={status === "sending"}>
            {status === "sending" ? t["wl.sending"] : t["wl.submit"]}
            {status !== "sending" && <ArrowRight />}
          </Button>
          <p className="text-[13px] leading-relaxed text-muted-foreground">{t["wl.privacy"]}</p>
          {status === "error" && message && (
            <div
              className="rounded-lg border border-destructive/50 bg-destructive/5 px-4 py-3 text-sm leading-relaxed"
              role="alert"
            >
              {message}
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}

function SectionHead({ kicker, title, intro }: { kicker: string; title: string; intro?: string }) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-primary">{kicker}</p>
      <h2 className="mt-2 text-3xl font-semibold leading-[1.12] tracking-tight sm:text-4xl">{title}</h2>
      {intro && <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">{intro}</p>}
    </div>
  );
}

const wrap = "mx-auto w-full max-w-[1120px] px-5";

/** Console de pipeline (exemplo ilustrativo) — cartão escuro premium. */
function PipelineConsole({ t, compact = false }: { t: Dict; compact?: boolean }) {
  const steps = [
    { n: "01", title: t["s1.t"], desc: t["s1.d"], status: t["st.done"], tone: "text-orange-400 border-orange-400/30 bg-orange-400/10" },
    { n: "02", title: t["s2.t"], desc: t["s2.d"], status: t["st.done2"], tone: "text-orange-400 border-orange-400/30 bg-orange-400/10" },
    { n: "03", title: t["s3.t"], desc: t["s3.d"], status: t["st.run"], tone: "text-amber-300 border-amber-300/30 bg-amber-300/10" },
    { n: "04", title: t["s4.t"], desc: t["s4.d"], status: t["st.wait"], tone: "text-zinc-400 border-white/15 bg-white/5" },
  ];
  const conns = [
    { icon: Cloud, title: t["conn.cloud"], sub: t["conn.cloudsub"], status: t["conn.status"] },
    { icon: GitHubIcon, title: "GitHub", sub: t["conn.ghsub"], status: t["conn.status2"] },
  ];
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141110] text-zinc-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-3 sm:px-5">
        <span className="font-mono text-xs text-zinc-400">{t["console.top"]}</span>
        <Badge variant="outline" className="border-amber-300/40 font-mono text-[10px] tracking-[0.06em] text-amber-300">
          {t["console.badge"]}
        </Badge>
      </div>
      <div className="p-4 sm:p-5">
        <div className="rounded-lg border border-white/10 bg-black/30 p-4">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <b className="font-display text-sm font-semibold text-white">{t["conn.title"]}</b>
            <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-zinc-500">{t["conn.web"]}</span>
          </div>
          <div className="grid gap-2">
            {conns.map((c) => (
              <div key={c.title} className="flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-black/30 text-orange-400">
                  <c.icon className="size-5" strokeWidth={1.8} />
                </span>
                <div className="min-w-0 flex-1">
                  <b className="block text-sm font-semibold leading-snug text-white">{c.title}</b>
                  <span className="block truncate text-xs leading-relaxed text-zinc-400">{c.sub}</span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-400/30 bg-orange-400/10 px-2.5 py-1 font-mono text-[11px] text-orange-300">
                  <span className="size-1.5 rounded-full bg-orange-400" />
                  {c.status}
                </span>
              </div>
            ))}
          </div>
          {!compact && <p className="mt-3 text-xs leading-relaxed text-zinc-400">{t["conn.note"]}</p>}
        </div>
        {!compact && (
          <ul className="mt-2">
            {steps.map((s) => (
              <li key={s.n} className="grid grid-cols-[36px_1fr] items-start gap-3 border-t border-white/10 py-3.5 sm:grid-cols-[44px_1fr_auto] sm:gap-3.5">
                <span className="pt-0.5 font-mono text-xs text-orange-400">{s.n}</span>
                <div className="min-w-0">
                  <b className="block text-sm font-semibold leading-snug">{s.title}</b>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-zinc-400">{s.desc}</p>
                </div>
                <span className={cn("col-start-2 mt-2 inline-flex w-fit rounded-full border px-2.5 py-1 font-mono text-[11px] sm:col-start-auto sm:mt-0", s.tone)}>
                  {s.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1.5 border-t border-white/10 bg-white/[0.03] px-4 py-3 font-mono text-xs text-zinc-400 sm:px-5">
        <span>{t["cf.region"]}: <b className="font-medium text-zinc-100">{t["cf.yours"]}</b></span>
        <span>{t["cf.code"]}: <b className="font-medium text-zinc-100">{t["cf.codeval"]}</b></span>
        <span>{t["cf.cost"]}: <b className="font-medium text-zinc-100">{t["cf.on"]}</b></span>
      </div>
    </div>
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

  const deliverIcons = [FileCode2, GitPullRequest, FlaskConical, Gauge, SlidersHorizontal, Wrench];
  const modeIcons = [Wrench, Activity, TrendingUp];
  const byocIcons = [ShieldCheck, Receipt, KeyRound, Power];
  const whoIcons = [Rocket, History, Users];
  const factIcons = [Cloud, GitHubIcon, ShieldCheck];

  return (
    <div className="min-h-screen">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b bg-background">
        <div className={cn(wrap, "flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3.5")}>
          <a className="flex items-center gap-3" href="#top" aria-label="Nyzio">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/nyzio-logo-c.svg" alt="Nyzio" width={138} height={30} className="logo-img h-[30px] w-auto" />
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground min-[420px]:block">
              {t["brand.sub"]}
            </span>
          </a>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <nav className="hidden items-center gap-5 lg:flex" aria-label="Main">
              {[
                ["#caminhos", t["nav.paths"]],
                ["#como-funciona", t["nav.how"]],
                ["#o-que-entrega", t["nav.deliver"]],
                ["#sua-cloud", t["nav.cloud"]],
                ["#para-quem", t["nav.who"]],
              ].map(([href, label]) => (
                <a key={href} href={href} className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground">
                  {label}
                </a>
              ))}
            </nav>
            <div className="flex overflow-hidden rounded-md border" role="group" aria-label="Language / Idioma / Idioma">
              {(["pt", "en", "es"] as Lang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={lang === l}
                  onClick={() => setLang(l)}
                  className={cn(
                    "min-h-9 px-3 font-mono text-xs font-medium transition-colors",
                    lang === l ? "bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground"
                  )}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <a href="#lista-de-espera">{t["nav.cta"]}</a>
            </Button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="border-b">
          <div className={cn(wrap, "grid items-start gap-12 py-14 sm:py-[72px] lg:grid-cols-[1.02fr_0.98fr] lg:gap-14")}>
            <div className="min-w-0">
              <Badge variant="outline" className="gap-2 py-1 pl-2 pr-3 text-xs font-medium text-muted-foreground">
                <span className="size-1.5 rounded-full bg-primary" />
                <span className="font-mono">nyzio.com.br</span>
                <span aria-hidden="true">·</span>
                {t["hero.eyebrow"]}
              </Badge>
              <h1
                className="mt-5 max-w-[18ch] text-4xl font-semibold leading-[1.08] tracking-tight sm:text-[54px] [&_u]:underline [&_u]:decoration-primary [&_u]:decoration-4 [&_u]:underline-offset-8"
                dangerouslySetInnerHTML={{ __html: t["hero.title"] }}
              />
              <p
                className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted-foreground [&_strong]:text-foreground"
                dangerouslySetInnerHTML={{ __html: t["hero.lead"] }}
              />
              <p
                className="mt-6 max-w-[58ch] border-l-2 border-primary/50 pl-4 text-[15px] leading-relaxed text-muted-foreground [&_b]:text-foreground"
                dangerouslySetInnerHTML={{ __html: t["hero.founder"] }}
              />

              <div className="mt-8" aria-label="Countdown">
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                  <b className="text-sm font-bold">
                    {t["count.label"]} · {t["count.sub"]}
                  </b>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-primary" />
                    {t["nav.soon"]}
                  </span>
                </div>
                <div className="grid max-w-[520px] grid-cols-2 gap-2 sm:grid-cols-4" role="timer" aria-live="off">
                  {[
                    [cd.days, t["count.days"]],
                    [cd.hours, t["count.hours"]],
                    [cd.mins, t["count.mins"]],
                    [cd.secs, t["count.secs"]],
                  ].map(([value, label]) => (
                    <Card key={label} className="gap-0 rounded-lg px-3.5 py-3 shadow-none">
                      <b className="font-mono text-[30px] font-medium leading-none tabular-nums">{value}</b>
                      <span className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">{label}</span>
                    </Card>
                  ))}
                </div>
                {cd.done && <p className="mt-3 font-bold text-primary">{t["count.done"]}</p>}
              </div>

              <div className="mt-8">
                <Button asChild size="xl">
                  <a href="#lista-de-espera">
                    {t["hero.cta"]}
                    <ArrowRight />
                  </a>
                </Button>
                <p className="mt-3 text-sm text-muted-foreground">
                  <b className="font-bold text-primary">{t["hero.ctaNote"].split(" · ")[0]}</b>
                  {t["hero.ctaNote"].includes(" · ") ? ` · ${t["hero.ctaNote"].split(" · ")[1]}` : ""}
                </p>
                <a className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-muted-foreground underline underline-offset-4 hover:text-foreground" href="mailto:contato@nyzio.com.br">
                  <Mail className="size-3.5" />
                  {t["hero.fallback"]}
                </a>
              </div>
            </div>

            <div className="min-w-0">
              <PipelineConsole t={t} />
            </div>
          </div>

          {/* Faixa de fatos */}
          <div className="border-t">
            <div className={cn(wrap, "grid gap-3 py-5 sm:grid-cols-3")}>
              {[t["fact.1"], t["fact.2"], t["fact.3"]].map((fact, i) => {
                const Icon = factIcons[i];
                return (
                  <span key={fact} className="flex items-center gap-2.5 text-sm font-semibold">
                    <Icon className="size-4 shrink-0 text-primary" />
                    {fact}
                  </span>
                );
              })}
            </div>
          </div>
        </section>

        {/* DOIS CAMINHOS */}
        <section id="caminhos" className="scroll-mt-24 py-16 sm:py-20">
          <div className={wrap}>
            <SectionHead kicker={t["paths.kicker"]} title={t["paths.title"]} intro={t["paths.intro"]} />
            <div className="grid gap-5 lg:grid-cols-[1.12fr_0.88fr]">
              <Card className="shadow-none">
                <CardHeader>
                  <Badge variant="secondary" className="font-mono text-[11px] uppercase tracking-[0.06em] text-accent-foreground">
                    <Rocket className="size-3.5" />
                    {t["pathN.tag"]}
                  </Badge>
                  <CardTitle className="mt-2 font-display text-[23px] leading-tight tracking-tight">{t["pathN.title"]}</CardTitle>
                  <p className="text-[15px] leading-relaxed text-muted-foreground">{t["pathN.desc"]}</p>
                </CardHeader>
                <CardContent>
                  <ul className="grid gap-2.5 text-[15px] text-muted-foreground">
                    {[t["pathN.1"], t["pathN.2"], t["pathN.3"], t["pathN.4"]].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-1 size-4 shrink-0 text-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              <Card className="shadow-none">
                <CardHeader>
                  <Badge variant="secondary" className="font-mono text-[11px] uppercase tracking-[0.06em] text-accent-foreground">
                    <History className="size-3.5" />
                    {t["pathE.tag"]}
                  </Badge>
                  <CardTitle className="mt-2 font-display text-[23px] leading-tight tracking-tight">{t["pathE.title"]}</CardTitle>
                  <p className="text-[15px] leading-relaxed text-muted-foreground">{t["pathE.desc"]}</p>
                </CardHeader>
                <CardContent>
                  <ul className="grid gap-2.5 text-[15px] text-muted-foreground">
                    {[t["pathE.1"], t["pathE.2"], t["pathE.3"]].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-1 size-4 shrink-0 text-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* COMO FUNCIONA */}
        <section id="como-funciona" className="scroll-mt-24 border-t py-16 sm:py-20">
          <div className={wrap}>
            <SectionHead kicker={t["how.kicker"]} title={t["how.title"]} intro={t["how.intro"]} />
            <div className="border-t">
              {([1, 2, 3, 4] as const).map((n) => (
                <article key={n} className="grid gap-2 border-b py-6 sm:grid-cols-[72px_260px_1fr] sm:gap-6">
                  <span className="font-mono text-sm text-primary">{pad(n)}</span>
                  <h3 className="font-display text-lg font-semibold leading-snug">{t[`how${n}.t`]}</h3>
                  <p className="max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground">{t[`how${n}.d`]}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* O QUE ENTREGA */}
        <section id="o-que-entrega" className="scroll-mt-24 border-t py-16 sm:py-20">
          <div className={wrap}>
            <SectionHead kicker={t["del.kicker"]} title={t["del.title"]} intro={t["del.intro"]} />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {([1, 2, 3, 4, 5, 6] as const).map((n) => {
                const Icon = deliverIcons[n - 1];
                return (
                  <Card key={n} className="gap-0 shadow-none">
                    <CardHeader>
                      <span className="flex items-center justify-between">
                        <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                          <Icon className="size-5" strokeWidth={1.8} />
                        </span>
                        <span className="font-mono text-xs text-muted-foreground">{pad(n)}</span>
                      </span>
                      <CardTitle className="mt-3 font-display text-[17px] leading-snug">{t[`d${n}.t`]}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-[15px] leading-relaxed text-muted-foreground">{t[`d${n}.d`]}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* PROJETO EXISTENTE */}
        <section id="projeto-existente" className="scroll-mt-24 border-t py-16 sm:py-20">
          <div className={wrap}>
            <SectionHead kicker={t["ex.kicker"]} title={t["ex.title"]} intro={t["ex.intro"]} />
            <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-12">
              <Card className="shadow-none">
                <CardHeader>
                  <CardTitle className="font-display text-lg">{t["audit.t"]}</CardTitle>
                  <p className="text-sm leading-relaxed text-muted-foreground">{t["audit.d"]}</p>
                </CardHeader>
                <CardContent>
                  <ul>
                    {([1, 2, 3, 4, 5] as const).map((n) => (
                      <li key={n} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t py-3 text-[15px] first:border-t-0 first:pt-0">
                        <span>{t[`a${n}`]}</span>
                        <Badge variant="secondary" className="font-mono text-[11px] font-normal text-muted-foreground">
                          {t[`a${n}m`]}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              <div>
                {([1, 2, 3] as const).map((n) => {
                  const Icon = modeIcons[n - 1];
                  return (
                    <article key={n} className="flex gap-4 border-b py-5 first:pt-0">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <Icon className="size-5" strokeWidth={1.8} />
                      </span>
                      <div>
                        <h4 className="font-display text-[17px] font-semibold">{t[`m${n}.t`]}</h4>
                        <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{t[`m${n}.d`]}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SUA CLOUD / BYOC */}
        <section id="sua-cloud" className="scroll-mt-24 border-t py-16 sm:py-20">
          <div className={wrap}>
            <div className="grid gap-10 rounded-2xl bg-[#171310] p-6 text-zinc-100 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-orange-400">{t["byoc.kicker"]}</p>
                <h2 className="mt-2 font-display text-3xl font-semibold leading-[1.12] tracking-tight text-white sm:text-4xl">
                  {t["byoc.title"]}
                </h2>
                <p
                  className="mt-3 text-base leading-relaxed text-zinc-400"
                  dangerouslySetInnerHTML={{ __html: t["byoc.desc"] }}
                />
                <div className="mt-7">
                  <PipelineConsole t={t} compact />
                </div>
                <p className="mt-5 font-mono text-xs text-zinc-500">
                  nyzio.com.br · {t["byoc.foot"]}
                </p>
              </div>
              <ul>
                {([1, 2, 3, 4] as const).map((n) => {
                  const Icon = byocIcons[n - 1];
                  return (
                    <li key={n} className="flex gap-4 border-t border-white/10 py-5 first:border-t-0 first:pt-0">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-orange-400">
                        <Icon className="size-5" strokeWidth={1.8} />
                      </span>
                      <div>
                        <b className="block text-[15px] font-semibold text-white">{t[`b${n}.t`]}</b>
                        <span className="mt-0.5 block text-sm leading-relaxed text-zinc-400">{t[`b${n}.d`]}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* PARA QUEM É */}
        <section id="para-quem" className="scroll-mt-24 border-t py-16 sm:py-20">
          <div className={wrap}>
            <SectionHead kicker={t["who.kicker"]} title={t["who.title"]} intro={t["who.intro"]} />
            <div className="grid gap-5 md:grid-cols-3">
              {([1, 2, 3] as const).map((n) => {
                const Icon = whoIcons[n - 1];
                return (
                  <Card key={n} className="gap-0 shadow-none">
                    <CardHeader>
                      <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <Icon className="size-5" strokeWidth={1.8} />
                      </span>
                      <CardTitle className="mt-3 font-display text-[17px]">{t[`who.${n}t`]}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-[15px] leading-relaxed text-muted-foreground">{t[`who.${n}d`]}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 border-t py-16 sm:py-20">
          <div className={wrap}>
            <SectionHead kicker={t["faq.kicker"]} title={t["faq.title"]} />
            <Accordion type="single" collapsible className="max-w-3xl">
              {([1, 2, 3, 4, 5, 6] as const).map((n) => (
                <AccordionItem key={n} value={`faq-${n}`}>
                  <AccordionTrigger>{t[`faq.q${n}`]}</AccordionTrigger>
                  <AccordionContent>{t[`faq.a${n}`]}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* LISTA DE ESPERA */}
        <section id="lista-de-espera" className="scroll-mt-24 border-t py-16 sm:py-20">
          <div className={wrap}>
            <SectionHead kicker={t["wl.kicker"]} title={t["wl.title"]} intro={t["wl.intro"]} />
            <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
              <Card className="shadow-none">
                <CardHeader>
                  <CardTitle className="font-display text-lg">{t["wl.firstTitle"]}</CardTitle>
                  <p className="text-sm leading-relaxed text-muted-foreground">{t["wl.intro"]}</p>
                </CardHeader>
                <CardContent>
                  <ul>
                    {[t["wl.first1"], t["wl.first2"], t["wl.first3"]].map((item) => (
                      <li key={item} className="flex items-start gap-2.5 border-t py-3.5 text-[15px] first:border-t-0 first:pt-0">
                        <Check className="mt-1 size-4 shrink-0 text-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Separator className="my-2" />
                  <p className="pt-3 font-mono text-xs text-muted-foreground">
                    {t["count.label"]} · {t["count.sub"]}
                  </p>
                </CardContent>
              </Card>
              <WaitlistForm t={t} lang={lang} />
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t bg-secondary/60">
        <div className={cn(wrap, "py-10")}>
          <div className="flex flex-wrap justify-between gap-8">
            <div className="max-w-[480px]">
              <a className="flex items-center gap-3" href="#top" aria-label="Nyzio">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/nyzio-logo-c.svg" alt="Nyzio" width={138} height={30} className="logo-img h-[30px] w-auto" />
                <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground">{t["brand.sub2"]}</span>
              </a>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t["foot.desc"]}</p>
            </div>
            <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold" aria-label="Footer">
              <a href="#caminhos" className="hover:text-primary">{t["nav.paths2"]}</a>
              <a href="#projeto-existente" className="hover:text-primary">{t["nav.existing2"]}</a>
              <a href="#sua-cloud" className="hover:text-primary">{t["nav.cloud2"]}</a>
              <a href="#lista-de-espera" className="hover:text-primary">{t["nav.waitlist2"]}</a>
              <a href="mailto:contato@nyzio.com.br" className="hover:text-primary">contato@nyzio.com.br</a>
            </nav>
          </div>
          <Separator className="my-6" />
          <div className="flex flex-wrap justify-between gap-2 font-mono text-xs text-muted-foreground">
            <span>© 2026 NYZIO · nyzio.com.br</span>
            <span>{t["foot.status"]}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

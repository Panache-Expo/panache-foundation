import { PhonePreview } from "@/components/PhonePreview";
import { BusinessTester, TesterReceipt } from "@/components/BusinessTester";
import "./app-preview.css";
import { InkText } from "@/components/InkText";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Copy, Play } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Footer } from "@/components/Footer";
import { SiteNav } from "@/components/SiteNav";
import { WhatsAppLogo } from "@/components/WhatsAppLogo";
import { trackEvent } from "@/lib/analytics";
import { ciyesWhatsApp } from "../../shared/support.js";
import { CYES_WHATSAPP_CHANNEL_URL } from "@/lib/registration-links";
import {
  CIYES_HOME_CONTENT,
  CIYES_PRO_MONTHLY_XAF,
  CIYES_PRO_NORMAL_MONTHLY_XAF,
  CIYES_PRO_PLANS,
  CIYES_WAITLIST_URL,
  detectCiyesLang,
  formatCiyesPrice,
  normalizeWhatsAppNumber,
  saveCiyesLang,
  type CiyesLang,
  type CiyesPhoneOs,
  type CiyesWaitlistRole,
} from "@/lib/ciyes-home-content";
import { CIYES_DONATE_CONTENT } from "@/lib/ciyes-donate-content";

const WAITLIST_API_URL =
  import.meta.env.VITE_CIYES_WAITLIST_API_URL || "/api/ciyes-waitlist";

const featurePhotos = ["tailor", "nkeng", "summit"];
const DOTS = ["#156D3B", "#1875D2", "#CC2129", "#E7B008"];
const ROLES: CiyesWaitlistRole[] = ["entrepreneur", "organiser", "ngo", "customer"];
const PHONE_OPTIONS: { value: CiyesPhoneOs; label: string }[] = [
  { value: "android", label: "Android" },
  { value: "iphone", label: "iPhone" },
];

const panel =
  "rounded-[20px] border border-black/8 bg-white/80 shadow-soft";
const displayHeading =
  "font-display font-bold leading-[1.06] tracking-[-0.025em] text-ink";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-cyes-green";
const focusRingDark =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#171411]";
const waitlistInput =
  "mt-2 h-12 rounded-lg border-ink/45 bg-white px-4 text-base text-ink placeholder:text-ink/60 shadow-none focus-visible:ring-primary";

type Status = "idle" | "sending" | "success" | "already" | "error";

const scrollToId = (id: string, behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth") => {
  document.getElementById(id)?.scrollIntoView({ behavior, block: "start" });
};

const readSource = () => {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("ref") || params.get("utm_source") || "";
  const clean = raw.toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 40);
  return clean || null;
};

const CiyesAppHome = ({ focusWaitlist = false }: { focusWaitlist?: boolean }) => {
  const [lang, setLang] = useState<CiyesLang>(() => detectCiyesLang());
  const t = CIYES_HOME_CONTENT[lang];
  const donateBand = CIYES_DONATE_CONTENT[lang].band;
  const videoRef = useRef<HTMLVideoElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const [heroInView, setHeroInView] = useState(true);
  const [feature, setFeature] = useState(0);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const stepTitleRef = useRef<HTMLHeadingElement>(null);
  const [role, setRole] = useState<CiyesWaitlistRole | null>(null);
  const [phoneOs, setPhoneOs] = useState<CiyesPhoneOs | null>(null);
  const [website, setWebsite] = useState(""); // honeypot: real people never see this field
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Partial<Record<"name" | "phone" | "role" | "form", string>>>({});
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const copyTimer = useRef<number>();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", t.meta.description);
  }, [lang, t]);

  // /waitlist and any #hash (waitlist, features, pricing, faq) land on that section,
  // after the app's scroll-to-top on route change.
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    const target = focusWaitlist ? "waitlist" : hash;
    if (!target) return;
    const timer = window.setTimeout(() => scrollToId(target, "instant"), 180);
    return () => window.clearTimeout(timer);
  }, [focusWaitlist]);

  // Keep the floating shortcut off the video controls and the waitlist form.
  useEffect(() => {
    const node = heroRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setHeroInView(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const clearError = (key: "name" | "phone" | "role") =>
    setErrors((current) => (current[key] || current.form ? { ...current, [key]: undefined, form: undefined } : current));

  // The waitlist is three short steps: name + WhatsApp, who you are, which phone.
  const showStep = (next: 1 | 2 | 3) => {
    setStep(next);
    trackEvent("ciyes_waitlist_step", { step: next, lang });
    // Move keyboard and screen-reader focus to the new step's question.
    window.setTimeout(() => stepTitleRef.current?.focus({ preventScroll: true }), 30);
  };

  const detailsErrors = () => {
    const nextErrors: typeof errors = {};
    if (name.trim().length < 2) nextErrors.name = t.waitlist.errors.name;
    if (!normalizeWhatsAppNumber(phone)) nextErrors.phone = t.waitlist.errors.phone;
    return nextErrors;
  };

  const nextFromDetails = () => {
    const nextErrors = detailsErrors();
    setErrors(nextErrors);
    if (!Object.keys(nextErrors).length) showStep(2);
  };

  const pickRole = (value: CiyesWaitlistRole) => {
    setRole(value);
    clearError("role");
    window.setTimeout(() => showStep(3), 220); // a beat to show the choice, then move on
  };

  const switchLang = () => {
    const next: CiyesLang = lang === "en" ? "fr" : "en";
    setLang(next);
    saveCiyesLang(next);
    setErrors({});
    const url = new URL(window.location.href);
    url.searchParams.set("lang", next);
    window.history.replaceState(null, "", url.toString());
  };

  const goToWaitlist = () => {
    scrollToId("waitlist");
    window.setTimeout(() => {
      const target = step === 1 ? document.getElementById("ciyes-name") : stepTitleRef.current;
      target?.focus({ preventScroll: true });
    }, 500);
  };

  const watchVideo = () => {
    scrollToId(window.matchMedia("(min-width: 1024px)").matches ? "film-and-waitlist" : "video");
    videoRef.current?.play().catch(() => videoRef.current?.focus({ preventScroll: true }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (step === 1) {
      nextFromDetails(); // Enter on the first step means "Next"
      return;
    }
    if (step === 2) return;
    const missing = detailsErrors();
    if (Object.keys(missing).length) {
      setErrors(missing);
      showStep(1);
      return;
    }
    if (!role) {
      setErrors({ role: t.waitlist.errors.role });
      showStep(2);
      return;
    }

    setErrors({});
    setStatus("sending");
    try {
      const response = await fetch(WAITLIST_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: name.trim(),
          whatsappPhone: normalizeWhatsAppNumber(phone),
          role,
          phoneOs,
          language: lang,
          source: readSource(),
          website,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload?.ok) {
        if (payload?.field === "whatsappPhone") {
          setErrors({ phone: t.waitlist.errors.phone });
          setStatus("idle");
          showStep(1);
          return;
        }
        throw new Error(payload?.message || "Waitlist request failed");
      }
      setStatus(payload.already ? "already" : "success");
      requestAnimationFrame(() => {
        scrollToId("waitlist", "instant");
        document.getElementById("waitlist-title")?.focus({ preventScroll: true });
      });
      trackEvent("ciyes_waitlist_join", { role, lang, already: Boolean(payload.already), source: readSource() });
    } catch {
      setErrors({ form: t.waitlist.errors.generic });
      setStatus("error");
    }
  };

  const shareText = `${t.waitlist.shareMessage} ${CIYES_WAITLIST_URL}`;
  const shareHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const done = status === "success" || status === "already";
  const testerId = new URLSearchParams(window.location.search).get("tester");

  const copyShareMessage = async () => {
    trackEvent("ciyes_waitlist_share", { method: "copy", lang, already: status === "already" });
    let ok = false;
    try {
      await navigator.clipboard.writeText(shareText);
      ok = true;
    } catch {
      // Older browsers or no clipboard permission: fall back to a hidden textarea.
      const area = document.createElement("textarea");
      area.value = shareText;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      area.remove();
    }
    setCopyState(ok ? "copied" : "failed");
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyState("idle"), ok ? 2500 : 6000);
  };

  return (
    <div className="calm-site min-h-screen bg-white text-[#14110f] selection:bg-cyes-green/20 selection:text-ink">
      <SiteNav lang={lang} onSwitchLang={switchLang} />
      <main data-app-home="" className="relative overflow-x-clip">
        <div className="relative mx-auto w-full">
          <div className="max-w-full px-5 sm:px-14 lg:px-18">
            <div ref={heroRef} className="app-intro">
              <section className="app-launch">
                <div className="app-pitch">
                  <h1 data-sequence="">
                    {t.hero.headline.map(line => <span key={line}>{line}</span>)}
                  </h1>
                  <InkText intro className="app-description">{t.hero.text}</InkText>
                  <div className="app-actions">
                    <Button onClick={goToWaitlist} className={`bg-primary text-white hover:bg-primary/90 ${focusRing}`}>
                      {t.hero.primary}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <button type="button" onClick={watchVideo} className={`app-play ${focusRing}`}>
                      <Play size={15} fill="currentColor" aria-hidden="true" />
                      {t.hero.secondary}
                    </button>
                  </div>
                  <p className="app-release">{t.hero.meta}</p>
                </div>
                <PhonePreview lang={lang} />
              </section>

              <section id="features" aria-label={lang === "fr" ? "Fonctionnalités de CIYES" : "CIYES features"} className="scroll-mt-24">
                <div className="feature-photos" data-sequence="">
                  {t.hero.pillars.map(({ title, text }, i) => (
                    <button key={featurePhotos[i]} type="button" aria-pressed={feature === i}
                      onPointerEnter={event => { if (event.pointerType === "mouse") setFeature(i); }}
                      onFocus={() => setFeature(i)} onClick={() => setFeature(i)}>
                      <img src={`/ciyes/${featurePhotos[i]}.webp`} alt="" loading="lazy" />
                      <span className="feature-caption">
                        <strong>{title}</strong>
                        <span><span>{text}</span></span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <div id="film-and-waitlist" className="app-preview-grid scroll-mt-12 !max-w-[1200px] mx-auto">
                <div id="video" className="scroll-mt-24 max-lg:order-last">
                  <h2 className="review-title hidden lg:block">
                    {lang === "fr" ? "Télécharge CIYES" : "Get the app"}{" "}
                    <em>{lang === "fr" ? "dès sa sortie." : "at launch."}</em>
                  </h2>
                  <p className="programme-copy hidden lg:block">
                    {lang === "fr"
                      ? "CIYES arrive en 2027 sur iPhone et Android."
                      : "CIYES launches on iPhone and Android in 2027."}
                  </p>
                  <video
                    key={lang}
                    ref={videoRef}
                    className="mt-6 aspect-video w-full rounded-[20px] bg-ink"
                    controls
                    playsInline
                    preload="none"
                    poster={`/videos/ciyes-${lang}-poster.jpg`}
                    aria-label={t.hero.videoLabel}
                  >
                    <source src={`/videos/ciyes-${lang}.mp4`} type="video/mp4" />
                  </video>
                  <p className="mt-3">{lang === "fr" ? "Noël avec CIYES" : "Christmas with CIYES"}</p>
                </div>

                <section
                  id="waitlist"
                  data-tester={testerId || (done && role === "entrepreneur") ? "" : undefined}
                  aria-labelledby="waitlist-title"
                  className={`scroll-mt-24 rounded-2xl border border-black/15 p-5 md:p-9 ${done ? "bg-ink text-white" : "bg-white text-ink"}`}
                >
                  {testerId ? (
                    <TesterReceipt id={testerId} lang={lang} />
                  ) : done ? (
                    <div className="flex min-h-[26rem] flex-col justify-center">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366]">
                        <Check className="h-6 w-6 text-ink" aria-hidden="true" />
                      </span>
                      <h2
                        id="waitlist-title"
                        tabIndex={-1}
                        className="mt-5 font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.06] tracking-[-0.025em]"
                      >
                        {status === "already" ? t.waitlist.alreadyTitle : t.waitlist.successTitle}
                      </h2>
                      <p className="mt-3 max-w-[28rem] font-sans text-base leading-relaxed text-white/72">
                        {role === "entrepreneur"
                          ? (lang === "fr" ? "Ta place est gratuite. Tu peux aussi choisir de tester CIYES Pro." : "Your place is free. Testing CIYES Pro is optional.")
                          : status === "already" ? t.waitlist.alreadyText : t.waitlist.successText}
                      </p>
                      {role === "entrepreneur" && <BusinessTester lang={lang} phone={phone} />}

                      <ol className="mt-6 divide-y divide-white/12 border-t border-white/12">
                        <li className="py-5">
                          <h3 className="flex items-center gap-3 font-sans text-lg font-semibold tracking-[-0.02em]">
                            <span
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white font-sans text-sm font-bold text-ink"
                              aria-hidden="true"
                            >
                              1
                            </span>
                            {t.waitlist.shareStep.title}
                          </h3>
                          <blockquote className="mt-3 select-all rounded-[1rem] border border-white/10 bg-white/[0.06] px-4 py-3 font-sans text-sm leading-relaxed text-white/84">
                            {shareText}
                          </blockquote>
                          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                            <a
                              href={shareHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                trackEvent("ciyes_waitlist_share", {
                                  method: "whatsapp",
                                  lang,
                                  already: status === "already",
                                })
                              }
                              className={`inline-flex h-11 items-center justify-center rounded-full bg-white px-5 font-sans text-sm font-semibold text-ink transition-colors hover:bg-white/92 ${focusRingDark}`}
                            >
                              <WhatsAppLogo className="mr-2 h-4 w-4 text-[#25D366]" />
                              {t.waitlist.shareStep.whatsapp}
                            </a>
                            <button
                              type="button"
                              onClick={copyShareMessage}
                              className={`inline-flex h-11 items-center justify-center rounded-full border border-white/16 px-5 font-sans text-sm font-semibold text-white transition-colors hover:bg-white/[0.08] ${focusRingDark}`}
                            >
                              {copyState === "copied" ? (
                                <Check className="mr-2 h-4 w-4 text-[#25D366]" aria-hidden="true" />
                              ) : (
                                <Copy className="mr-2 h-4 w-4" aria-hidden="true" />
                              )}
                              {copyState === "copied" ? t.waitlist.shareStep.copied : t.waitlist.shareStep.copy}
                            </button>
                          </div>
                          <p className="sr-only" aria-live="polite">
                            {copyState === "copied" ? t.waitlist.shareStep.copied : ""}
                          </p>
                          {copyState === "failed" ? (
                            <p className="mt-2 font-sans text-xs text-white/64">
                              {t.waitlist.shareStep.copyFailed}
                            </p>
                          ) : null}
                        </li>
                        <li className="pt-5">
                          <h3 className="flex items-center gap-3 font-sans text-lg font-semibold tracking-[-0.02em]">
                            <span
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white font-sans text-sm font-bold text-ink"
                              aria-hidden="true"
                            >
                              2
                            </span>
                            {t.waitlist.channelStep.title}
                          </h3>
                          <p className="mt-2 font-sans text-sm leading-relaxed text-white/68">
                            {t.waitlist.channelStep.text}
                          </p>
                          <a
                            href={CYES_WHATSAPP_CHANNEL_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              trackEvent("ciyes_waitlist_channel", { lang, already: status === "already" })
                            }
                            className={`mt-3 inline-flex h-11 items-center justify-center rounded-full bg-[#25D366] px-5 font-sans text-sm font-semibold text-[#0b2e17] transition-colors hover:bg-[#22c55e] ${focusRingDark}`}
                          >
                            <WhatsAppLogo className="mr-2 h-4 w-4" />
                            {t.waitlist.channelStep.cta}
                            <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
                          </a>
                        </li>
                      </ol>
                    </div>
                  ) : (
                    <>
                      <h2
                        id="waitlist-title"
                        className="text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.06] tracking-[-0.025em]"
                      >
                        {t.waitlist.title}
                      </h2>
                      <p className="mt-3 max-w-[28rem] font-sans text-sm leading-relaxed text-ink/75 md:text-base">
                        {t.waitlist.text}
                      </p>

                      <form onSubmit={submit} noValidate className="mt-6">
                        <div className="flex items-center justify-between gap-4">
                          <p className="font-sans text-xs font-semibold text-ink/75" aria-live="polite">
                            {t.waitlist.steps.progress(step)}
                          </p>
                          {step > 1 ? (
                            <button
                              type="button"
                              onClick={() => showStep(step === 3 ? 2 : 1)}
                              className={`inline-flex items-center gap-1 rounded-full px-1 font-sans text-xs font-semibold text-ink/75 transition-colors hover:text-primary ${focusRing}`}
                            >
                              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                              {t.waitlist.steps.back}
                            </button>
                          ) : null}
                        </div>
                        <div className="mt-2 grid grid-cols-3 gap-1.5" aria-hidden="true">
                          {[1, 2, 3].map((n) => (
                            <span
                              key={n}
                              className={`h-1 rounded-full transition-colors duration-300 ${n <= step ? "bg-primary" : "bg-ink/15"}`}
                            />
                          ))}
                        </div>

                        <div className="mt-6 min-h-[18.5rem]">
                          <h3
                            ref={stepTitleRef}
                            tabIndex={-1}
                            className="font-sans text-xl font-semibold tracking-[-0.03em] text-ink outline-none"
                          >
                            {step === 1
                              ? t.waitlist.steps.details
                              : step === 2
                                ? t.waitlist.steps.who
                                : t.waitlist.steps.device}
                          </h3>

                          {step === 1 ? (
                            <div className="mt-4 space-y-4">
                              <div>
                                <Label
                                  htmlFor="ciyes-name"
                                  className="font-sans text-sm font-semibold text-ink/75"
                                >
                                  {t.waitlist.name}
                                </Label>
                                <Input
                                  id="ciyes-name"
                                  value={name}
                                  onChange={(e) => {
                                    setName(e.target.value);
                                    clearError("name");
                                  }}
                                  autoComplete="name"
                                  className={waitlistInput}
                                  aria-invalid={Boolean(errors.name)}
                                />
                                {errors.name ? (
                                  <p className="mt-1.5 font-sans text-sm text-red-800">{errors.name}</p>
                                ) : null}
                              </div>
                              <div>
                                <Label
                                  htmlFor="ciyes-phone"
                                  className="font-sans text-sm font-semibold text-ink/75"
                                >
                                  {t.waitlist.phone}
                                </Label>
                                <Input
                                  id="ciyes-phone"
                                  type="tel"
                                  inputMode="tel"
                                  autoComplete="tel"
                                  placeholder={t.waitlist.phonePlaceholder}
                                  value={phone}
                                  onChange={(e) => {
                                    setPhone(e.target.value);
                                    clearError("phone");
                                  }}
                                  className={waitlistInput}
                                  aria-invalid={Boolean(errors.phone)}
                                />
                                {errors.phone ? (
                                  <p className="mt-1.5 font-sans text-sm text-red-800">{errors.phone}</p>
                                ) : null}
                              </div>
                              <Button
                                type="submit"
                                className={`h-12 w-full rounded-full bg-primary font-sans text-base font-medium text-white hover:bg-primary/90 ${focusRing}`}
                              >
                                {lang === "fr" ? "Suivant · Ton profil" : "Next · About you"}
                                <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
                              </Button>
                            </div>
                          ) : null}

                          {step === 2 ? (
                            <div className="mt-4 grid gap-2" role="group" aria-label={t.waitlist.steps.who}>
                              {ROLES.map((value) => {
                                const active = role === value;
                                return (
                                  <button
                                    key={value}
                                    type="button"
                                    onClick={() => pickRole(value)}
                                    aria-pressed={active}
                                    className={`min-h-[3.25rem] rounded-[1rem] border px-4 py-3 text-left font-sans text-base font-semibold transition-colors ${focusRing} ${active ? "border-primary bg-primary/5 text-primary" : "border-ink/35 bg-white text-ink hover:border-primary"}`}
                                  >
                                    {t.waitlist.roles[value]}
                                  </button>
                                );
                              })}
                              {errors.role ? (
                                <p className="mt-1 font-sans text-sm text-red-800">{errors.role}</p>
                              ) : null}
                            </div>
                          ) : null}

                          {step === 3 ? (
                            <div className="mt-2">
                              <p className="font-sans text-sm leading-relaxed text-ink/75">
                                {t.waitlist.steps.deviceHint}
                              </p>
                              <div
                                className="mt-4 grid grid-cols-2 gap-2"
                                role="group"
                                aria-label={t.waitlist.steps.device}
                              >
                                {PHONE_OPTIONS.map((option) => {
                                  const active = phoneOs === option.value;
                                  return (
                                    <button
                                      key={option.value}
                                      type="button"
                                      onClick={() => setPhoneOs(active ? null : option.value)}
                                      aria-pressed={active}
                                      className={`h-14 rounded-[1rem] border px-4 font-sans text-base font-semibold transition-colors ${focusRing} ${active ? "border-primary bg-primary/5 text-primary" : "border-ink/35 bg-white text-ink hover:border-primary"}`}
                                    >
                                      {option.label}
                                    </button>
                                  );
                                })}
                              </div>
                              {/* Honeypot for bots: hidden from people and screen readers. */}
                              <div
                                className="absolute -left-[9999px] h-px w-px overflow-hidden"
                                aria-hidden="true"
                              >
                                <label htmlFor="ciyes-website">Website</label>
                                <input
                                  id="ciyes-website"
                                  tabIndex={-1}
                                  autoComplete="off"
                                  value={website}
                                  onChange={(e) => setWebsite(e.target.value)}
                                />
                              </div>
                              {errors.form ? (
                                <p className="mt-4 rounded-[1rem] bg-white/[0.06] px-4 py-3 font-sans text-sm text-red-800">
                                  {errors.form}{" "}
                                  <a
                                    href={ciyesWhatsApp}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold text-ink underline underline-offset-2"
                                  >
                                    WhatsApp
                                  </a>
                                </p>
                              ) : null}
                              <Button
                                type="submit"
                                disabled={status === "sending"}
                                className={`mt-5 h-12 w-full rounded-full bg-primary font-sans text-base font-medium text-white hover:bg-primary/90 ${focusRing}`}
                              >
                                {status === "sending" ? t.waitlist.sending : t.waitlist.submit}
                                {status === "sending" ? null : (
                                  <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
                                )}
                              </Button>
                            </div>
                          ) : null}
                        </div>
                        <p className="mt-4 font-sans text-xs leading-relaxed text-ink/75">{t.waitlist.privacy}</p>
                      </form>
                    </>
                  )}
                </section>
              </div>
            </div>

            {/* The problem, set like the Foundation's mission band */}
            <section className="py-12 sm:py-16">
              <div className="rounded-[2.4rem] border border-black/8 bg-ink px-6 py-10 text-white shadow-[0_26px_70px_rgba(17,16,14,0.14)] md:px-12 md:py-14">
                <h2 className="text-center font-display text-[clamp(2.3rem,4.8vw,4.6rem)] font-bold leading-[1.06] tracking-[-0.025em]">
                  {t.problem.title}
                </h2>
                <div className="mx-auto mt-10 grid max-w-5xl gap-x-12 md:grid-cols-2">
                  {t.problem.cards.map((card) => (
                    <div key={card.title} className="border-t border-white/12 py-6">
                      <h3 className="font-sans text-lg font-semibold leading-snug tracking-[-0.02em] md:text-xl">{card.title}</h3>
                      <p className="mt-2 font-sans text-[0.98rem] leading-relaxed text-white/70">{card.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* What you can do */}
            <section className="scroll-mt-20 py-12 sm:py-16">
              <div className="grid gap-10 lg:grid-cols-[0.82fr,1.18fr] lg:items-start">
                <div className="lg:sticky lg:top-28">
                  <h2 className={`${displayHeading} text-[clamp(2.1rem,4vw,3.8rem)]`}>{t.features.title}</h2>
                  <p className="mt-5 max-w-[30rem] font-sans text-base leading-relaxed text-ink/70">{t.features.text}</p>
                </div>
                <ul className={`${panel} divide-y divide-black/8`}>
                  {t.features.items.map((item, i) => (
                    <li key={item.title} className="flex gap-4 px-6 py-5 sm:px-8 sm:py-6">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: DOTS[i % DOTS.length] }} aria-hidden="true" />
                      <div>
                        <h3 className="font-sans text-lg font-semibold tracking-[-0.03em] text-ink sm:text-xl">{item.title}</h3>
                        <p className="mt-1.5 max-w-[38rem] font-sans text-[0.98rem] leading-relaxed text-ink/68">{item.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Who it's for and what comes next, set like the Foundation's flagship cards */}
            <section className="py-12 sm:py-16">
              <div className="grid gap-6 lg:grid-cols-2">
                <article className={`${panel} relative overflow-hidden p-7 md:p-9`}>
                  <div className="absolute inset-x-6 top-0 h-24 rounded-b-[1.75rem] bg-gradient-to-b from-cyes-green/14 to-[#1875D2]/10 opacity-90" aria-hidden="true" />
                  <div className="relative">
                    <h2 className="font-sans text-[clamp(2.2rem,4.4vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-ink">{t.who.title}</h2>
                    <p className="mt-3 max-w-[28rem] font-sans text-sm font-medium leading-snug text-ink/70 sm:text-base">{t.who.text}</p>
                    <ul className="mt-6 divide-y divide-black/8 border-t border-black/8">
                      {t.who.items.map((item) => (
                        <li key={item.title} className="flex flex-col gap-0.5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                          <span className="font-sans text-base font-semibold tracking-[-0.02em] text-ink">{item.title}</span>
                          <span className="font-sans text-sm text-ink/66 sm:text-right">{item.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
                <article className={`${panel} relative overflow-hidden p-7 md:p-9`}>
                  <div className="absolute inset-x-6 top-0 h-24 rounded-b-[1.75rem] bg-gradient-to-b from-[#E7B008]/22 to-[#CC2129]/8 opacity-90" aria-hidden="true" />
                  <div className="relative">
                    <h2 className="font-sans text-[clamp(2.2rem,4.4vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-ink">{t.soon.title}</h2>
                    <p className="mt-3 max-w-[28rem] font-sans text-sm font-medium leading-snug text-ink/70 sm:text-base">{t.soon.text}</p>
                    <ul className="mt-6 divide-y divide-black/8 border-t border-black/8">
                      {t.soon.items.map((item) => (
                        <li key={item} className="flex items-center justify-between gap-4 py-3.5">
                          <span className="font-sans text-base font-semibold tracking-[-0.02em] text-ink">{item}</span>
                          <span className="shrink-0 rounded-full border border-black/10 px-2.5 py-0.5 font-sans text-xs font-semibold text-ink/60">{t.soon.badge}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </div>
            </section>

            {/* Pricing */}
            <section id="pricing" className="programme scroll-mt-20 !w-full max-w-[1200px]">
              <div className="flex flex-wrap items-center gap-5 justify-between">
                <h2 className="review-title">
                  {t.pricing.free.name} {lang === "fr" ? "ou" : "or"} <em>Pro?</em>
                </h2>
                <button className="programme-cta" onClick={goToWaitlist}>
                  {t.pricing.cta} <ArrowRight size={19} />
                </button>
              </div>
              <p className="programme-copy !max-w-none">{t.pricing.text}</p>
              <table className="w-full text-left text-sm sm:text-base md:text-xl">
                <thead>
                  <tr>
                    <th className="py-4 font-medium">{lang === "fr" ? "Boutique" : "Shop features"}</th>
                    <th className="px-3 font-medium">
                      {t.pricing.free.name} · {t.pricing.free.price}
                    </th>
                    <th className="text-right font-medium">Pro</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [
                      lang === "fr" ? "Offres actives" : "Active offers",
                      t.pricing.free.items[1],
                      t.pricing.pro.items[2],
                    ],
                    [
                      lang === "fr" ? "Boutique et contact WhatsApp" : "Shop page and WhatsApp contact",
                      true,
                      true,
                    ],
                    [t.pricing.pro.items[1], false, true],
                    [t.pricing.pro.items[3], false, true],
                    [t.pricing.pro.items[0], false, true],
                  ].map(([feature, ...cells]) => (
                    <tr key={String(feature)} className="border-t border-ink/15">
                      <th className="font-normal py-4" scope="row">
                        {feature}
                      </th>
                      {cells.map((value, i) => (
                        <td className={i ? "text-right" : "px-3"} key={i}>
                          {typeof value === "string"
                            ? value
                            : value
                              ? lang === "fr"
                                ? "Inclus"
                                : "Included"
                              : lang === "fr"
                                ? "Non"
                                : "No"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="programme-split mt-8 bg-primary/5 px-3 py-5 md:p-9 rounded-2xl">
                <div>
                  <h3 className="text-3xl font-medium">{t.pricing.early.label} · Pro</h3>
                  <p className="mt-4 text-2xl font-medium">
                    {formatCiyesPrice(lang, CIYES_PRO_PLANS[0].priceXaf)} {lang === "fr" ? "pour" : "for"}{" "}
                    {t.pricing.planLabel(CIYES_PRO_PLANS[0].months)}
                  </p>
                  <p className="my-3 text-lg">
                    {t.pricing.early.normally}{" "}
                    {t.pricing.perMonth(formatCiyesPrice(lang, CIYES_PRO_NORMAL_MONTHLY_XAF))}.{" "}
                    {t.pricing.early.earlyPay} {t.pricing.perMonth(formatCiyesPrice(lang, CIYES_PRO_MONTHLY_XAF))}.
                  </p>
                  <p>{t.pricing.note}</p>
                </div>
                <table className="w-full text-left text-sm sm:text-base max-[400px]:text-xs">
                  <thead>
                    <tr>
                      <th>{lang === "fr" ? "Durée" : "Plan"}</th>
                      <th>Total</th>
                      <th className="text-right">{lang === "fr" ? "Par mois" : "Monthly average"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CIYES_PRO_PLANS.map((plan) => (
                      <tr className="border-t border-ink/15" key={plan.months}>
                        <th className="py-4 pr-2 font-medium">
                          {t.pricing.planLabel(plan.months)}
                          {plan.freeMonths > 0 && (
                            <span className="block text-sm text-primary">
                              {t.pricing.freeMonths(plan.freeMonths)}
                            </span>
                          )}
                        </th>
                        <td className="pr-1">{formatCiyesPrice(lang, plan.priceXaf)}</td>
                        <td className="text-right">{formatCiyesPrice(lang, plan.priceXaf / plan.months)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* FAQ */}
            <section id="faq" className="programme !w-full max-w-[1200px] scroll-mt-20">
              <div className="programme-split">
                <div>
                  <h2 className="review-title">
                    {lang === "fr" ? "Avant de rejoindre" : "Before you"}{" "}
                    <em>{lang === "fr" ? "CIYES" : "join CIYES"}</em>
                  </h2>
                  <p className="programme-copy">
                    {lang === "fr"
                      ? "Découvre la date de lancement, les tarifs et les modes de paiement."
                      : "Find out when you can download the app, what it costs and how to get paid."}
                  </p>
                  <button className="programme-cta" onClick={goToWaitlist}>
                    {t.pricing.cta} <ArrowRight size={19} />
                  </button>
                </div>
                <div>
                  <Accordion type="single" defaultValue="q0" collapsible>
                    {t.faq.items.map((item, i) => (
                      <AccordionItem
                        key={item.q}
                        value={`q${i}`}
                        className="border-black/15 data-[state=open]:bg-primary/5 data-[state=open]:px-6 data-[state=open]:rounded-2xl"
                      >
                        <AccordionTrigger className="text-left font-sans text-xl font-medium text-ink hover:no-underline">
                          {item.q}
                        </AccordionTrigger>
                        <AccordionContent className="font-sans text-[0.98rem] leading-relaxed text-ink/70">
                          {item.a}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              </div>
            </section>

            {/* From Panache Foundation: the Foundation's flagship cards */}
            <section className="py-12 sm:py-16">
              <div className="mx-auto max-w-3xl text-center">
                <h2 className={`${displayHeading} text-[clamp(2.1rem,4.4vw,4.2rem)]`}>{t.foundation.title}</h2>
                <p className="mx-auto mt-3 max-w-2xl font-sans text-sm font-medium leading-relaxed text-ink/70 sm:text-base">{t.foundation.text}</p>
              </div>
              {/* This year's community project, above the Foundation's cards */}
              <div className="mt-12 flex flex-col gap-5 rounded-[20px] border border-[#FFB200]/40 bg-[#FFB200]/[0.14] p-7 sm:flex-row sm:items-center sm:justify-between md:p-8">
                <div className="max-w-[40rem]">
                  <h3 className="font-display text-[clamp(1.7rem,3.2vw,2.5rem)] font-bold leading-[1.06] tracking-[-0.04em] text-ink">{donateBand.title}</h3>
                  <p className="mt-2 font-sans text-[0.98rem] leading-relaxed text-ink/72">{donateBand.text}</p>
                </div>
                <Link to="/donate" className={`inline-flex shrink-0 rounded-full ${focusRing}`}>
                  <span className="inline-flex h-12 items-center rounded-full bg-black px-6 font-sans text-sm font-semibold text-white transition-colors hover:bg-ink/85">
                    {donateBand.cta}
                    <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </div>
              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {t.foundation.cards.map((card) => (
                  <article key={card.to} className={`${panel} relative overflow-hidden p-7`}>
                    <div className={`absolute inset-x-6 top-0 h-24 rounded-b-[1.75rem] bg-gradient-to-b ${card.accent} opacity-90`} aria-hidden="true" />
                    <div className="relative">
                      <h3 className="mt-2 font-sans text-[clamp(2.2rem,4.8vw,4.1rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-ink">{card.title}</h3>
                      <p className="mt-2 max-w-[24rem] font-sans text-[0.84rem] font-medium leading-snug text-ink/70 sm:text-sm">{card.meta}</p>
                      <p className="mt-5 max-w-[30rem] font-sans text-sm leading-relaxed text-ink/74 sm:text-[0.98rem]">{card.text}</p>
                      <Link to={card.to} className={`mt-6 inline-flex rounded-full ${focusRing}`}>
                        <span className="inline-flex h-11 items-center rounded-full bg-black px-5 font-sans text-sm font-semibold text-white transition-colors hover:bg-ink/85">
                          {card.cta}
                          <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
                        </span>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
              <p className="mt-8 text-center">
                <Link to="/foundation" className={`inline-flex items-center rounded-full font-sans text-sm font-semibold text-ink underline decoration-black/20 underline-offset-4 hover:decoration-black/60 ${focusRing}`}>
                  {t.foundation.about}
                  <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
                </Link>
              </p>
            </section>
          </div>

          <Footer variant="cyes" />
        </div>
      </main>

      {/* Phone-only sticky button, hidden while the hero is on screen or once it's done. */}
      {!heroInView && !done && !testerId ? (
        <div className="fixed bottom-5 left-4 right-[5.25rem] z-40 lg:hidden">
          <Button
            onClick={goToWaitlist}
            className="h-12 w-full rounded-full bg-black font-sans text-sm font-semibold text-white shadow-[0_18px_40px_rgba(17,16,14,0.35)] hover:bg-ink/85"
          >
            {t.nav.waitlist}
            <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </div>
  );
};

export default CiyesAppHome;

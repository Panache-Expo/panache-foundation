import { InkText } from "@/components/InkText";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CreditCard, Loader2, Mail, Phone, Smartphone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Footer } from "@/components/Footer";
import { SiteNav } from "@/components/SiteNav";
import { ConfettiBurst } from "@/components/donate/ConfettiBurst";
import { KidsVideo } from "@/components/donate/KidsVideo";
import { TankProgress } from "@/components/donate/TankProgress";
import { BucketIcon, CupIcon, DrumIcon, DropPlusIcon, JerrycanIcon, TankIcon } from "@/components/donate/WaterIcons";
import { trackEvent } from "@/lib/analytics";
import { detectCiyesLang, saveCiyesLang, type CiyesLang } from "@/lib/ciyes-home-content";
import {
  CIYES_DONATE_AMOUNTS,
  CIYES_DONATE_CONTENT,
  CIYES_DONATE_MAX_XAF,
  CIYES_DONATE_MIN_XAF,
  CIYES_SPONSOR_EMAIL,
  CIYES_SPONSOR_PHONES,
  formatUsd,
  formatXaf,
} from "@/lib/ciyes-donate-content";
import { DonationApiError, fetchDonationTotals, startDonation, type DonationTotals } from "@/lib/ciyes-donate-api";

const DOTS = ["#156D3B", "#1875D2", "#CC2129", "#E7B008"];
const AMOUNT_ICONS = [CupIcon, BucketIcon, JerrycanIcon, DrumIcon, TankIcon];
const panel =
  "rounded-[20px] border border-black/8 bg-white/80 shadow-soft";
const displayHeading = "font-display font-bold leading-[1.06] tracking-[-0.025em] text-ink";
const focusRing = "focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";
const giftInput =
  "mt-2 h-12 rounded-lg border-ink/45 bg-white px-4 text-base text-ink placeholder:text-ink/60 shadow-none focus-visible:ring-primary";

const readSource = () => {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("ref") || params.get("utm_source") || "";
  return raw.toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 40) || null;
};

// Cameroon numbers (9 digits starting with 6 or 2, with or without 237) or +country code.
const isValidPhone = (raw: string) => {
  const value = raw.replace(/[\s().-]/g, "").replace(/^00/, "+");
  return /^(\+?237)?[26]\d{8}$/.test(value) || /^\+(?!237)[1-9]\d{7,14}$/.test(value);
};

const DonatePage = () => {
  const [lang, setLang] = useState<CiyesLang>(() => detectCiyesLang());
  const t = CIYES_DONATE_CONTENT[lang];

  const [totals, setTotals] = useState<DonationTotals | null>(null);
  const [totalsFailed, setTotalsFailed] = useState(false);
  // When a refresh finds the total went up, the kids jump and cheer and confetti flies.
  const lastRaised = useRef<number | null>(null);
  const cheerTimer = useRef<number>();
  const [cheerBurst, setCheerBurst] = useState(0);
  const [cheering, setCheering] = useState(false);

  const [preset, setPreset] = useState<number | null>(5000);
  const [custom, setCustom] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<"amount" | "phone" | "form", string>>>({});

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", t.meta.description);
  }, [lang, t]);

  // Progress: load now, then refresh every 30 seconds.
  useEffect(() => {
    let cancelled = false;
    const load = () =>
      fetchDonationTotals()
        .then((next) => {
          if (cancelled) return;
          if (lastRaised.current !== null && next.raised_xaf > lastRaised.current) {
            setCheerBurst((n) => n + 1);
            setCheering(true);
            window.clearTimeout(cheerTimer.current);
            cheerTimer.current = window.setTimeout(() => setCheering(false), 2600);
          }
          lastRaised.current = next.raised_xaf;
          setTotals(next);
          setTotalsFailed(false);
        })
        .catch(() => !cancelled && setTotalsFailed(true));
    load();
    const timer = window.setInterval(load, 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.clearTimeout(cheerTimer.current);
    };
  }, []);

  const switchLang = () => {
    const next: CiyesLang = lang === "en" ? "fr" : "en";
    setLang(next);
    saveCiyesLang(next);
    setErrors({});
    const url = new URL(window.location.href);
    url.searchParams.set("lang", next);
    window.history.replaceState(null, "", url.toString());
  };

  const amount = preset ?? Number(custom.replace(/[^\d]/g, ""));

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (!Number.isInteger(amount) || amount < CIYES_DONATE_MIN_XAF || amount > CIYES_DONATE_MAX_XAF) {
      nextErrors.amount = t.form.errors.amount;
    }
    if (phone.trim() && !isValidPhone(phone)) nextErrors.phone = t.form.errors.phone;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      document.getElementById(nextErrors.amount ? "donate-amounts" : "donate-phone")?.focus();
      return;
    }

    setSending(true);
    try {
      const result = await startDonation({
        amount,
        donorName: name.trim() || undefined,
        whatsappPhone: phone.trim() || undefined,
        language: lang,
        source: readSource(),
        website,
      });
      trackEvent("ciyes_donate_start", { amount, lang });
      if (result.paymentLink) {
        window.location.assign(result.paymentLink);
        return;
      }
      setSending(false);
    } catch (error) {
      setSending(false);
      if (error instanceof DonationApiError && error.field === "amount") setErrors({ amount: t.form.errors.amount });
      else if (error instanceof DonationApiError && error.field === "whatsappPhone") setErrors({ phone: t.form.errors.phone });
      else if (error instanceof DonationApiError && error.status === 503) setErrors({ form: t.form.errors.notReady });
      else setErrors({ form: t.form.errors.generic });
    }
  };

  const goal = totals?.goal_xaf ?? null;
  const percent = goal && totals ? Math.min(100, Math.round((totals.raised_xaf / goal) * 100)) : 0;
  const level = goal && totals ? Math.max(0, Math.min(1, totals.raised_xaf / goal)) : 0;
  // Approximate US dollars next to the XAF amounts, when the server has an exchange rate.
  const usdPerXaf = totals?.usd_per_xaf ?? null;
  const toUsd = (xaf: number) => (usdPerXaf ? formatUsd(lang, xaf * usdPerXaf) : null);
  const raisedUsd = totals && totals.raised_xaf > 0 ? toUsd(totals.raised_xaf) : null;
  // Non-breaking spaces keep "≈ $4,178" (and its bracket) on one line.
  const goalText = goal ? (toUsd(goal) ? `${formatXaf(lang, goal)}\u00A0(≈\u00A0${toUsd(goal)})` : formatXaf(lang, goal)) : "";
  const rateDate = totals?.usd_rate_date
    ? new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
        new Date(`${totals.usd_rate_date}T12:00:00Z`)
      )
    : null;
  const tankLabel =
    totalsFailed && !totals
      ? t.progress.unavailable
      : totals
        ? t.progress.tankLabel(formatXaf(lang, totals.raised_xaf), totals.donors)
        : t.progress.loading;
  const sponsorHref = `mailto:${CIYES_SPONSOR_EMAIL}?subject=${encodeURIComponent(t.sponsor.subject)}`;

  const chip = (selected: boolean) =>
    `flex min-h-16 flex-col items-center justify-center gap-1 rounded-lg border px-2 py-3 font-medium transition-colors ${focusRing} ${selected ? "border-cyes-green ring-1 ring-cyes-green bg-cyes-green/5 text-cyes-green" : "border-ink/35 hover:border-cyes-green"}`;

  return (
    <div className="min-h-screen bg-canvas text-[#14110f] selection:bg-cyes-green/20 selection:text-ink">
      <SiteNav lang={lang} onSwitchLang={switchLang} />
      <main data-editorial="" className="relative overflow-hidden">
        <div className="relative mx-auto max-w-[1280px] px-5 sm:px-10">
          {/* Hero: the project and the water tank on the left, the donation form on the right */}
          <section className="pb-14 pt-10 sm:pb-20 lg:pt-14">
            <div className="grid gap-10 lg:gap-16 lg:grid-cols-[1.04fr,0.96fr] lg:items-start">
              <div className="max-w-[42rem] lg:pt-2">
                <h1 className="review-title">
                  {t.hero.headline} <em>{lang === "fr" ? "forage." : "borehole."}</em>
                </h1>
                <InkText
                  intro
                  className="mt-6 max-w-[36rem] font-sans text-[clamp(1.02rem,1.8vw,1.25rem)] leading-[1.5] text-ink/72"
                >
                  {t.hero.text}
                </InkText>
                <p className="mt-4 flex items-center gap-2 font-sans text-sm font-medium text-ink/60">
                  <span className="h-2 w-2 rounded-full bg-[#1875D2]" aria-hidden="true" />
                  {t.hero.date}
                </p>

                <div className="relative mt-2">
                  <ConfettiBurst burst={cheerBurst} top="32%" />
                  <div className="mx-auto max-w-[34rem]">
                    <TankProgress
                      level={level}
                      cheering={cheering}
                      percentLabel={goal && totals ? `${percent}%` : null}
                      label={tankLabel}
                    />
                  </div>
                  <div className="mt-1 text-center" aria-live="polite">
                    {totals ? (
                      <>
                        <p className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 font-sans">
                          <span className="text-[clamp(1.9rem,3.8vw,2.7rem)] font-semibold leading-none tracking-[-0.025em] text-ink">
                            {formatXaf(lang, totals.raised_xaf)}
                          </span>
                          {raisedUsd ? (
                            <span className="whitespace-nowrap text-lg font-semibold tracking-[-0.02em] text-ink/56">
                              ≈ {raisedUsd}
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-2 font-sans text-base font-medium text-ink/68">
                          {goal ? t.progress.raisedOf(goalText) : t.progress.raisedSoFar}{" "}
                          <span className="whitespace-nowrap">· {t.progress.donors(totals.donors)}</span>
                        </p>
                        {goal ? null : (
                          <p className="mx-auto mt-2 max-w-[26rem] font-sans text-sm text-ink/70">
                            {t.progress.noGoal}
                          </p>
                        )}
                        {usdPerXaf ? (
                          <p className="mx-auto mt-3 max-w-[26rem] font-sans text-xs text-ink/70">
                            {t.progress.usdNote(rateDate)}
                          </p>
                        ) : null}
                      </>
                    ) : (
                      <p className="font-sans text-sm font-medium text-ink/60">
                        {totalsFailed ? t.progress.unavailable : t.progress.loading}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <section
                id="give"
                aria-labelledby="give-title"
                className="scroll-mt-24 rounded-2xl border border-ink/15 bg-white px-5 py-7 md:px-8 md:py-8"
              >
                <h2
                  id="give-title"
                  className="text-[clamp(1.9rem,3.6vw,2.7rem)] font-medium leading-[1.06] tracking-[-0.025em]"
                >
                  {t.form.title}
                </h2>
                <form className="mt-6 space-y-6" onSubmit={onSubmit} noValidate>
                  <fieldset>
                    <legend className="font-sans text-sm font-semibold text-ink/75">{t.form.amountLabel}</legend>
                    <div
                      id="donate-amounts"
                      tabIndex={-1}
                      className="mt-3 grid grid-cols-2 gap-2 min-[415px]:grid-cols-3 focus:outline-none"
                    >
                      {CIYES_DONATE_AMOUNTS.map((value, i) => {
                        const Icon = AMOUNT_ICONS[i % AMOUNT_ICONS.length];
                        return (
                          <button
                            key={value}
                            type="button"
                            aria-pressed={preset === value}
                            onClick={() => {
                              setPreset(value);
                              setErrors((e) => ({ ...e, amount: undefined, form: undefined }));
                            }}
                            className={chip(preset === value)}
                          >
                            <Icon className="h-5 w-5" />
                            {formatXaf(lang, value)}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        aria-pressed={preset === null}
                        onClick={() => {
                          setPreset(null);
                          window.setTimeout(() => document.getElementById("donate-custom")?.focus(), 0);
                        }}
                        className={chip(preset === null)}
                      >
                        <DropPlusIcon className="h-5 w-5" />
                        {t.form.custom}
                      </button>
                    </div>
                    {preset === null ? (
                      <div className="mt-3">
                        <Label htmlFor="donate-custom" className="sr-only">
                          {t.form.customPlaceholder}
                        </Label>
                        <Input
                          id="donate-custom"
                          inputMode="numeric"
                          value={custom}
                          placeholder={t.form.customPlaceholder}
                          onChange={(e) => {
                            setCustom(e.target.value);
                            setErrors((x) => ({ ...x, amount: undefined, form: undefined }));
                          }}
                          aria-invalid={Boolean(errors.amount)}
                          aria-describedby={errors.amount ? "donate-amount-error" : undefined}
                          className={giftInput}
                        />
                      </div>
                    ) : null}
                    {errors.amount ? (
                      <p id="donate-amount-error" className="mt-2 font-sans text-sm font-medium text-red-800">
                        {errors.amount}
                      </p>
                    ) : null}
                  </fieldset>

                  <div className="grid gap-4">
                    <div>
                      <Label htmlFor="donate-name" className="font-sans text-sm font-semibold text-ink/75">
                        {t.form.nameLabel} <span className="font-normal text-ink/75">({t.form.optional})</span>
                      </Label>
                      <Input
                        id="donate-name"
                        value={name}
                        maxLength={80}
                        onChange={(e) => setName(e.target.value)}
                        autoComplete="name"
                        placeholder={t.form.namePlaceholder}
                        className={giftInput}
                      />
                    </div>
                    <div>
                      <Label htmlFor="donate-phone" className="font-sans text-sm font-semibold text-ink/75">
                        {t.form.phoneLabel} <span className="font-normal text-ink/75">({t.form.optional})</span>
                      </Label>
                      <Input
                        id="donate-phone"
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          setErrors((x) => ({ ...x, phone: undefined, form: undefined }));
                        }}
                        autoComplete="tel"
                        placeholder="6XX XX XX XX"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby="donate-phone-hint"
                        className={giftInput}
                      />
                      <p
                        id="donate-phone-hint"
                        className={`mt-2 font-sans text-xs ${errors.phone ? "font-medium text-red-800" : "text-ink/75"}`}
                      >
                        {errors.phone || t.form.phoneHint}
                      </p>
                    </div>
                  </div>

                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="donate-website">Website</label>
                    <input
                      id="donate-website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  {errors.form ? (
                    <p role="alert" className="font-sans text-sm font-medium text-red-800">
                      {errors.form}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={sending}
                    className={`flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-cyes-green px-6 py-3 text-center font-sans text-base font-medium text-white transition-colors hover:bg-cyes-green/90 disabled:opacity-70 ${focusRing}`}
                  >
                    {sending ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : null}
                    {sending
                      ? t.form.sending
                      : amount >= CIYES_DONATE_MIN_XAF && amount <= CIYES_DONATE_MAX_XAF
                        ? (lang === "fr" ? "Donner " : "Donate ") + formatXaf(lang, amount)
                        : t.form.submit}
                  </button>
                  <ul
                    className="flex flex-wrap items-center justify-center gap-2"
                    aria-label={t.form.methodsLabel}
                  >
                    {[
                      { label: t.form.methods.momo, Icon: Smartphone },
                      { label: t.form.methods.orange, Icon: Smartphone },
                      { label: t.form.methods.card, Icon: CreditCard },
                    ].map(({ label, Icon }) => (
                      <li
                        key={label}
                        className="inline-flex h-8 items-center gap-1.5 px-1 font-sans text-xs font-semibold text-ink/75"
                      >
                        <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                        {label}
                      </li>
                    ))}
                  </ul>
                  <p className="font-sans text-xs leading-relaxed text-ink/75">{t.form.secure}</p>
                </form>
              </section>
            </div>
          </section>

          <KidsVideo lang={lang} label={t.kidsVideo.label} panelClassName={panel} />
          <section className="py-12 sm:py-16">
            <div className="grid gap-10 lg:grid-cols-[0.82fr,1.18fr] lg:items-start">
              <div>
                <h2 className={`${displayHeading} text-[clamp(2.1rem,4vw,3.6rem)]`}>{t.costs.title}</h2>
                <p className="mt-5 max-w-[30rem] font-sans text-base leading-relaxed text-ink/70">
                  {t.costs.text}
                </p>
              </div>
              <ul className={`${panel} divide-y divide-black/8`}>
                {t.costs.items.map((item, i) => (
                  <li key={item.title} className="flex gap-4 px-6 py-5 sm:px-8">
                    <span
                      className="mt-2 h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: DOTS[i % DOTS.length] }}
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-sans text-lg font-semibold tracking-[-0.03em] text-ink">{item.title}</h3>
                      <p className="mt-1 font-sans text-[0.98rem] leading-relaxed text-ink/68">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Steps to the handover, set in the dark band */}
          <section className="py-12 sm:py-16">
            <div className="rounded-[2.4rem] border border-black/8 bg-ink px-6 py-10 text-white shadow-[0_26px_70px_rgba(17,16,14,0.14)] md:px-12 md:py-14">
              <h2 className="font-display text-[clamp(2.1rem,4.4vw,4rem)] font-bold leading-[1.06] tracking-[-0.025em]">
                {t.steps.title}
              </h2>
              <ol className="mt-10 grid gap-x-10 md:grid-cols-2 xl:grid-cols-4">
                {t.steps.items.map((step, i) => (
                  <li key={step.title} className="border-t border-white/12 py-6">
                    <p
                      className={`font-sans text-sm font-semibold ${i === t.steps.items.length - 1 ? "text-[#FFB200]" : "text-white/60"}`}
                    >
                      {step.when}
                    </p>
                    <h3 className="mt-2 font-sans text-xl font-semibold tracking-[-0.02em]">{step.title}</h3>
                    <p className="mt-2 font-sans text-[0.98rem] leading-relaxed text-white/70">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Impact measures */}
          <section className="py-12 sm:py-16">
            <div className="grid gap-10 lg:grid-cols-[0.82fr,1.18fr] lg:items-start">
              <div>
                <h2 className={`${displayHeading} text-[clamp(2.1rem,4vw,3.6rem)]`}>{t.impact.title}</h2>
                <p className="mt-5 max-w-[30rem] font-sans text-base leading-relaxed text-ink/70">
                  {t.impact.text}
                </p>
              </div>
              <dl className={`${panel} divide-y divide-black/8`}>
                {t.impact.items.map((item) => (
                  <div
                    key={item.title}
                    className="flex flex-col gap-1 px-6 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8 sm:px-8"
                  >
                    <dt className="font-sans text-lg font-semibold tracking-[-0.03em] text-ink">{item.title}</dt>
                    <dd className="font-sans text-[0.98rem] leading-relaxed text-ink/68 sm:max-w-[24rem] sm:text-right">
                      {item.text}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* Sponsors, with the borehole sponsor video */}
          <section className="pb-16 pt-6 sm:pb-24">
            <div className="grid gap-8 rounded-[20px] border border-[#FFB200]/40 bg-[#FFB200]/[0.14] p-6 md:p-10 lg:grid-cols-[0.9fr,1.1fr] lg:items-center">
              <div>
                <h2 className="font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-bold leading-[1.06] tracking-[-0.04em] text-ink">
                  {t.sponsor.title}
                </h2>
                <p className="mt-3 max-w-[34rem] font-sans text-[0.98rem] leading-relaxed text-ink/72">
                  {t.sponsor.text}
                </p>
                <div className="mt-6 flex flex-col items-start gap-3">
                  <a
                    href={sponsorHref}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-black px-6 font-sans text-sm font-semibold text-white transition-colors hover:bg-ink/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-cyes-green"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    {t.sponsor.cta}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <p className="font-sans text-sm text-ink/64">{CIYES_SPONSOR_EMAIL}</p>
                  <ul className="flex flex-wrap gap-2" aria-label={t.sponsor.phones}>
                    {CIYES_SPONSOR_PHONES.map((phone) => (
                      <li key={phone.tel}>
                        <a
                          href={`tel:${phone.tel}`}
                          className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-black/10 bg-white/80 px-4 font-sans text-sm font-semibold text-ink transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-cyes-green"
                        >
                          <Phone className="h-4 w-4" aria-hidden="true" />
                          {phone.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className={`${panel} p-2 sm:p-2.5`}>
                <video
                  key={lang}
                  className="aspect-video w-full rounded-[20px] bg-[#0b4fd6]"
                  controls
                  playsInline
                  preload="none"
                  poster={`/videos/borehole-${lang}-poster.jpg`}
                  aria-label={t.sponsor.videoLabel}
                >
                  <source src={`/videos/borehole-${lang}.mp4`} type="video/mp4" />
                </video>
              </div>
            </div>
          </section>
        </div>

        <Footer variant="cyes" />
      </main>
    </div>
  );
};

export default DonatePage;

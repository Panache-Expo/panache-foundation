import { Link } from "react-router-dom";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type EventTicketPackage,
  eventTicketsService,
} from "@/integrations/supabase/services";
import cyesHero from "@/assets/CYESCDAwards.jpeg";
import panacheHero from "@/assets/PanacheAwards.jpeg";
import cyesTicketBg from "@/assets/tickets/cyes-ticket-bg-downloaded.png";
import panacheTicketBg from "@/assets/tickets/panache-dor-ticket-bg-downloaded.png";
import {
  CalendarDays,
  Check,
  CreditCard,
  Loader2,
  Mail,
  Ticket,
  Users,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";

type EventTicketsPageProps = {
  eventSlug: "cyes-awards-night" | "panache-dor-awards-night";
};

const pageThemes = {
  "cyes-awards-night": {
    eyebrow: "CYES & Awards tickets",
    headline: "Reserve your CYES & Awards pass.",
    description:
      "Choose your table or access pass for the 9 July awards night. Your ticket is emailed after verified payment.",
    heroImage: cyesHero,
    ticketImage: cyesTicketBg,
    bg: "bg-canvas",
    accent: "text-cyes-green",
    button: "bg-cyes-green hover:bg-cyes-green/92",
    glow: "from-cyes-green/18 via-[#1875D2]/10 to-[#FDBA11]/18",
    card: "border-cyes-green/15",
  },
  "panache-dor-awards-night": {
    eyebrow: "Panache D'or tickets",
    headline: "Secure your Panache D'or awards pass.",
    description:
      "Choose your awards-night package for 11 July. Your official QR ticket is emailed after verified payment.",
    heroImage: panacheHero,
    ticketImage: panacheTicketBg,
    bg: "bg-canvas",
    accent: "text-primary",
    button: "bg-ink hover:bg-ink/92",
    glow: "from-primary/16 via-[#f4e93f]/12 to-ink/10",
    card: "border-primary/15",
  },
};

const formatMoney = (amount: number, currency = "XAF") =>
  `${amount.toLocaleString()} ${currency}`;

const TicketPackageCard = ({
  ticketPackage,
  selected,
  onSelect,
  accent,
}: {
  ticketPackage: EventTicketPackage;
  selected: boolean;
  onSelect: () => void;
  accent: string;
}) => (
  <button
    type="button"
    onClick={onSelect}
    className={`flex h-full flex-col rounded-[20px] border bg-white p-5 text-left transition ${
      selected
        ? "border-ink shadow-[0_18px_40px_rgba(17,16,14,0.12)]"
        : "border-black/8 hover:-translate-y-0.5 hover:border-black/18"
    }`}
  >
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className={`font-sans text-xs font-semibold uppercase tracking-[0.18em] ${accent}`}>
          {ticketPackage.admit_count === 1
            ? "Single access"
            : `${ticketPackage.admit_count} people`}
        </p>
        <h2 className="mt-3 font-sans text-2xl font-semibold tracking-[-0.025em] text-ink">
          {ticketPackage.name}
        </h2>
      </div>
      <span className="rounded-full bg-raised px-3 py-1 font-sans text-sm font-semibold text-ink">
        {formatMoney(ticketPackage.price_xaf)}
      </span>
    </div>

    <p className="mt-4 font-sans text-sm leading-relaxed text-ink/66">
      {ticketPackage.description}
    </p>

    <div className="mt-5 grid gap-2">
      {ticketPackage.benefits.map((benefit) => (
        <span
          key={benefit}
          className="flex items-center gap-2 font-sans text-sm text-ink/76"
        >
          <Check className="h-4 w-4 text-[#18a058]" />
          {benefit}
        </span>
      ))}
    </div>

    <span
      className={`mt-auto pt-6 font-sans text-sm font-semibold ${
        selected ? "text-ink" : "text-ink/52"
      }`}
    >
      {selected ? "Selected package" : "Select package"}
    </span>
  </button>
);

export const EventTicketsPage = ({ eventSlug }: EventTicketsPageProps) => {
  if (eventSlug === "panache-dor-awards-night")
    return (
      <>
        <Header />
        <main className="programme-hero">
          <div>
            <h1 className="review-title" data-rise="">
              2026 Awards <em>Night tickets</em>
            </h1>
            <p className="programme-copy">
              Panache D’or took place on 11 July 2026 at Chariot Hotel, Buea. Ticket sales for this edition have
              ended.
            </p>
            <Link className="programme-cta" to="/panache-expo/contact">
              Get help with a 2026 ticket
            </Link>
            <p className="programme-row mt-8">
              <span>
                Have a payment question?
                <small>Keep your payment reference and the email used for your booking.</small>
              </span>
            </p>
            <Link className="programme-link" to="/panache-expo/panache-dor">
              Explore the awards
            </Link>
          </div>
          <img className="programme-photo" src={pageThemes[eventSlug].heroImage} alt="Panache D’or trophy" />
        </main>
        <Footer />
      </>
    );
  return <TicketSales eventSlug={eventSlug} />;
};
const TicketSales = ({ eventSlug }: EventTicketsPageProps) => {
  const theme = pageThemes[eventSlug];
  const [payload, setPayload] = useState<Awaited<
    ReturnType<typeof eventTicketsService.getEvent>
  > | null>(null);
  const [selectedPackageSlug, setSelectedPackageSlug] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerWhatsapp, setBuyerWhatsapp] = useState("");
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    eventTicketsService
      .getEvent(eventSlug)
      .then((eventPayload) => {
        if (!mounted) {
          return;
        }
        setPayload(eventPayload);
        setSelectedPackageSlug(eventPayload.event.packages[0]?.slug || "");
      })
      .catch((loadError) => {
        if (mounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load tickets."
          );
        }
      })
      .finally(() => {
        if (mounted) {
          setIsLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [eventSlug]);

  const selectedPackage = useMemo(
    () =>
      payload?.event.packages.find(
        (ticketPackage) => ticketPackage.slug === selectedPackageSlug
      ),
    [payload, selectedPackageSlug]
  );
  const paymentsConfigured = Boolean(payload?.payment.payments_configured);
  const demoPaymentAmount = payload?.payment.demo_payment_amount_xaf;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!selectedPackage) {
      setError("Choose a ticket package.");
      return;
    }
    if (!paymentsConfigured) {
      setError("Ticket payment is being connected. Please check again shortly.");
      return;
    }
    if (buyerWhatsapp.trim() && !whatsappConsent) {
      setError("Confirm WhatsApp consent or leave the number blank.");
      return;
    }

    setIsPaying(true);
    try {
      const result = await eventTicketsService.initializePayment({
        eventSlug,
        packageSlug: selectedPackage.slug,
        buyerName,
        buyerEmail,
        buyerWhatsapp: buyerWhatsapp.trim() || undefined,
        whatsappConsent,
      });

      setNotice("Opening secure payment...");
      window.location.assign(result.order.payment_link);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not start ticket payment."
      );
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <div className={`min-h-screen ${theme.bg} text-ink`}>
      <Header />

      <main className="px-6 pb-20 pt-28 md:px-10 md:pb-24 md:pt-32">
        <section className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className={`font-sans text-xs font-semibold uppercase tracking-[0.24em] ${theme.accent}`}>
              {theme.eyebrow}
            </p>
            <h1 data-rise="" className="mt-4 max-w-3xl font-sans text-[clamp(2.7rem,7vw,5.6rem)] font-semibold leading-[1.06] tracking-[-0.025em]">
              {theme.headline}
            </h1>
            <p className="mt-6 max-w-2xl font-sans text-lg leading-relaxed text-ink/68">
              {theme.description}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <span className="inline-flex items-center rounded-full bg-white px-4 py-2 font-sans text-sm font-semibold text-ink">
                <CalendarDays className="mr-2 h-4 w-4" />
                {payload?.event.event_date_label || "July 2026"}
              </span>
              <span className="inline-flex items-center rounded-full bg-white px-4 py-2 font-sans text-sm font-semibold text-ink">
                <Ticket className="mr-2 h-4 w-4" />
                QR ticket by email
              </span>
            </div>
          </div>

          <div className="relative">
            <div className={`absolute inset-4 rounded-[2.4rem] bg-gradient-to-br ${theme.glow} blur-3xl`} />
            <div className="relative overflow-hidden rounded-[20px] border border-white/60 bg-white shadow-[0_24px_70px_rgba(17,16,14,0.14)]">
              <img
                src={theme.heroImage}
                alt={payload?.event.title || "Event tickets"}
                className="h-[28rem] w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/72 to-transparent p-6 text-white">
                <p className="font-sans text-sm font-semibold">
                  {payload?.event.title || "Awards Night"}
                </p>
                <p className="mt-1 font-sans text-sm text-white/72">
                  {payload?.event.venue || "Chariot Hotel, Buea"}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-12 grid max-w-7xl gap-8 lg:grid-cols-[1fr_25rem]">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className={`font-sans text-xs font-semibold uppercase tracking-[0.22em] ${theme.accent}`}>
                  Choose your pass
                </p>
                <h2 className="mt-2 font-sans text-3xl font-semibold tracking-[-0.025em]">
                  Ticket packages
                </h2>
              </div>
              {payload ? (
                <p className="font-sans text-sm text-ink/58">
                  One payment creates one group QR pass.
                </p>
              ) : null}
            </div>

            {isLoading ? (
              <div className="mt-8 rounded-[20px] border border-black/8 bg-white p-8 font-sans text-sm text-ink/64">
                Loading ticket packages...
              </div>
            ) : error && !payload ? (
              <div className="mt-8 rounded-[20px] border border-destructive/20 bg-destructive/10 p-8 font-sans text-sm text-destructive">
                {error}
              </div>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {payload?.event.packages.map((ticketPackage) => (
                  <TicketPackageCard
                    key={ticketPackage.id}
                    ticketPackage={ticketPackage}
                    selected={ticketPackage.slug === selectedPackageSlug}
                    onSelect={() => setSelectedPackageSlug(ticketPackage.slug)}
                    accent={theme.accent}
                  />
                ))}
              </div>
            )}
          </div>

          <aside className={`rounded-[20px] border ${theme.card} bg-white p-5 shadow-soft lg:sticky lg:top-24 lg:self-start`}>
            <div className="overflow-hidden rounded-[1.2rem] border border-black/8">
              <img
                src={theme.ticketImage}
                alt="Ticket design preview"
                className="h-36 w-full object-cover"
              />
            </div>
            <h2 className="mt-5 font-sans text-2xl font-semibold tracking-[-0.025em]">
              Buyer details
            </h2>
            <p className="mt-2 font-sans text-sm leading-relaxed text-ink/62">
              The ticket PDF and download link will be sent to this email.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
              <div>
                <Label htmlFor={`${eventSlug}-buyer-name`}>Full name</Label>
                <Input
                  id={`${eventSlug}-buyer-name`}
                  value={buyerName}
                  onChange={(event) => setBuyerName(event.target.value)}
                  required
                  className="mt-2 h-12 rounded-full border-black/10"
                  placeholder="Buyer name"
                />
              </div>
              <div>
                <Label htmlFor={`${eventSlug}-buyer-email`}>Email</Label>
                <Input
                  id={`${eventSlug}-buyer-email`}
                  type="email"
                  value={buyerEmail}
                  onChange={(event) => setBuyerEmail(event.target.value)}
                  required
                  className="mt-2 h-12 rounded-full border-black/10"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <Label htmlFor={`${eventSlug}-buyer-whatsapp`}>
                  WhatsApp number, optional
                </Label>
                <Input
                  id={`${eventSlug}-buyer-whatsapp`}
                  value={buyerWhatsapp}
                  onChange={(event) => setBuyerWhatsapp(event.target.value)}
                  className="mt-2 h-12 rounded-full border-black/10"
                  placeholder="+237..."
                />
              </div>
              <label className="flex items-start gap-3 rounded-2xl bg-raised p-3 font-sans text-xs leading-relaxed text-ink/66">
                <Checkbox
                  checked={whatsappConsent}
                  onCheckedChange={(checked) => setWhatsappConsent(Boolean(checked))}
                  className="mt-0.5"
                />
                <span>
                  I agree to receive event updates and personalized WhatsApp
                  messages about this ticket.
                </span>
              </label>

              <div className="rounded-2xl bg-ink p-4 text-white">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-sans text-sm text-white/70">Selected</span>
                  <span className="font-sans text-sm font-semibold">
                    {selectedPackage?.name || "Choose package"}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-4">
                  <span className="inline-flex items-center font-sans text-sm text-white/70">
                    <Users className="mr-2 h-4 w-4" />
                    Admits
                  </span>
                  <span className="font-sans text-sm font-semibold">
                    {selectedPackage?.admit_count || 0}
                  </span>
                </div>
                <p className="mt-4 font-sans text-2xl font-semibold">
                  {selectedPackage
                    ? formatMoney(selectedPackage.price_xaf)
                    : "0 XAF"}
                </p>
              </div>

              <Button
                type="submit"
                disabled={isPaying || !paymentsConfigured || !selectedPackage}
                className={`h-12 rounded-full font-sans text-sm font-semibold text-white ${theme.button}`}
              >
                {isPaying ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="mr-2 h-4 w-4" />
                )}
                {isPaying ? "Opening..." : "Pay securely"}
              </Button>

              {!paymentsConfigured && payload ? (
                <p className="rounded-2xl bg-raised px-4 py-3 font-sans text-sm text-ink/68">
                  Ticket payment is being connected. Packages are visible, but
                  checkout is disabled for now.
                </p>
              ) : null}
              {payload?.payment.demo_mode && demoPaymentAmount ? (
                <p className="rounded-2xl bg-raised px-4 py-3 font-sans text-sm text-ink/68">
                  Demo checkout charges {formatMoney(demoPaymentAmount)} so you
                  can test the ticket flow safely.
                </p>
              ) : null}
              {notice ? (
                <p className="rounded-2xl bg-raised px-4 py-3 font-sans text-sm text-ink/68">
                  {notice}
                </p>
              ) : null}
              {error && payload ? (
                <p className="rounded-2xl bg-destructive/10 px-4 py-3 font-sans text-sm text-destructive">
                  {error}
                </p>
              ) : null}
            </form>

            <p className="mt-4 flex items-center font-sans text-xs text-ink/54">
              <Mail className="mr-2 h-4 w-4" />
              Your QR ticket is emailed after payment verification.
            </p>
          </aside>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default EventTicketsPage;

import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

import { Button } from "@/components/ui/button";
import {
  PANACHE_SUPPORT_WHATSAPP_HREF,
  PANACHE_SUPPORT_WHATSAPP_NUMBER,
} from "@/lib/registration-links";
import { Link } from "react-router-dom";

const lastUpdated = "June 1, 2026";

const privacySections = [
  {
    title: "Information We Collect",
    question: "What information do we collect?",
    body: [
      "Registration and application details such as name, email address, phone number, city, country, competition category, social handles, portfolio links, experience, motivation, and related form answers.",
      "Voting and ticketing details such as nominee or contestant selected, vote count, ticket package, payment status, transaction reference, receipt email, and related support notes.",
      "Uploaded content such as nominee or contestant photos, portfolio material, and media submitted for review or publication.",
      "Technical data such as browser information, device type, page interactions, IP-derived security signals, and analytics events used to operate and improve the website.",
      "Messages you send directly to Panache Foundation through WhatsApp, email, forms, or other support channels.",
    ],
  },
  {
    title: "How We Use Information",
    question: "How do we use it?",
    body: [
      "To receive, review, and manage event registrations, competition applications, voting entries, ticket purchases, and participant records.",
      "To verify payments, issue receipts, reconcile successful transactions, prevent fraud, and resolve support issues.",
      "To publish approved public nominee, contestant, leaderboard, event, and winner information where relevant to Panache Foundation programs.",
      "To send operational messages about applications, payments, tickets, voting, event access, schedule changes, and important announcements.",
      "To improve website performance, security, reliability, user experience, and reporting for Panache Foundation activities.",
    ],
  },
  {
    title: "Payments",
    question: "Who handles payments?",
    body: [
      "Payments are processed through third-party payment providers such as CamPay. Panache Foundation stores payment references, statuses, amounts, and receipts needed to confirm transactions, but does not intentionally collect full card or mobile money PIN details.",
      "Payment providers may process personal and transaction data under their own privacy and security practices.",
    ],
  },
  {
    title: "WhatsApp and Group Messages",
    question: "How do we use WhatsApp messages?",
    body: [
      "If you send information through WhatsApp, Panache Foundation may use that information to provide support, register participants, confirm payments, or communicate event updates.",
      "Panache Foundation should only import or process WhatsApp group content when the relevant participants have been informed and the data is necessary for registration, voting, or event administration.",
      "Avoid sending sensitive personal data in group chats. Use direct support channels for private registration or payment issues.",
    ],
  },
  {
    title: "Sharing Information",
    question: "Who can receive your information?",
    body: [
      "We may share information with service providers that help operate the website, database, storage, email, payments, analytics, ticketing, and event administration.",
      "We may share limited public information for nominees, contestants, speakers, participants, winners, sponsors, or event listings when that publication is part of the program.",
      "We may disclose information if required by law, to protect users, to prevent fraud, or to secure Panache Foundation systems and events.",
    ],
  },
  {
    title: "Retention and Security",
    question: "How long do we keep your information and how do we protect it?",
    body: [
      "We keep information for as long as needed to run programs, resolve disputes, maintain receipts and records, satisfy legal or accounting requirements, and protect the integrity of voting and ticketing systems.",
      "We use reasonable technical and organizational safeguards, including restricted admin access, database security controls, and secure service providers. No online system can be guaranteed to be completely secure.",
    ],
  },
  {
    title: "Your Choices",
    question: "What can you ask us to change?",
    body: [
      "You may request access, correction, or deletion of your personal information, subject to records we need to keep for payments, fraud prevention, legal, accounting, voting integrity, or event safety reasons.",
      "You may ask us to stop non-essential communications. Operational messages about payments, applications, tickets, or event participation may still be sent when necessary.",
      "If public nominee or contestant information needs to be corrected, contact Panache support with the exact profile and requested update.",
    ],
  },
  {
    title: "Children and Minors",
    question: "What if the participant is a minor?",
    body: [
      "The website is intended for event, competition, voting, ticketing, and foundation program participation. If a participant is a minor, a parent, guardian, school, or authorized representative should provide consent where required.",
    ],
  },
  {
    title: "Updates",
    question: "How will you know if this policy changes?",
    body: [
      "We may update this policy when website features, programs, laws, vendors, or operating practices change. The latest version will be posted on this page with the updated date.",
    ],
  },
];

const PrivacyPolicyPage = () => {
  return (
    <div className="min-h-screen bg-canvas">
      <Header />

      <main className="programme">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h1 className="review-title">
            Privacy <em>policy</em>
          </h1>
          <p>Updated {lastUpdated}</p>
        </div>
        <div>
          <p className="mt-6 max-w-3xl font-sans text-base leading-relaxed text-ink/70 md:text-lg">
            This policy explains how Panache Foundation collects, uses, stores,
            and protects personal information through the Panache Foundation,
            Panache Expo, CYES, Panache 360, Panache D&apos;or, voting,
            registration, ticketing, and related event websites.
          </p>
          <p className="mt-4 max-w-3xl font-sans text-sm leading-relaxed text-ink/62">
            This page is an operational privacy notice for users of the site. It
            should be reviewed by qualified legal counsel for formal legal
            compliance.
          </p>
        </div>

        <div className="mt-10 border-t pt-9 grid gap-8 lg:grid-cols-[1fr_2.6fr] items-start">
          <nav
            className="lg:sticky lg:top-28 grid gap-3"
            aria-label="Policy contents"
          >
            {privacySections.map((section, i) => (
              <a
                key={section.title}
                href={"#policy-" + i}
                className="text-lg hover:underline"
              >
                {section.title}
              </a>
            ))}
            <a
              className="programme-link justify-self-start"
              href="#privacy-contact"
            >
              Contact
            </a>
          </nav>
          <div className="space-y-10">
            {privacySections.map((section, i) => (
              <section
                key={section.title}
                id={"policy-" + i}
                className="scroll-mt-32 max-w-[68ch]"
              >
                <h2 className="font-sans text-2xl font-semibold tracking-[-0.025em] text-ink">
                  {section.question}
                </h2>
                <div className="mt-4 space-y-3">
                  {section.body.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="font-sans text-base leading-relaxed text-ink/80 md:text-lg"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <section
            id="privacy-contact"
            className="scroll-mt-28 mt-8 rounded-[20px] border border-primary/18 bg-white p-5 md:p-7"
          >
            <h2 className="font-sans text-2xl font-semibold tracking-[-0.025em] text-ink">
              Contact
            </h2>
            <p className="mt-3 font-sans text-base leading-relaxed text-ink/80 md:text-lg">
              For privacy questions, corrections, or data requests, contact
              Panache Foundation support on WhatsApp at{" "}
              <span className="font-semibold text-ink">
                {PANACHE_SUPPORT_WHATSAPP_NUMBER}
              </span>
              .
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                className="h-12 rounded-full bg-black px-7 font-sans text-sm font-semibold text-white hover:bg-ink/85"
              >
                <a
                  href={PANACHE_SUPPORT_WHATSAPP_HREF}
                  target="_blank"
                  rel="noreferrer"
                >
                  Contact Support
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-12 rounded-full border-black/12 bg-white px-7 font-sans text-sm font-semibold text-ink"
              >
                <Link to="/">Back Home</Link>
              </Button>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PrivacyPolicyPage;

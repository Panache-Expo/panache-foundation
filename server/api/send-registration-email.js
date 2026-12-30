import { ciyesEmail } from "../../shared/support.js";
import { mailConfig } from "../mail-config.js";
import nodemailer from "nodemailer";
import addressparser from "nodemailer/lib/addressparser/index.js";

const envValue = (...names) => {
  for (const name of names) {
    const value = process.env[name];
    if (value !== undefined && value !== null && String(value).trim()) {
      return String(value).trim();
    }
  }
  return "";
};

const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM } = mailConfig();
const REGISTRATION_SUPPORT_EMAIL =
  envValue("REGISTRATION_SUPPORT_EMAIL", "PANACHE_SUPPORT_EMAIL") || process.env.SMTP_USER || addressparser(SMTP_FROM)[0]?.address || "";
const ADMIN_NOTIFICATION_EMAILS =
  envValue("ADMIN_NOTIFICATION_EMAILS", "PANACHE_NOTIFICATION_EMAILS") ||
  "glenmue2020@gmail.com";
const normalizeText = (value) => {
  if (value === undefined || value === null) {
    return "";
  }
  return String(value).trim();
};

const normalizeBoolean = (value) => {
  if (value === undefined || value === null) {
    return false;
  }
  if (typeof value === "boolean") {
    return value;
  }
  return String(value).toLowerCase() === "true";
};

const normalizeAdminEmails = (value) => {
  if (value === undefined || value === null) {
    return [];
  }
  if (Array.isArray(value)) {
    return value
      .map((email) => normalizeText(email))
      .filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((email) => normalizeText(email))
      .filter(Boolean);
  }
  return [];
};

const getErrorMessage = (error, fallback) =>
  error instanceof Error ? error.message : fallback;

const createTransportOptions = () => {
  const options = [];
  const addOption = (port, secure) => {
    const key = `${SMTP_HOST}:${port}:${secure}`;
    if (options.some((option) => option.key === key)) {
      return;
    }
    options.push({
      key,
      host: SMTP_HOST,
      port,
      secure,
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });
  };

  addOption(SMTP_PORT, SMTP_SECURE);

  if (SMTP_HOST.toLowerCase().includes("gmail.com")) {
    addOption(465, true);
    addOption(587, false);
  }

  return options;
};

const createVerifiedTransporter = async () => {
  let lastError = null;

  for (const option of createTransportOptions()) {
    const { key, ...transportOption } = option;
    const transporter = nodemailer.createTransport(transportOption);

    try {
      await transporter.verify();
      return transporter;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Could not connect to the SMTP server.");
};

const buildApplicantText = ({
  applicantFirstName,
  competitionTitle,
  applicationCode,
  category,
  actionHref,
  actionLabel,
  isFree,
}) => `
Hello ${applicantFirstName || "there"},

Your application for ${competitionTitle} has been received successfully.

Application code: ${applicationCode}
${category ? `Category: ${category}` : ""}

${isFree ? "Continue in WhatsApp" : actionLabel}: ${actionHref}

${isFree ? "Please continue in the WhatsApp group and one of our team members will assist you from here." : "Once your payment is confirmed, your status will be updated."}
`.trim();

const buildAdminText = ({
  applicantFirstName,
  competitionTitle,
  competitionSlug,
  applicationCode,
  category,
  email,
  phone,
  city,
  country,
  dashboardUrl,
  submittedAt,
}) => `
A new registration has been submitted.

Application code: ${applicationCode}
Competition: ${competitionTitle} (${competitionSlug || "N/A"})
Applicant: ${applicantFirstName || "N/A"}
Email: ${email || "N/A"}
WhatsApp Number: ${phone || "N/A"}
Location: ${city ? `${city}${country ? ", " : ""}` : ""}${country || "N/A"}
${category ? `Category: ${category}` : ""}
Submitted at: ${submittedAt || "N/A"}

Open dashboard: ${dashboardUrl}
`.trim();

const safeHtml = (fields) => Object.fromEntries(Object.entries(fields).map(([key, value]) => [
  key, typeof value === "string" ? value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;") : value,
]));

const buildApplicantHtml = ({
  applicantFirstName,
  competitionTitle,
  applicationCode,
  category,
  actionHref,
  actionLabel,
  isFree,
}) => {
  const safeName = applicantFirstName || "there";
  const categoryLine = category
    ? `<p style="margin:0 0 12px;">Category: <strong>${category}</strong></p>`
    : "";
  return `
    <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#111827;">
      <h2 style="margin:0 0 16px;">Panache registration received</h2>
      <p style="margin:0 0 12px;">Hello ${safeName},</p>
      <p style="margin:0 0 12px;">
        Your application for <strong>${competitionTitle}</strong> has been received successfully.
      </p>
      <p style="margin:0 0 12px;">Application code: <strong>${applicationCode}</strong></p>
      ${categoryLine}
      <p style="margin:0 0 12px;">${isFree ? "Continue your registration flow here:" : "Complete your payment here:"}</p>
      <p style="margin:0 0 20px;">
        <a href="${actionHref}" style="display:inline-block;padding:12px 18px;background:#111827;color:#ffffff;text-decoration:none;border-radius:8px;">
          ${actionLabel}
        </a>
      </p>
      <p style="margin:0 0 12px;">
        ${isFree ? "Please continue in WhatsApp and the Panache team will guide the next step." : "Once your payment is confirmed, your status will be updated and be reviewed by the Panache team."}
      </p>
      <p style="margin:0;">
        If you need help, reply to this email or contact ${REGISTRATION_SUPPORT_EMAIL || "the Panache team"}.
      </p>
    </div>
  `;
};

const buildAdminHtml = ({
  applicantFirstName,
  competitionTitle,
  competitionSlug,
  applicationCode,
  category,
  email,
  phone,
  city,
  country,
  dashboardUrl,
  submittedAt,
}) => {
  const safeName = applicantFirstName || "N/A";
  const locationLine = city ? `${city}${country ? ", " : ""}${country || ""}` : country || "";
  return `
    <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#111827;">
      <h2 style="margin:0 0 16px;">New registration logged</h2>
      <p style="margin:0 0 12px;">Application code: <strong>${applicationCode}</strong></p>
      <p style="margin:0 0 12px;">Competition: <strong>${competitionTitle}</strong> (${competitionSlug || "N/A"})</p>
      <p style="margin:0 0 12px;">Applicant: <strong>${safeName}</strong></p>
      <p style="margin:0 0 12px;">Email: <strong>${email || "N/A"}</strong></p>
      <p style="margin:0 0 12px;">WhatsApp Number: <strong>${phone || "N/A"}</strong></p>
      ${locationLine ? `<p style="margin:0 0 12px;">Location: <strong>${locationLine}</strong></p>` : ""}
      ${category ? `<p style="margin:0 0 12px;">Category: <strong>${category}</strong></p>` : ""}
      <p style="margin:0 0 12px;">Submitted: <strong>${submittedAt || "N/A"}</strong></p>
      <p style="margin:0 0 20px;">
        <a href="${dashboardUrl}" style="display:inline-block;padding:12px 18px;background:#111827;color:#ffffff;text-decoration:none;border-radius:8px;">Open dashboard</a>
      </p>
    </div>
  `;
};

// Only the server may send a receipt, after successfully storing a registration.
export async function sendRegistrationEmail(body) {
  const result = (ok, payload) => ({ ok, payload });
  if (!SMTP_USER || !SMTP_PASS || !SMTP_FROM) {
    return result(false, {
      message: "SMTP is not configured on the server.",
    });
  }

  const applicantEmail = normalizeText(body.applicantEmail);
  const applicantFirstName = normalizeText(body.applicantFirstName);
  const competitionTitle = normalizeText(body.competitionTitle);
  const applicationCode = normalizeText(body.applicationCode);
  const category = normalizeText(body.category);
  const paymentHref = normalizeText(body.paymentHref);
  const postSubmitHref = normalizeText(body.postSubmitHref);
  const recipientType = normalizeText(body.recipientType) || "applicant";
  const isFree = normalizeBoolean(body.isFree);
  const competitionSlug = normalizeText(body.competitionSlug);
  const city = normalizeText(body.city);
  const country = normalizeText(body.country);
  const email = normalizeText(body.email);
  const phone = normalizeText(body.phone);
  const submittedAt = normalizeText(body.submittedAt);
  const dashboardUrl = body.dashboardUrl;
  const adminEmails = normalizeAdminEmails(body.adminEmails);
  const defaultAdminEmails = normalizeAdminEmails(
    ADMIN_NOTIFICATION_EMAILS || REGISTRATION_SUPPORT_EMAIL
  );

  if (!applicantEmail || !competitionTitle || !applicationCode) {
    return result(false, {
      message:
        "applicantEmail, competitionTitle, and applicationCode are required.",
    });
  }

  const actionHref = isFree ? postSubmitHref || paymentHref : paymentHref || postSubmitHref;
  if (!/^https:\/\/(?:chat\.whatsapp\.com|whatsapp\.com|ayati\.me)\/[A-Za-z0-9/_?=&%-]+$/.test(actionHref) ||
      !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(applicantEmail)) {
    return result(false, {
      message: "postSubmitHref/paymentHref is required.",
    });
  }

  const actionLabel = isFree ? "Continue to WhatsApp" : "Complete payment";

  let transporter;
  try {
    transporter = await createVerifiedTransporter();
  } catch (error) {
    return result(false, {
      message: getErrorMessage(
        error,
        "Could not connect to the registration email server."
      ),
    });
  }

  const mailTasks = [];
  if (recipientType === "applicant" || recipientType === "both") {
    mailTasks.push(
      transporter.sendMail({
        from: SMTP_FROM,
        to: applicantEmail,
        replyTo: REGISTRATION_SUPPORT_EMAIL || undefined,
        subject: `Panache registration received - ${applicationCode}`,
        text: buildApplicantText({
          applicantFirstName,
          competitionTitle,
          applicationCode,
          category,
          actionHref,
          actionLabel,
          isFree,
        }),
        html: buildApplicantHtml(safeHtml({
          applicantFirstName,
          competitionTitle,
          applicationCode,
          category,
          actionHref,
          actionLabel,
          isFree,
        })),
      })
    );
  }

  const hasAdminEmails = adminEmails.length > 0 || defaultAdminEmails.length > 0;
  if ((recipientType === "admin" || recipientType === "both") && hasAdminEmails) {
    const recipients = adminEmails.length > 0 ? adminEmails : defaultAdminEmails;
    mailTasks.push(
      Promise.all(
        recipients.map((recipient) =>
          transporter.sendMail({
            from: SMTP_FROM,
            to: recipient,
            replyTo: applicantEmail || undefined,
            subject: `New ${competitionTitle} registration - ${applicationCode}`,
            text: buildAdminText({
              applicantFirstName,
              competitionTitle,
              competitionSlug,
              applicationCode,
              category,
              email,
              phone,
              city,
              country,
              dashboardUrl,
              submittedAt,
            }),
            html: buildAdminHtml(safeHtml({
              applicantFirstName,
              competitionTitle,
              competitionSlug,
              applicationCode,
              category,
              email,
              phone,
              city,
              country,
              dashboardUrl,
              submittedAt,
            })),
          })
        )
      )
    );
  }

  try {
    await Promise.all(mailTasks);
  } catch (error) {
    return result(false, {
      message: getErrorMessage(
        error,
        "Could not send the registration notification email."
      ),
    });
  }

  return result(true, {
    ok: true,
    message:
      recipientType === "both"
        ? "Registration notifications sent."
        : "Registration confirmation email sent.",
  });
}

export async function notifyNomination(id, { lang, email }) {
  const fr = lang === "fr";
  const address = addressparser(SMTP_FROM)[0]?.address;
  if (!address) throw new Error("Missing nomination sender address.");
  const from = { name: "CIYES Awards", address };
  const mail = await createVerifiedTransporter();
  const subject = fr
    ? "Prix CIYES 2027 • Candidature reçue"
    : "CIYES Awards 2027 • Nomination received";
  const text = fr
    ? "Merci. Le comité examinera votre dossier. Cette confirmation ne garantit pas une présélection."
    : "Thank you. The committee will review your submission. This receipt does not guarantee shortlisting.";
  const results = await Promise.allSettled([
    mail.sendMail({
      from,
      replyTo: ciyesEmail,
      to: email,
      subject,
      text: text + "\n\n" + (fr ? "Référence" : "Reference") + " · " + id,
    }),
    mail.sendMail({
      from,
      to: normalizeAdminEmails(ADMIN_NOTIFICATION_EMAILS),
      subject: "CIYES Awards 2027 • New nomination",
      text: "Reference " + id + "\nReview in the CIYES 2027 tab at https://panache-foundation.org/admin/participants",
    }),
  ]);
  if (results[1].status === "rejected") console.error("Committee notification failed", id);
  return results[0].status === "fulfilled";
}

export async function notifyTeamApplicant({ email, application_code, competition_slug, form_payload }) {
  const fr = form_payload.language === "fr";
  const volunteer = competition_slug === "ciyes-2027-volunteers";
  const address = addressparser(SMTP_FROM)[0]?.address;
  if (!address || !SMTP_PASS || !SMTP_USER) return false;
  const role = volunteer ? (fr ? "Bénévoles" : "Volunteers") : (fr ? "Ambassadeurs" : "Ambassadors");
  const notice = volunteer
    ? (fr ? "Nous contacterons les bénévoles présélectionnés sur WhatsApp." : "We’ll contact shortlisted volunteers on WhatsApp.")
    : (fr ? "Notre équipe vous contactera sur WhatsApp sous 48 heures." : "Our team will contact you on WhatsApp within 48 hours.");
  const mail = await createVerifiedTransporter();
  await mail.sendMail({
    from: { name: "CIYES 2027", address },
    to: { address: email, name: "" },
    replyTo: ciyesEmail,
    subject: "CIYES 2027 · " + role + (fr ? " · Candidature reçue" : " · Application received"),
    text: (fr ? "Merci pour votre candidature !" : "Thank you for applying!") + "\n\n" + notice +
      "\n\n" + (fr ? "Référence" : "Reference") + " · " + application_code,
  });
  return true;
}

export async function notifyStandPayment(row) {
  const { receipt, language, description } = row.form_payload;
  const address = addressparser(SMTP_FROM)[0]?.address;
  if (!address || !SMTP_PASS || !SMTP_USER) throw Error("Missing mail configuration");
  const mail = await createVerifiedTransporter();
  const from = { name: "CIYES 2027", address };
  const fr = language === "fr";
  const subject = fr ? "Stand CIYES 2027 · Paiement confirmé" : "CIYES 2027 exhibition stand · Payment confirmed";
  const text = fr
    ? "Votre stand à Douala est réservé. Conservez cette référence pour vos échanges avec l’équipe."
    : "Your exhibition stand in Douala is reserved. Keep this reference for the exhibition team.";
  await Promise.all([
    mail.sendMail({
      from, replyTo: ciyesEmail, to: { address: row.email, name: "" }, subject,
      text: [text, receipt, Number(row.payment_amount).toLocaleString(language) + " FCFA", "CamPay · " + row.payment_reference].join("\n"),
    }),
    mail.sendMail({
      from, to: ciyesEmail, subject: "CIYES 2027 · Stand paid · " + receipt,
      text: description + "\nCamPay · " + row.payment_reference + "\nhttps://panache-foundation.org/admin/participants",
    }),
  ]);
}

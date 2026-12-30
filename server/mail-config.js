// Keep secrets in server-only variables. Switch the transport and sender together.
export function mailConfig(env = process.env) {
  const key = env.RESEND_API_KEY?.trim();
  const from = env.RESEND_FROM?.trim();
  if (key && from) {
    return {
      SMTP_HOST: "smtp.resend.com",
      SMTP_PORT: 465,
      SMTP_SECURE: true,
      SMTP_USER: "resend",
      SMTP_PASS: key,
      SMTP_FROM: from,
    };
  }
  const port = Number(env.SMTP_PORT || env.PANACHE_SMTP_PORT || 465);
  const secure = env.SMTP_SECURE || env.PANACHE_SMTP_SECURE;
  const user =
    env.SMTP_USER ||
    env.SMTP_USERNAME ||
    env.PANACHE_SMTP_USER ||
    env.PANACHE_SMTP_USERNAME ||
    "";
  return {
    SMTP_HOST: env.SMTP_HOST || env.PANACHE_SMTP_HOST || "smtp.gmail.com",
    SMTP_PORT: port,
    SMTP_SECURE: secure ? secure.toLowerCase() !== "false" : port === 465,
    SMTP_USER: user,
    SMTP_PASS:
      env.SMTP_PASS ||
      env.SMTP_PASSWORD ||
      env.PANACHE_SMTP_PASS ||
      env.PANACHE_SMTP_PASSWORD ||
      "",
    SMTP_FROM:
      env.SMTP_FROM ||
      env.PANACHE_SMTP_FROM ||
      env.PANACHE_SMTP_FROM_EMAIL ||
      user,
  };
}

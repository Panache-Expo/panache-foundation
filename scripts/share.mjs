import { readFile, writeFile, mkdir } from "node:fs/promises";
const base = "https://panache-foundation.org";
const pages = {
  "/": ["CIYES app", "public/videos/ciyes-en-poster.jpg"],
  "/waitlist": ["Join the CIYES waitlist", "public/ciyes/tailor.webp"],
  "/donate": ["Fund a borehole", "public/videos/borehole-en-poster.jpg"],
  "/foundation": ["Panache Foundation", "CharityNight.jpg"],
  "/privacy-policy": ["Privacy policy", "CYES.jpeg"],
  "/cyes": ["CIYES Summit 2027", "ciyes/guest.webp"],
  "/cyes/workshop": ["CIYES 2027 · Workshop facilitators", "ciyes/artist.webp"],
  "/cyes/exhibition-stands": ["CIYES 2027 · Exhibition stands", "ciyes/stands.webp"],
  "/cyes/ambassadors": ["CIYES 2027 · Ambassadors and volunteers", "ciyes/team.webp"],
  "/cyes/hackathon": [
    "AGRIHACK CIYES 2027: Innovating Today for the Agriculture of Tomorrow",
    "ciyes/display.webp",
  ],
  "/cyes/tickets": ["Summit tickets", "ciyes/delegation.webp"],
  "/cyes/pitch-competition": ["Business pitch 2027", "ciyes/exchange.webp"],
  "/cyes/register": ["Summit registration", "ciyes/arrival.webp"],
  "/cyes/nominations": ["Nominations 2027", "ciyes/trophy.webp"],
  "/cyes/vote": ["Awards voting", "award3.jpeg"],
  "/cyes/leaderboard": ["2026 results", "Award2.jpeg"],
  "/cyes/contact": ["Contact CIYES", "ciyes/meeting.webp"],
  "/cyes/awards": ["Summit passes", "ciyes/tour.webp"],
  "/cyes/awards-night/2026": ["Awards Night 2026", "Award2.jpeg"],
  "/panache-expo": ["Panache Expo", "PanachExpo.jpeg"],
  "/panache-expo/blog/yannick-cabrel": [
    "Meet Yannick Cabrel · Panache Expo",
    "cabrel0.webp",
  ],
  "/panache-expo/exhibition-stands": ["Exhibition stands", "PanachExpo.jpeg"],
  "/panache-expo/charity-night": ["Charity Night", "CharityNight.jpg"],
  "/panache-expo/nominations": ["Award nominations", "PanacheAwards.jpeg"],
  "/panache-expo/panache-360": ["Panache 360", "panache360-1.jpeg"],
  "/panache-expo/panache-360/vote": ["Panache 360 vote", "panache360-1.jpeg"],
  "/panache-expo/panache-360/leaderboard": [
    "Panache 360 leaderboard",
    "panache360-1.jpeg",
  ],
  "/panache-expo/panache-360/register": [
    "Panache 360 register",
    "panache360-1.jpeg",
  ],
  "/panache-expo/panache-fashion-night": ["Runway Show", "FashionNight.jpg"],
  "/panache-expo/panache-fashion-night/register": [
    "Runway Show register",
    "FashionNight.jpg",
  ],
  "/panache-expo/miss-panache": ["Miss Panache", "MissPanache.jpeg"],
  "/panache-expo/miss-panache/vote": ["Miss Panache vote", "MissPanache.jpeg"],
  "/panache-expo/miss-panache/leaderboard": [
    "Miss Panache leaderboard",
    "MissPanache.jpeg",
  ],
  "/panache-expo/miss-panache/register": [
    "Miss Panache register",
    "MissPanache.jpeg",
  ],
  "/panache-expo/panache-dor": ["Panache D’or", "PanacheDorWinners.jpeg"],
  "/panache-expo/panache-dor/vote": [
    "Panache D’or vote",
    "PanacheDorWinners.jpeg",
  ],
  "/panache-expo/panache-dor/leaderboard": [
    "Panache D’or leaderboard",
    "PanacheDorWinners.jpeg",
  ],
  "/panache-expo/panache-dor/tickets": [
    "Panache D’or tickets",
    "PanacheDorWinners.jpeg",
  ],
  "/panache-expo/workshops": ["Workshops", "BraidingWorkshop.jpeg"],
  "/panache-expo/contact": ["Contact Panache", "Founder.jpeg"],
  "/panache-expo/register": ["Registration", "HairStyling.jpg"],
};
const template = await readFile("dist/index.html", "utf8");
await mkdir("dist/share", { recursive: true });
for (const [path, [title]] of Object.entries(pages)) {
  const key = path.slice(1).replaceAll("/", "-") || "home";
  const profile = path === "/panache-expo/blog/yannick-cabrel";
  const desc = profile
    ? "From CIYES and Panache Expo to Afropulze, meet Cameroonian graphic designer, print specialist and blogger Yannick Cabrel."
    : path === "/cyes/exhibition-stands"
      ? "Reserve a stand in Douala. Early bird pricing of 50,000 FCFA ends on 1 March 2027. Late registration costs 75,000 FCFA."
    : path === "/cyes/ambassadors"
      ? "Represent CIYES in your community or volunteer in Douala. Choose your role and apply by 15 January 2027."
    : path === "/cyes/hackathon"
      ? "AgriHack CIYES 2027 has a prize pool of 1,000,000 FCFA. Register a team of 4 or 5 to take on one of five agricultural challenges."
      : path === "/cyes/tickets" || path === "/cyes"
        ? "Join the CIYES Summit in Douala, Cameroon in April 2027. Compare Regular and VIP delegate passes."
        : title + " · Panache Foundation Cameroon";
  const html = template
    .replace(/<title>.*?<\/title>/, "<title>" + title + "</title>")
    .replace(/<meta (property="og:.*?|name="description").*?>/g, "")
    .replace(
      "</head>",
      `
 <meta name="description" content="${desc}">
 <meta property="og:title" content="${title}">
 <meta property="og:description" content="${desc}">
 <meta property="og:type" content="${profile ? "article" : "website"}">
 <meta property="og:url" content="${base + path}">
 <meta property="og:image" content="${base}/cards/${key}.jpg${profile || path.startsWith("/cyes") ? "?v=2" : ""}">
 ${profile ? '<meta property="og:image:alt" content="Yannick Cabrel, graphic designer, print specialist and blogger">' : ""}
 <meta property="og:image:width" content="1200">
 <meta property="og:image:height" content="630">
 <meta name="twitter:card" content="summary_large_image">
 </head>`,
    );
  await writeFile(
    path === "/" ? "dist/index.html" : "dist/share/" + key + ".html",
    html,
  );
}

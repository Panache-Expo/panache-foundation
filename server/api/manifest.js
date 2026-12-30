import programmes from "./ciyes-programmes.js";
import agrihack from "./agrihack.js";
import nominations from "./ciyes-nominations.js";
import ciyesDonations from "./ciyes-donations.js";
import ciyesWaitlist from "./ciyes-waitlist.js";
import ciyesTesters from "./ciyes-testers.js";
import competitionApplications from "./competition-applications.js";
import contestantAccessPass from "./contestant-access-pass.js";
import contestantPassProfile from "./contestant-access-pass-verification.js";
import cyesAccessPassAgent from "./cyes-access-pass-agent.js";
import cyesContestantVotes from "./cyes-contestant-votes.js";
import cyesVoting from "./cyes-voting.js";
import dashboardApplications from "./dashboard-applications.js";
import emailRankings from "./email-rankings.js";
import eventTickets from "./event-tickets.js";
import missPanacheContestantVotes from "./miss-panache-contestant-votes.js";
import missPanacheVoting from "./miss-panache-voting.js";
import panache360PublicCounts from "./panache-360-public-counts.js";
import panache360Voting from "./panache-360-voting-visible.js";
import panacheDorRevenueLite from "./panache-dor-revenue-lite.js";
import panacheDorRevenue from "./panache-dor-revenue.js";
import panacheDorVoting from "./panache-dor-voting-visible.js";
import panacheRankingsEmail from "./panache-rankings-email.js";
import panacheRevenue from "./panache-revenue-account-ledger.js";
import sendRegistrationEmail from "./send-registration-email.js";

export const apiHandlers = Object.freeze({
  agrihack,
  "ciyes-programmes": programmes,
  "ciyes-nominations": nominations,
  "ciyes-donations": ciyesDonations,
  "ciyes-waitlist": ciyesWaitlist,
  "ciyes-testers": ciyesTesters,
  "competition-applications": competitionApplications,
  "contestant-access-pass": contestantAccessPass,
  "contestant-pass-profile": contestantPassProfile,
  "cyes-access-pass-agent": cyesAccessPassAgent,
  "cyes-contestant-votes": cyesContestantVotes,
  "cyes-voting": cyesVoting,
  "dashboard-applications": dashboardApplications,
  "email-rankings": emailRankings,
  "event-tickets": eventTickets,
  "miss-panache-contestant-votes": missPanacheContestantVotes,
  "miss-panache-voting": missPanacheVoting,
  "panache-360-public-counts": panache360PublicCounts,
  "panache-360-voting": panache360Voting,
  "panache-dor-revenue-lite": panacheDorRevenueLite,
  "panache-dor-revenue": panacheDorRevenue,
  "panache-dor-voting": panacheDorVoting,
  "panache-rankings-email": panacheRankingsEmail,
  "panache-revenue": panacheRevenue,
  "send-registration-email": sendRegistrationEmail,
});

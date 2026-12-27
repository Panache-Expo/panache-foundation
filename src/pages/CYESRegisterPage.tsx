import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProgrammeHero } from "@/components/registration/ProgrammeHero";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import cyesEvent from "@/assets/CYES.jpeg";
import speaker1 from "@/assets/speaker1.jpeg";
import speaker2 from "@/assets/speaker2.jpeg";
import speaker3 from "@/assets/speaker3.jpeg";
import { CYES_WHATSAPP_CHANNEL_URL } from "@/lib/registration-links";
export function CYESRegisterPage() {
  return (
    <>
      <Header />
      <main>
        <ProgrammeHero
          images={[speaker1, speaker2, speaker3, cyesEvent]}
          title={
            <>
              Summit <em>registration</em>
            </>
          }
          description="Registration for July 2026 has ended. To attend the 2027 Summit, choose a delegate pass."
        >
          <Link className="programme-cta" to="/cyes/tickets">
            Compare 2027 passes <ArrowRight size={20} />
          </Link>
          <Link className="programme-row mt-9" to="/cyes/hackathon">Register a team for AgriHack 2027 <ArrowRight /></Link>
          <a className="programme-row mt-9" href={CYES_WHATSAPP_CHANNEL_URL}>
            <div>
              Just want updates?
              <small>
                Follow the free WhatsApp channel. This does not reserve a seat.
              </small>
            </div>
            <ArrowUpRight />
          </a>
          <Link className="programme-link" to="/cyes/contact">
            Contact the Summit team
          </Link>
        </ProgrammeHero>
      </main>
      <Footer variant="cyes" />
    </>
  );
}
export default CYESRegisterPage;

import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { InkText } from "@/components/InkText";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import evening from "@/assets/mediliv/CharityNight.webp";

export default function CharityNightPage() {
  return (
    <>
      <Header />
      <main className="programme-hero">
        <div>
          <h1 data-rise="" className="review-title">
            Panache <em>Charity Night</em>
          </h1>
          <InkText intro className="programme-copy">
            Over dinner and live performances in Buea, guests and partners came
            together to support young entrepreneurs in Cameroon.
          </InkText>
          <Link className="programme-cta" to="/panache-expo/contact">
            Ask about supporting the programme <ArrowRight size={20} />
          </Link>
          <p className="programme-row mt-9">
            <span>
              The 2026 edition
              <small>
                Chariot Hotel, Buea during Panache Expo, 9–11 July. The evening
                honoured people and organisations supporting young founders.
              </small>
            </span>
          </p>
          <Link className="programme-row" to="/foundation">
            <span>
              More from the Foundation
              <small>Explore the programmes behind the evening.</small>
            </span>
            <ArrowRight />
          </Link>
        </div>
        <img
          className="programme-photo"
          src={evening}
          alt="Guests at Panache Charity Night"
          data-rise=""
        />
      </main>
      <Footer />
    </>
  );
}

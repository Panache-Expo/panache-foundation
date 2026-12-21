import { InkText } from "@/components/InkText";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { competitionRegistrationLinks as entries } from "@/lib/registration-links";
import { Link, useNavigate } from "react-router-dom";
import turn from "@/assets/mediliv/turn.svg";

const options = [
  entries.missPanache,
  entries.fashionNight,
  entries.panache360,
  entries.exhibitionStands,
  { title: "CIYES 2027 Summit tickets", path: "/cyes/tickets" },
];

export const RegisterPage = () => {
  const navigate = useNavigate();
  return (
    <>
      <Header />
      <main className="editorial-form">
        <h1>
          Register for an <span>Event</span>
        </h1>
        <InkText intro className="intro">
          Choose an event to open its application form or buy a Summit pass.
        </InkText>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate(e.currentTarget.eventPath.value);
          }}
        >
          <label>
            Event
            <select required name="eventPath" defaultValue="">
              <option value="" disabled>
                Select an event
              </option>
              {options.map(({ title, path }) => (
                <option key={path} value={path}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-center gap-3">
            <img src={turn} alt="" />
            <button className="web-pill">Continue</button>
          </div>
        </form>
        <p className="mt-20">
          Need help choosing?{" "}
          <Link className="underline" to="/panache-expo/contact">
            Contact the team
          </Link>
        </p>
      </main>
      <Footer />
    </>
  );
};

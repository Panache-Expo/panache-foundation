import { InkText } from "@/components/InkText";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import studio from "@/assets/cabrel0.webp";
import stadium from "@/assets/cabrel1.webp";
import seated from "@/assets/cabrel2.webp";
export default function Yannick() {
  useEffect(() => {
    const title = document.title,
      meta = document.querySelector('meta[name="description"]'),
      old = meta?.getAttribute("content");
    document.title = "Meet Yannick Cabrel · Panache Expo";
    meta?.setAttribute(
      "content",
      "From CIYES and Panache Expo to Afropulze, meet Cameroonian graphic designer, print specialist and blogger Yannick Cabrel.",
    );
    return () => {
      document.title = title;
      meta?.setAttribute("content", old || "");
    };
  }, []);
  return (
    <>
      <Header />
      <main data-editorial="">
        <article>
          <header className="pt-12 pb-14 px-6">
            <div className="mx-auto max-w-6xl grid md:grid-cols-[1.35fr_1fr] items-center gap-10">
              <div>
                <Link
                  className="font-semibold text-primary"
                  to="/panache-expo#team"
                >
                  ← Panache Expo team
                </Link>
                <h1 className="mt-8 text-[clamp(3rem,7vw,6rem)] tracking-[-.04em] leading-[.98]">
                  <span className="font-sans font-semibold">Yannick Cabrel</span>
                  <br />
                  <span className="font-display italic text-primary">in print</span>
                </h1>
                <InkText intro className="mt-7 max-w-md text-xl leading-relaxed">
                  How a Cameroonian designer took the visuals for CIYES and Panache Expo 2026 from phone screens to printed materials.
                </InkText>
            <h2 className="mt-7 border-t pt-5 text-2xl">From screen to print</h2>
            <p className="mt-3 text-lg text-ink/75">
              A flyer can look sharp on a phone and turn out blurry on paper.
              Before a design goes to print, Yannick Cabrel checks the
              resolution against the final dimensions, considers how the colours
              will reproduce and helps the client choose a material and finish.
            </p>
              </div>
              <img
                data-rise="" src={studio}
                alt="Yannick Cabrel in a white shirt"
                className="w-full rounded-[20px]"
                width="960"
                height="1200"
              />
            </div>
          </header>
          <div className="mx-auto max-w-[70ch] px-6 py-16 text-lg leading-[1.75] space-y-6 [&_h2]:text-4xl [&_h2]:pt-6 [&_h2]:leading-tight">

            <p>
              That practical knowledge shapes his work as a graphic designer and
              creative director. He wants clients to understand what went wrong
              with a print job and how to avoid paying for the same mistake
              twice.
            </p>
            <h2>Designing for a crowd</h2>
            <p>
              In 2026, Yannick contributed to the visual communication for{" "}
              <Link className="underline" to="/cyes">
                CIYES
              </Link>{" "}
              and{" "}
              <Link className="underline" to="/panache-expo">
                Panache Expo
              </Link>
              . For an event, a design has to feel familiar from the first
              announcement online to the printed materials people see when they
              arrive.
            </p>
            <p>
              Another assignment came with a particularly memorable number.
              Clocutz set out to shave continuously for 120 hours in a Guinness
              World Record attempt. Yannick contributed to the creative
              direction, branding, publicity and communications around the
              attempt.
            </p>
            <div data-sequence="" className="grid grid-cols-2 gap-3 md:-mx-10">
              {[stadium, seated].map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt={
                    i
                      ? "Yannick seated indoors"
                      : "Yannick beside the stands at a stadium"
                  }
                  loading="lazy"
                  className="rounded-2xl w-full aspect-[3/4] object-cover object-top"
                />
              ))}
            </div>
            <h2>Writing about music</h2>
            <p>
              At 237Showbiz, Yannick worked as a blogger and content creator
              covering entertainment in Cameroon and beyond. He went on to build
              an audience for African music, artists and culture through
              Afropulze, the digital media platform he founded.
            </p>
            <p>
              His creative collaborations include the artist Yulanda. Alongside
              his work in Cameroon, he has worked with clients in the United
              States, Canada, France and Germany.
            </p>
            <h2>What makes a brand familiar?</h2>
            <p>
              For Yannick, people recognise a business through repeated
              encounters. The logo, the language of a social post and the
              quality of a printed piece all shape that impression. He works
              across visual identity, digital communication and production to
              keep those details consistent.
            </p>
            <p>
              He is also exploring AI tools for image creation and storytelling.
              The question he brings to a new tool is the same one he brings to
              a design brief. What does the audience need to understand?
            </p>
            <Link
              className="inline-block text-primary underline"
              to="/panache-expo#team"
            >
              Meet the rest of the Panache team →
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}

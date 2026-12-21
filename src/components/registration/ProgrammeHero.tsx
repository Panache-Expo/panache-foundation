import { type ReactNode } from "react";
import { CYESPhotoCard } from "@/components/cyes/CYESPageShell";
import { InkText } from "@/components/InkText";

export function ProgrammeHero({
  title,
  description,
  images,
  children,
}: {
  title: ReactNode;
  description: string;
  images: string[];
  children: ReactNode;
}) {
  return (
    <section className="programme-hero">
      <div>
        <h1 data-rise="" className="review-title">
          {title}
        </h1>
        <InkText intro className="programme-copy">
          {description}
        </InkText>
        {children}
      </div>
      <div className="programme-stack" data-portraits="">
        {images.map((image) => (
          <CYESPhotoCard key={image} image={image} alt="" className="" />
        ))}
      </div>
    </section>
  );
}

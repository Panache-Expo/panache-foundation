import { InkText } from "@/components/InkText";
import type { ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const expoInputClasses =
  "mt-2 h-12 rounded-none border-0 border-b-2 border-ink bg-transparent px-0 text-[15px] text-ink shadow-none placeholder:text-ink/42 focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:ring-offset-0";

export const expoTextareaClasses =
  "mt-2 min-h-[120px] rounded-none border-0 border-b-2 border-ink bg-transparent px-0 py-3 text-[15px] text-ink shadow-none placeholder:text-ink/42 focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:ring-offset-0";

export const expoSelectTriggerClasses =
  "mt-2 h-12 rounded-none border-0 border-b-2 border-ink bg-transparent px-0 text-left text-[15px] text-ink shadow-none focus:ring-2 focus:ring-primary/25 focus:ring-offset-0";

export const expoCheckboxClasses =
  "mt-1 h-5 w-5 rounded-md border-black/20 data-[state=checked]:border-ink data-[state=checked]:bg-ink data-[state=checked]:text-white";

interface ExpoPageHeroProps {
  eyebrow: string;
  title: ReactNode;
  description: string;
  image?: string;
  panelLabel: string;
  panelTitle: string;
  panelDescription: string;
  panelItems: Array<{ label: string; value: string }>;
}

export const ExpoPageHero = ({
  eyebrow,
  title,
  description,
  image,
  panelLabel,
  panelTitle,
  panelDescription,
  panelItems,
}: ExpoPageHeroProps) => {
  return (
    <section className="web-wash px-6 py-14 md:py-24 text-center">
      <p className="font-medium text-primary">{eyebrow}</p>
      <h1 className="expo-heading my-5 text-[clamp(2.7rem,7vw,7rem)] font-bold tracking-tight leading-none">
        {title}
      </h1>
      <InkText intro className="mx-auto max-w-3xl text-xl md:text-3xl leading-tight font-medium">
        {description}
      </InkText>
      <div
        data-hero-panel=""
        className="mx-auto mt-14 flex max-w-4xl text-left bg-white"
      >
        {image && (
          <div className="hidden md:block relative w-2/5 shrink-0">
            <img
              className="absolute inset-0 object-cover w-full h-full"
              src={image}
              alt=""
            />
          </div>
        )}
        <div className="flex-1 p-6 md:p-9">
          <p className="font-medium text-primary">{panelLabel}</p>
          <h2 className="mt-3 text-3xl font-display">{panelTitle}</h2>
          <p className="my-4">{panelDescription}</p>
          <dl>
            {panelItems.map((item) => (
              <div
                className="flex flex-wrap justify-between gap-2 py-2 border-t"
                key={item.label}
              >
                <dt>{item.label}</dt>
                <dd className="font-medium">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};

interface ExpoSidebarCardProps {
  eyebrow: string;
  title: string;
  description: string;
  points: string[];
  footer?: ReactNode;
  className?: string;
}

export const ExpoSidebarCard = ({
  eyebrow,
  title,
  description,
  points,
  footer,
  className,
}: ExpoSidebarCardProps) => {
  return (
    <aside
      className={cn("bg-[#f4f8fb] p-6 md:p-7 lg:sticky lg:top-28", className)}
    >
      <p className="font-sans text-[0.74rem] font-semibold uppercase tracking-[0.26em] text-primary">
        {eyebrow}
      </p>
      <h2
        data-rise=""
        className="mt-4 font-sans text-[clamp(2rem,3vw,2.8rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-ink"
      >
        {title}
      </h2>
      <p className="mt-4 font-sans text-[0.98rem] leading-relaxed text-ink/70">
        {description}
      </p>
      <div className="mt-7 space-y-3">
        {points.map((point) => (
          <div
            key={point}
            className="flex items-start gap-3 rounded-[1.15rem] bg-raised px-4 py-3"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p className="font-sans text-sm leading-relaxed text-ink/78">
              {point}
            </p>
          </div>
        ))}
      </div>
      {footer ? <div className="mt-7">{footer}</div> : null}
    </aside>
  );
};

interface ExpoSurfaceProps {
  children: ReactNode;
  className?: string;
}

export const ExpoSurface = ({ children, className }: ExpoSurfaceProps) => {
  return (
    <div
      data-expo-surface=""
      className={cn(
        "relative rounded-[20px] border border-black/10 bg-white/84 p-6 shadow-soft backdrop-blur-sm md:p-8",
        className,
      )}
    >
      {children}
    </div>
  );
};

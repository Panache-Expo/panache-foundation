import {
  Children,
  useRef,
  useState,
  type FormEventHandler,
  type ReactNode,
  type RefObject,
} from "react";
import { ArrowRight } from "lucide-react";

export function ApplicationSteps({
  children,
  titles,
  formRef,
  onSubmit,
  busy,
}: {
  children: ReactNode;
  titles: string[];
  formRef: RefObject<HTMLFormElement>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  busy: boolean;
}) {
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const last = step === titles.length - 1;
  function go(next: number) {
    setStep(next);
    requestAnimationFrame(() => {
      heading.current?.focus({preventScroll:true});
      heading.current?.scrollIntoView({block:"start"});
    });
  }
  return (
    <form
      noValidate
      ref={formRef}
      className="entry-form bg-white rounded-2xl border border-black/15 p-5 md:p-9"
      onSubmit={(event) => {
        const visible = event.currentTarget.querySelector(
          "section:not([hidden])",
        );
        const category = visible.querySelector<HTMLButtonElement>(
          '[role="combobox"][data-placeholder]',
        );
        if (category) {
          event.preventDefault();
          category.focus();
          category.click();
          return;
        }
        const fields = visible.querySelectorAll<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >("input,textarea,select");
        if (Array.from(fields).some((field) => !field.reportValidity())) {
          event.preventDefault();
          return;
        }
        if (last) return onSubmit(event);
        event.preventDefault();
        go(step + 1);
      }}
    >
      <h2
        ref={heading}
        tabIndex={-1}
        aria-live="polite"
        className="scroll-mt-32 text-xl font-medium text-primary outline-none"
      >
        Step {step + 1} of {titles.length} · {titles[step]}
      </h2>
      <div className="bg-black/10 my-5 h-1">
        <div
          className="bg-primary h-full motion-safe:transition-[width]"
          style={{ width: ((step + 1) * 100) / titles.length + "%" }}
        />
      </div>
      {Children.map(children, (child, i) => (
        <section hidden={step !== i}>{child}</section>
      ))}
      <div className="flex gap-4 mt-8 flex-wrap items-center">
        {step > 0 && (
          <button
            type="button"
            className="py-3 underline"
            disabled={busy}
            onClick={() => go(step - 1)}
          >
            Back
          </button>
        )}
        <button
          disabled={busy}
          type="submit"
          className="programme-cta flex-1 disabled:opacity-60"
        >
          {last
            ? busy
              ? "Submitting…"
              : "Submit and continue to WhatsApp"
            : "Next · " + titles[step + 1]}
          <ArrowRight size={19} />
        </button>
      </div>
    </form>
  );
}

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { WaterTankScene } from "./WaterTankScene";

export function TankProgress(props: ComponentProps<typeof WaterTankScene>) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const update = useRef<(value: number, cheer: boolean) => void>();
  const { level, cheering, label, percentLabel } = props;

  useEffect(() => {
    const canvas = ref.current!;
    let disposed = false,
      frame = 0,
      current = 0,
      target = 0,
      cheer = false,
      visible = false;
    let world: ReturnType<typeof import("./tank-world").createTank> | undefined;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let last = 0;
    function draw(now: number) {
      if (!visible || !world || disposed) return;
      if (now - last >= 33 || motion.matches) {
        const diff = target - current;
        const dt = Math.min(100, now - last);
        current =
          motion.matches || Math.abs(diff) < 0.0005
            ? target
            : current + diff * (1 - Math.exp(-dt / 600));
        world.draw(current, now / 1000, cheer, motion.matches);
        last = now;
      }
      if (!motion.matches) frame = requestAnimationFrame(draw);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    }
    update.current = (value, jump) => {
      target = value;
      cheer = jump;
      refresh();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    const resize = new ResizeObserver(() => {
      world?.resize();
      refresh();
    });
    motion.addEventListener("change", refresh);
    function fallback() {
      setReady(false);
      observer.disconnect();
      visible = false;
    }
    canvas.addEventListener("webglcontextlost", fallback);
    import("./tank-world")
      .then(({ createTank }) => {
        if (disposed) return;
        world = createTank(canvas);
        world.resize();
        world.draw(motion.matches ? target : current, 0, cheer, motion.matches);
        observer.observe(canvas);
        resize.observe(canvas);
        setReady(true);
      })
      .catch(() => {
        /* Keep the SVG for browsers without WebGL. */
      });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", refresh);
      canvas.removeEventListener("webglcontextlost", fallback);
      observer.disconnect();
      resize.disconnect();
      world?.dispose();
    };
  }, []);
  useEffect(() => update.current?.(level, cheering), [level, cheering]);
  return (
    <div className="relative aspect-[7/4]">
      <canvas
        ref={ref}
        role="img"
        aria-label={label}
        aria-hidden={!ready}
        className="absolute inset-0 w-full h-full"
      />
      {!ready && <WaterTankScene {...props} />}
      {ready && percentLabel && (
        <b className="absolute top-[33%] left-1/2 -translate-x-1/2 text-sm sm:text-lg bg-white rounded-lg px-2 py-0.5">
          {percentLabel}
        </b>
      )}
    </div>
  );
}

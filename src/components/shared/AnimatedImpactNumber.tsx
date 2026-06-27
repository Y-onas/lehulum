import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function parseImpactNumber(value: string) {
  const match = value.match(/^([^0-9]*)([\d,]+)(.*)$/);
  if (!match) return null;

  const prefix = match[1];
  const suffix = match[3];
  const numeric = Number.parseInt(match[2].replace(/,/g, ''), 10);
  if (Number.isNaN(numeric)) return null;

  return {
    prefix,
    suffix,
    numeric,
    format: (n: number) => `${prefix}${Math.round(n).toLocaleString()}${suffix}`,
  };
}

type AnimatedImpactNumberProps = {
  value: string;
  className?: string;
  durationMs?: number;
  /** Wait after scroll-into-view before counting (helps desktop card fades finish first). */
  delayMs?: number;
};

export default function AnimatedImpactNumber({
  value,
  className,
  durationMs = 450,
  delayMs = 0,
}: AnimatedImpactNumberProps) {
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);
  const [display, setDisplay] = useState('0');

  useEffect(() => {
    const parsed = parseImpactNumber(value);
    if (!parsed) {
      setDisplay(value);
      return;
    }

    const el = ref.current;
    if (!el) return;

    setDisplay(parsed.format(0));

    const runAnimation = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;

      const start = performance.now();
      const { numeric, format } = parsed;

      const tick = (now: number) => {
        const progress = Math.min((now - start) / durationMs, 1);
        const eased = 1 - (1 - progress) ** 3;
        setDisplay(format(numeric * eased));
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };

      requestAnimationFrame(tick);
    };

    let delayTimer: ReturnType<typeof setTimeout> | undefined;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: () => {
        delayTimer = setTimeout(runAnimation, delayMs);
      },
    });

    ScrollTrigger.refresh();

    return () => {
      if (delayTimer) clearTimeout(delayTimer);
      trigger.kill();
    };
  }, [delayMs, durationMs, value]);

  return (
    <div ref={ref} className={className}>
      {display}
    </div>
  );
}

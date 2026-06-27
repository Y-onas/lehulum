import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

type MobileSnapRailProps<T> = {
  items: T[];
  getKey: (item: T, index: number) => string;
  renderItem: (item: T, index: number) => ReactNode;
  desktopClassName?: string;
  mobileItemClassName?: string;
  showDots?: boolean;
  desktopRef?: RefObject<HTMLDivElement | null>;
  dotsTheme?: 'light' | 'dark';
};

export default function MobileSnapRail<T>({
  items,
  getKey,
  renderItem,
  desktopClassName = 'hidden md:grid md:grid-cols-3 gap-6',
  mobileItemClassName = 'w-[calc(100vw-3rem)] max-w-[360px]',
  showDots = true,
  desktopRef,
  dotsTheme = 'light',
}: MobileSnapRailProps<T>) {
  const inactiveDot = dotsTheme === 'dark' ? 'bg-white/25' : 'bg-black/20';
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || items.length <= 1) return;

    const onScroll = () => {
      const first = el.firstElementChild as HTMLElement | null;
      if (!first) return;
      const step = first.offsetWidth + 16;
      const index = Math.round(el.scrollLeft / step);
      setActiveIndex(Math.min(items.length - 1, Math.max(0, index)));
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [items.length]);

  if (items.length === 0) return null;

  return (
    <>
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory px-6 -mx-6 pb-2 md:hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, index) => (
          <div key={getKey(item, index)} className={`snap-center shrink-0 ${mobileItemClassName}`}>
            {renderItem(item, index)}
          </div>
        ))}
      </div>

      {showDots && items.length > 1 && (
        <div className="flex justify-center gap-2 mt-5 md:hidden" aria-hidden>
          {items.map((item, index) => (
            <span
              key={getKey(item, index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === activeIndex ? 'w-6 bg-[#F5C400]' : `w-1.5 ${inactiveDot}`
              }`}
            />
          ))}
        </div>
      )}

      <div ref={desktopRef} className={desktopClassName}>
        {items.map((item, index) => (
          <div key={getKey(item, index)}>{renderItem(item, index)}</div>
        ))}
      </div>
    </>
  );
}

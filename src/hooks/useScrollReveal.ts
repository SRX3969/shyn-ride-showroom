import { useEffect, useRef, useState, useCallback } from "react";

interface ScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
}

export function useScrollReveal<T extends HTMLElement>(options: ScrollRevealOptions = {}) {
  const { threshold = 0.15, rootMargin = "0px 0px -60px 0px", once = true } = options;
  const ref = useRef<T>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) observer.unobserve(el);
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return { ref, isVisible };
}

export function useStaggerReveal(itemCount: number, options: ScrollRevealOptions = {}) {
  const { threshold = 0.05, rootMargin = "0px 0px -20px 0px", once = true } = options;
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleItems, setVisibleItems] = useState<boolean[]>(() =>
    new Array(itemCount).fill(false),
  );
  const hasTriggeredRef = useRef(false);

  const triggerStagger = useCallback((count: number) => {
    if (count <= 0) return;
    hasTriggeredRef.current = true;
    setVisibleItems(new Array(count).fill(false));
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < count; i++) {
      timers.push(
        setTimeout(
          () => {
            setVisibleItems((prev) => {
              const next = prev.length === count ? [...prev] : new Array(count).fill(false);
              next[i] = true;
              return next;
            });
          },
          Math.min(i, 6) * 70,
        ),
      );
    }
    return () => timers.forEach(clearTimeout);
  }, []);

  // If items arrive asynchronously after container is already mounted/visible, reveal them cleanly
  useEffect(() => {
    if (itemCount === 0) {
      setVisibleItems([]);
      return;
    }
    if (hasTriggeredRef.current) {
      return triggerStagger(itemCount);
    }
  }, [itemCount, triggerStagger]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || itemCount === 0) return;

    let cancelTimers: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          cancelTimers = triggerStagger(itemCount);
          if (once) observer.unobserve(el);
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (cancelTimers) cancelTimers();
    };
  }, [itemCount, threshold, rootMargin, once, triggerStagger]);

  return { containerRef, visibleItems };
}

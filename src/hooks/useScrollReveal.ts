import { useEffect, useState, useCallback } from "react";

interface ScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
}

export function useScrollReveal<T extends HTMLElement>(
  options: ScrollRevealOptions = {},
) {
  const { threshold = 0.01, rootMargin = "40px 0px", once = true } = options;
  const [element, setElement] = useState<T | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  // Callback ref ensures IntersectionObserver attaches even when elements mount after async queries
  const ref = useCallback((node: T | null) => {
    setElement(node);
  }, []);

  useEffect(() => {
    if (!element) return;

    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.98 && rect.bottom > 0) {
      setIsVisible(true);
      if (once) return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          setIsVisible(true);
          if (once) observer.unobserve(element);
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [element, threshold, rootMargin, once]);

  return { ref, isVisible };
}

export function useStaggerReveal(
  itemCount: number,
  options: ScrollRevealOptions = {},
) {
  const { threshold = 0.01, rootMargin = "40px 0px", once = true } = options;
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [visibleItems, setVisibleItems] = useState<boolean[]>(() =>
    new Array(itemCount).fill(false),
  );
  const [hasTriggered, setHasTriggered] = useState(false);

  const containerRef = useCallback((node: HTMLDivElement | null) => {
    setContainer(node);
  }, []);

  const triggerStagger = useCallback((count: number) => {
    if (count <= 0) return;
    setHasTriggered(true);
    setVisibleItems(new Array(count).fill(false));
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < count; i++) {
      timers.push(
        setTimeout(() => {
          setVisibleItems((prev) => {
            const next =
              prev.length === count ? [...prev] : new Array(count).fill(false);
            next[i] = true;
            return next;
          });
        }, Math.min(i, 6) * 55),
      );
    }
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (itemCount === 0) {
      setVisibleItems([]);
      return;
    }
    if (hasTriggered) {
      return triggerStagger(itemCount);
    }
  }, [itemCount, hasTriggered, triggerStagger]);

  useEffect(() => {
    if (!container || itemCount === 0) return;

    const rect = container.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.98 && rect.bottom > 0) {
      return triggerStagger(itemCount);
    }

    let cancelTimers: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          cancelTimers = triggerStagger(itemCount);
          if (once) observer.unobserve(container);
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(container);
    return () => {
      observer.disconnect();
      if (cancelTimers) cancelTimers();
    };
  }, [container, itemCount, threshold, rootMargin, once, triggerStagger]);

  return { containerRef, visibleItems };
}

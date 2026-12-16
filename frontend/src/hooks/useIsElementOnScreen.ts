import { useEffect, useState, type RefObject } from 'react';

export function useIsElementOnScreen(elementRef: RefObject<HTMLElement | null>): boolean {
  const [isElementOnScreen, setIsElementOnScreen] = useState(false);

  useEffect(() => {
    const observedElement = elementRef.current;
    if (!observedElement) return;
    const visibilityObserver = new IntersectionObserver(([entry]) =>
      setIsElementOnScreen(entry?.isIntersecting ?? false),
    );
    visibilityObserver.observe(observedElement);
    return () => visibilityObserver.disconnect();
  }, [elementRef]);

  return isElementOnScreen;
}

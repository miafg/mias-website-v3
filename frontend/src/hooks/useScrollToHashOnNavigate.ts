import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function useScrollToHashOnNavigate(): void {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    const targetSectionId = decodeURIComponent(hash.slice(1));
    document.getElementById(targetSectionId)?.scrollIntoView({ behavior: 'smooth' });
  }, [pathname, hash]);
}

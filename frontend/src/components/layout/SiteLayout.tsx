import { Outlet } from 'react-router-dom';
import { useScrollToHashOnNavigate } from '../../hooks/useScrollToHashOnNavigate';
import SiteFooter from './SiteFooter';
import SiteHeader from './SiteHeader';

export default function SiteLayout() {
  useScrollToHashOnNavigate();

  return (
    <div className="site">
      <SiteHeader />
      <main className="site-main">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}

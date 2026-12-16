import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';

export default function NotFound() {
  return (
    <section className="coming-soon">
      <h1>Page not found</h1>
      <p>
        <Link to={ROUTES.home}>Back home</Link>
      </p>
    </section>
  );
}

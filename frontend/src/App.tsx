import { Route, Routes } from 'react-router-dom';
import SiteLayout from './components/layout/SiteLayout';
import { ROUTES } from './constants/routes';
import Home from './pages/Home';
import IngredientWeights from './pages/IngredientWeights';
import NotFound from './pages/NotFound';
import RecipeCostCalculator from './pages/RecipeCostCalculator';

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path={ROUTES.home} element={<Home />} />
        <Route path={ROUTES.recipeCost} element={<RecipeCostCalculator />} />
        <Route path={ROUTES.ingredientWeights} element={<IngredientWeights />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

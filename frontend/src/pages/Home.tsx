import AboutAndContactSection from '../components/home/AboutAndContactSection';
import HeroSection from '../components/home/HeroSection';
import WorkSection from '../components/home/WorkSection';

export default function Home() {
  return (
    <div className="home page-width">
      <HeroSection />
      <WorkSection />
      <AboutAndContactSection />
    </div>
  );
}

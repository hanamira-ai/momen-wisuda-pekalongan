import { useState } from 'react';
import { About } from './components/About';
import { Faq } from './components/Faq';
import { Footer } from './components/Footer';
import { Gallery } from './components/Gallery';
import { Hero } from './components/Hero';
import { Nav } from './components/Nav';
import { Order } from './components/Order';
import { Packages } from './components/Packages';
import { content, type SpotId } from './data/content';

export interface OrderSelection {
  spot: SpotId | null;
  packageIndex: number | null;
}

export default function App() {
  const [orderSelection, setOrderSelection] = useState<OrderSelection>({
    spot: null,
    packageIndex: null,
  });
  const [prefillTrigger, setPrefillTrigger] = useState(0);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-full focus:bg-cream focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-text-on-light"
      >
        {content.a11y.skipToContent}
      </a>

      <Nav />

      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <About />
        <Gallery
          selectedSpot={orderSelection.spot}
          onSelectSpot={(spot) => {
            setOrderSelection((prev) => ({
              ...prev,
              spot,
            }));
            setPrefillTrigger((n) => n + 1);
          }}
        />
        <Packages
          selectedPackage={orderSelection.packageIndex}
          onSelectPackage={(packageIndex) => {
            setOrderSelection((prev) => ({
              ...prev,
              packageIndex,
            }));
            setPrefillTrigger((n) => n + 1);
          }}
        />
        <Faq />
        <Order
          selectedSpot={orderSelection.spot}
          selectedPackage={orderSelection.packageIndex}
          prefillTrigger={prefillTrigger}
          onSpotChange={(spot) =>
            setOrderSelection((prev) => ({
              ...prev,
              spot,
            }))
          }
          onPackageChange={(packageIndex) =>
            setOrderSelection((prev) => ({
              ...prev,
              packageIndex,
            }))
          }
        />
      </main>

      <Footer />
    </>
  );
}

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Navbar } from './components/Navbar.tsx';
import { BarraProgreso } from './components/BarraProgreso.tsx';
import { AuthProvider } from './lib/auth-context.tsx';
import { Inicio } from './pages/Inicio.tsx';
import { Soluciones } from './pages/Soluciones.tsx';
import { SIP } from './pages/SIP.tsx';
import { Proyectos } from './pages/Proyectos.tsx';
import { Nosotros } from './pages/Nosotros.tsx';
import { Contacto, SipTierOption } from './pages/Contacto.tsx';
import { Portal } from './pages/Portal.tsx';

type PageId =
  | 'inicio'
  | 'soluciones'
  | 'sip'
  | 'proyectos'
  | 'nosotros'
  | 'contacto'
  | 'portal';

export interface NavigateOptions {
  interest?: string;
  sipTier?: SipTierOption;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('inicio');
  const [selectedInterest, setSelectedInterest] = useState<string | undefined>(
    undefined
  );
  const [selectedSipTier, setSelectedSipTier] = useState<
    SipTierOption | undefined
  >(undefined);
  const shouldReduceMotion = useReducedMotion();

  // Handle hash change synchronization
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (
        hash === 'soluciones' ||
        hash === 'sip' ||
        hash === 'proyectos' ||
        hash === 'nosotros' ||
        hash === 'contacto' ||
        hash === 'portal'
      ) {
        setCurrentPage(hash);
      } else {
        setCurrentPage('inicio');
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Update page title per view
  useEffect(() => {
    const titles: Record<PageId, string> = {
      inicio: 'PRISMA · Una idea entra. Un sistema sale.',
      soluciones: 'Soluciones · PRISMA · Cuatro caminos.',
      sip: 'SIP · Sistema Integral PRISMA.',
      proyectos: 'Proyectos · PRISMA · Lo que construimos.',
      nosotros: 'Nosotros · PRISMA · Tecnología sin humo.',
      contacto: 'Contacto · PRISMA · Empezar un proyecto.',
      portal: 'Portal SIP · PRISMA · Asociados y Contratos.',
    };
    document.title =
      titles[currentPage] || 'PRISMA · Tecnología, Automatización y Diseño';
  }, [currentPage]);

  const handleNavigate = (
    page: string,
    param?: string | NavigateOptions
  ) => {
    const target = page.toLowerCase() as PageId;

    if (typeof param === 'string') {
      setSelectedInterest(param);
      setSelectedSipTier(undefined);
    } else if (param && typeof param === 'object') {
      setSelectedInterest(param.interest);
      setSelectedSipTier(param.sipTier);
    } else if (target !== 'contacto') {
      setSelectedInterest(undefined);
      setSelectedSipTier(undefined);
    }

    if (window.location.hash !== `#${target}`) {
      window.location.hash = `#${target}`;
    }
    setCurrentPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AuthProvider>
      <div className="min-h-screen bg-white text-[#0B0B0D] flex flex-col font-sans selection:bg-[#FF2FA8] selection:text-[#0B0B0D]">
        {/* Scroll Progress Bar across the brand gradient */}
        <BarraProgreso />

        {/* Sticky Top Navbar */}
        <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

        {/* Main page view with 350ms fade transition */}
        <main className="grow w-full relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.35,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="w-full"
            >
              {currentPage === 'inicio' && (
                <Inicio onNavigate={handleNavigate} />
              )}
              {currentPage === 'soluciones' && (
                <Soluciones onNavigate={handleNavigate} />
              )}
              {currentPage === 'sip' && <SIP onNavigate={handleNavigate} />}
              {currentPage === 'proyectos' && (
                <Proyectos onNavigate={handleNavigate} />
              )}
              {currentPage === 'nosotros' && (
                <Nosotros onNavigate={handleNavigate} />
              )}
              {currentPage === 'contacto' && (
                <Contacto
                  onNavigate={handleNavigate}
                  initialInterest={selectedInterest}
                  initialSipTier={selectedSipTier}
                />
              )}
              {currentPage === 'portal' && (
                <Portal onNavigate={handleNavigate} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </AuthProvider>
  );
}

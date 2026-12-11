import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Reveal } from './Reveal.tsx';

interface CasoExito {
  id: string;
  num: string;
  iniciales: string;
  nombre: string;
  cargo: string;
  empresa: string;
  sector: string;
  solucion: string;
  color: string;
  tintBg: string;
  cita: string;
  antes: string;
  cambio: string;
  resultado: string;
}

const casosExito: CasoExito[] = [
  {
    id: 'almacenes-septima',
    num: '01',
    iniciales: 'CR',
    nombre: 'Camilo Restrepo',
    cargo: 'Director de Operaciones',
    empresa: 'Almacenes La Séptima',
    sector: 'Comercio y Retail',
    solucion: 'Software a medida',
    color: '#4F7BFF',
    tintBg: 'rgba(79, 123, 255, 0.14)',
    cita: 'Dejamos atrás las hojas de cálculo sueltas entre sedes. Hoy todo el equipo ve las ventas y el inventario en el mismo sistema sin esperar al cierre del día.',
    antes:
      'Control manual en archivos separados por punto de venta y conciliaciones tardías.',
    cambio:
      'Plataforma centralizada de inventario, traslados y caja diseñada para su operación.',
    resultado: 'Cierre diario en tiempo real en las 4 sedes sin reprocesos.',
  },
  {
    id: 'distribuidora-andina',
    num: '02',
    iniciales: 'VG',
    nombre: 'Valentina Gómez',
    cargo: 'Gerente Administrativa',
    empresa: 'Distribuidora Andina del Café',
    sector: 'Logística y Distribución',
    solucion: 'Automatización',
    color: '#9B3CF5',
    tintBg: 'rgba(155, 60, 245, 0.14)',
    cita: 'Pasábamos horas copiando pedidos de WhatsApp al sistema de facturación. La automatización nos devolvió el foco comercial y eliminó errores de digitación.',
    antes:
      'Toma de pedidos manual por mensajes y envío tardío de confirmaciones de despacho.',
    cambio:
      'Flujo automatizado que valida pedidos, genera órdenes y avisa al equipo logístico.',
    resultado: 'Cero digitación manual en pedidos recurrentes y despacho más ágil.',
  },
  {
    id: 'centro-vitalia',
    num: '03',
    iniciales: 'AM',
    nombre: 'Andrés Felipe Morales',
    cargo: 'Cofundador',
    empresa: 'Centro Vitalia',
    sector: 'Salud y Bienestar',
    solucion: 'Experiencia e Interfaces',
    color: '#FF2FA8',
    tintBg: 'rgba(255, 47, 168, 0.14)',
    cita: 'Nuestros pacientes abandonaban la reserva porque el flujo anterior era confuso desde el celular. Con la nueva interfaz agendan en menos de un minuto.',
    antes:
      'Agenda fragmentada por teléfono y altas tasas de inasistencia por falta de recordatorios.',
    cambio:
      'Portal web limpio para agendar citas con recordatorios automáticos claros.',
    resultado: '35% menos inasistencias durante los primeros tres meses de uso.',
  },
  {
    id: 'grupo-via',
    num: '04',
    iniciales: 'MO',
    nombre: 'Mariana Ospina',
    cargo: 'Líder Financiera',
    empresa: 'Grupo Soluciones Vía',
    sector: 'Servicios B2B',
    solucion: 'Conexión y Métricas',
    color: '#FF8A3D',
    tintBg: 'rgba(255, 138, 61, 0.14)',
    cita: 'Por primera vez conectamos cotizaciones, facturación y recaudo en un solo tablero. Tomamos decisiones con cifras vivas y sin esperar fin de mes.',
    antes:
      'Información comercial y contable aislada en tres herramientas distintas.',
    cambio:
      'Integración directa vía API y panel ejecutivo actualizado de cartera y flujo.',
    resultado: 'Visibilidad diaria del negocio y reportes listos al instante.',
  },
];

export function CarruselTestimonios() {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  const total = casosExito.length;
  const activeCaso = casosExito[activeIndex];

  useEffect(() => {
    if (isPaused || shouldReduceMotion) return;

    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % total);
    }, 7000);

    return () => clearInterval(timer);
  }, [isPaused, shouldReduceMotion, total]);

  const handleSelect = (index: number) => {
    if (index === activeIndex) return;
    setDirection(index > activeIndex ? 1 : -1);
    setActiveIndex(index);
  };

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <section
      aria-label="Testimonios de clientes"
      className="mobile-offscreen-auto w-full bg-[#F5F5F7] py-[96px] md:py-[130px]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        {/* Encabezado con controles sutiles del carrusel */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 md:mb-14">
          <Reveal>
            <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-4">
              Casos de éxito · Testimonios
            </span>
            <h2 className="text-[40px] md:text-[72px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D] max-w-3xl text-balance">
              Lo que dicen quienes trabajan con nosotros
              <span className="text-[#FF2FA8]">.</span>
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="flex items-center gap-4 self-start lg:self-end">
              <span className="text-[14px] font-semibold tabular-nums text-[#6E6E73]">
                {activeCaso.num} / 0{total}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Ver testimonio anterior"
                  className="w-11 h-11 rounded-full bg-white border border-[#E8E8ED] hover:border-[#0B0B0D] text-[#0B0B0D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Ver siguiente testimonio"
                  className="w-11 h-11 rounded-full bg-white border border-[#E8E8ED] hover:border-[#0B0B0D] text-[#0B0B0D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Contenedor interactivo del carrusel sutil */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
        >
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.article
                key={activeCaso.id}
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, x: direction * 12 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: direction * -12 }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
                }
                className="bg-white rounded-[44px] md:rounded-[50px] border border-[#E8E8ED] p-8 sm:p-10 md:p-14"
              >
                {/* Franja de espectro sutil superior del caso */}
                <div
                  style={{ backgroundColor: activeCaso.color }}
                  className="w-16 h-[5px] rounded-full mb-8"
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                  {/* Columna izquierda: cita editorial y autor */}
                  <div className="lg:col-span-8 flex flex-col justify-between gap-8">
                    <div className="flex flex-wrap items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#6E6E73]">
                      <span>{activeCaso.solucion}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeCaso.sector}</span>
                    </div>

                    <blockquote className="text-[22px] sm:text-[28px] md:text-[32px] font-bold leading-[1.22] tracking-[-0.03em] text-[#0B0B0D] text-balance">
                      “{activeCaso.cita}”
                    </blockquote>

                    <div className="flex items-center gap-4 pt-2">
                      <div
                        style={{ backgroundColor: activeCaso.tintBg }}
                        className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-[15px] text-[#0B0B0D] shrink-0"
                      >
                        {activeCaso.iniciales}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[17px] font-bold text-[#0B0B0D] tracking-tight">
                          {activeCaso.nombre}
                        </span>
                        <span className="text-[15px] text-[#6E6E73]">
                          {activeCaso.cargo} · {activeCaso.empresa}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Columna derecha: evolución del caso separada con líneas finas */}
                  <div className="lg:col-span-4 flex flex-col gap-5 pt-6 border-t border-[#E8E8ED] lg:border-t-0 lg:pt-0">
                    <div>
                      <span className="block text-[12px] uppercase tracking-[0.14em] font-semibold text-[#6E6E73] mb-1.5">
                        Situación inicial
                      </span>
                      <p className="text-[15px] text-[#424245] leading-relaxed">
                        {activeCaso.antes}
                      </p>
                    </div>

                    <div className="pt-5 border-t border-[#E8E8ED]">
                      <span className="block text-[12px] uppercase tracking-[0.14em] font-semibold text-[#6E6E73] mb-1.5">
                        Con PRISMA
                      </span>
                      <p className="text-[15px] text-[#424245] leading-relaxed">
                        {activeCaso.cambio}
                      </p>
                    </div>

                    <div className="pt-5 border-t border-[#E8E8ED]">
                      <span className="block text-[12px] uppercase tracking-[0.14em] font-semibold text-[#6E6E73] mb-1.5">
                        Resultado
                      </span>
                      <p className="text-[16px] font-bold text-[#0B0B0D] leading-snug tabular-nums">
                        {activeCaso.resultado}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          {/* Selectores sutiles por caso de éxito */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
            {casosExito.map((caso, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={caso.id}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  aria-pressed={isActive}
                  className={`text-left px-5 py-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isActive
                      ? 'bg-white border-[#0B0B0D] text-[#0B0B0D]'
                      : 'bg-white/60 border-[#E8E8ED] text-[#6E6E73] hover:bg-white hover:text-[#0B0B0D]'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block text-[14px] font-bold truncate">
                      {caso.empresa}
                    </span>
                    <span className="block text-[12px] text-[#6E6E73] truncate">
                      {caso.solucion}
                    </span>
                  </div>
                  <span
                    className={`text-[13px] font-bold tabular-nums shrink-0 ${
                      isActive ? 'text-[#0B0B0D]' : 'text-[#6E6E73]'
                    }`}
                  >
                    {caso.num}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

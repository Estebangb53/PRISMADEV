import { motion, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';
import { Cinta } from '../components/Cinta.tsx';
import { Banda, BandaItem } from '../components/Banda.tsx';
import { TarjetaProyecto } from '../components/TarjetaProyecto.tsx';
import { FranjaCTA } from '../components/FranjaCTA.tsx';
import { Footer } from '../components/Footer.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { CarruselTestimonios } from '../components/CarruselTestimonios.tsx';
import type { NavigateOptions } from '../App.tsx';

interface InicioProps {
  onNavigate: (page: string, options?: string | NavigateOptions) => void;
}

export function Inicio({ onNavigate }: InicioProps) {
  const shouldReduceMotion = useReducedMotion();

  // Word-by-word animation for hero headline
  const heroWords = [
    { text: 'Una', gradient: false },
    { text: 'idea', gradient: false },
    { text: 'entra.', gradient: false, breakAfter: true },
    { text: 'Un', gradient: false },
    { text: 'sistema', gradient: true },
    { text: 'sale.', gradient: true },
  ];

  const bandasData: BandaItem[] = [
    {
      num: '01',
      titulo: 'Software a medida',
      frase: 'Plataformas hechas para ti.',
      colorBg: '#4F7BFF', // azul = software
      etiquetas: ['Plataformas', 'Sistemas internos', 'Portales y APIs'],
      initialOpen: true,
    },
    {
      num: '02',
      titulo: 'Automatización',
      frase: 'Menos tareas manuales.',
      colorBg: '#9B3CF5', // morado = automatización
      textoBlanco: true,
      etiquetas: [
        'Tareas repetitivas',
        'Avisos y documentos',
        'Asistentes con IA',
      ],
      initialOpen: false,
    },
    {
      num: '03',
      titulo: 'Experiencia',
      frase: 'Interfaces claras.',
      colorBg: '#FF2FA8', // rosa = experiencia
      etiquetas: ['Interfaces', 'Sitios web', 'Identidad visual'],
      initialOpen: false,
    },
    {
      num: '04',
      titulo: 'Conexión',
      frase: 'Tus herramientas unidas.',
      colorBg: '#FF8A3D', // naranja = conexión
      etiquetas: ['Ventas e inventario', 'Un solo lugar'],
      initialOpen: false,
    },
    {
      num: '05',
      titulo: 'Control y métricas',
      frase: 'Ve cómo va tu operación.',
      colorBg: '#FFC928', // amarillo = control y métricas
      etiquetas: ['Paneles', 'Reportes'],
      initialOpen: false,
    },
  ];

  const caminoPasos = [
    {
      num: '01',
      color: '#4F7BFF',
      outlineClass: 'text-outline-num-blue',
      titulo: 'Descubrimiento',
      texto: 'Entendemos tu negocio y el problema real.',
    },
    {
      num: '02',
      color: '#9B3CF5',
      outlineClass: 'text-outline-num-purple',
      titulo: 'Diseño',
      texto: 'Definimos flujos, datos y permisos.',
    },
    {
      num: '03',
      color: '#FF2FA8',
      outlineClass: 'text-outline-num-pink',
      titulo: 'Construcción',
      texto: 'Avanzamos por etapas que puedes ver funcionando.',
    },
    {
      num: '04',
      color: '#FF8A3D',
      outlineClass: 'text-outline-num-orange',
      titulo: 'Entrega y mejora',
      texto: 'Capacitamos, damos soporte y seguimos mejorando.',
    },
  ];

  return (
    <div className="w-full bg-white text-[#0B0B0D]">
      {/* 2. Hero (Fondo blanco, 72 px arriba y 96 abajo) */}
      <section className="w-full bg-white pt-[72px] pb-[96px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 text-left">
          {/* Etiqueta */}
          <Reveal delay={0}>
            <span className="inline-block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-6">
              Tecnología · Automatización · Diseño
            </span>
          </Reveal>

          {/* Titular Display XL en dos líneas */}
          <h1 className="text-[52px] sm:text-[80px] lg:text-[112px] xl:text-[128px] font-bold leading-[0.95] tracking-[-0.045em] text-[#0B0B0D] max-w-6xl">
            {heroWords.map((word, idx) => (
              <span key={idx} className="inline-block">
                <motion.span
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 24 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: idx * 0.09,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`inline-block mr-[0.25em] ${
                    word.gradient ? 'brand-gradient-text' : ''
                  }`}
                >
                  {word.text}
                </motion.span>
                {word.breakAfter && <br className="hidden sm:inline" />}
              </span>
            ))}
          </h1>

          {/* Texto de 22 px a 32 px debajo */}
          <Reveal delay={0.4}>
            <p className="mt-8 text-[20px] md:text-[22px] leading-[1.4] text-[#424245] max-w-[600px]">
              Tomamos lo que tu negocio necesita y lo convertimos en software,
              automatización y diseño que sí se usan.
            </p>
          </Reveal>

          {/* Dos botones de 52 px de alto en fila a 40 px debajo */}
          <Reveal delay={0.5}>
            <div className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <motion.button
                onClick={() => onNavigate('contacto')}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { scale: 1.03, filter: 'brightness(1.05)' }
                }
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                className="h-[52px] px-8 rounded-full bg-[#FF2FA8] text-[#0B0B0D] font-semibold text-[17px] cursor-pointer flex items-center justify-center whitespace-nowrap transition-all"
              >
                Empezar un proyecto
              </motion.button>

              <motion.button
                onClick={() => {
                  const el = document.getElementById('camino-de-la-luz');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { scale: 1.03, filter: 'brightness(1.05)' }
                }
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                className="h-[52px] px-8 rounded-full bg-transparent border border-[#0B0B0D] text-[#0B0B0D] font-semibold text-[17px] cursor-pointer flex items-center justify-center whitespace-nowrap transition-all"
              >
                Ver cómo trabajamos
              </motion.button>
            </div>
          </Reveal>

          {/* Franja editorial inferior para equilibrar el primer pantallazo */}
          <Reveal delay={0.6}>
            <div className="mt-16 pt-7 border-t border-[#E8E8ED] grid grid-cols-1 sm:grid-cols-3 gap-6">
              <button
                type="button"
                onClick={() => onNavigate('sip')}
                className="group text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <span className="block text-[12px] font-semibold text-[#6E6E73] mb-0.5">
                    Membresías
                  </span>
                  <span className="text-[15px] font-bold text-[#0B0B0D] group-hover:text-[#FF2FA8] transition-colors">
                    Sistema Integral PRISMA (SIP)
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="text-[#6E6E73] group-hover:text-[#0B0B0D] group-hover:translate-x-1 transition-all"
                >
                  →
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('portal')}
                className="group text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <span className="block text-[12px] font-semibold text-[#6E6E73] mb-0.5">
                    Asociados
                  </span>
                  <span className="text-[15px] font-bold text-[#0B0B0D] group-hover:text-[#FF2FA8] transition-colors">
                    Portal de contratos y beneficios
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="text-[#6E6E73] group-hover:text-[#0B0B0D] group-hover:translate-x-1 transition-all"
                >
                  →
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('proyectos')}
                className="group text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <span className="block text-[12px] font-semibold text-[#6E6E73] mb-0.5">
                    Portafolio
                  </span>
                  <span className="text-[15px] font-bold text-[#0B0B0D] group-hover:text-[#FF2FA8] transition-colors">
                    Sistemas y prototipos en marcha
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="text-[#6E6E73] group-hover:text-[#0B0B0D] group-hover:translate-x-1 transition-all"
                >
                  →
                </span>
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Cinta (Fondo #F5F5F7, 28 px espacio arriba y abajo) */}
      <Cinta />

      {/* 4. Lo que hacemos (Fondo blanco, 120 px espacio arriba) */}
      <section className="w-full bg-white pt-[120px] pb-0">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 mb-12 md:mb-16">
          <Reveal>
            <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-4">
              Lo que hacemos
            </span>
            <h2 className="text-[40px] md:text-[80px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D]">
              Una luz.
              <br />
              Cinco resultados.
            </h2>
          </Reveal>
        </div>

        {/* Cinco bandas desplegables sin separación entre sí */}
        <div className="w-full">
          {bandasData.map((banda) => (
            <Banda key={banda.num} item={banda} />
          ))}
        </div>
      </section>

      {/* 5. Manifiesto (Fondo #F5F5F7, 140 px arriba y abajo) */}
      <section className="w-full bg-[#F5F5F7] py-[140px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <Reveal>
            <h2 className="text-[56px] sm:text-[96px] md:text-[140px] lg:text-[176px] font-bold leading-[0.9] tracking-[-0.05em] text-[#0B0B0D] mb-8">
              Tecnología
              <br />
              sin humo<span className="text-[#FF2FA8]">.</span>
            </h2>
          </Reveal>

          <Reveal delay={0.15}>
            <p className="text-[20px] md:text-[24px] leading-[1.4] text-[#424245] max-w-[680px] mb-16 md:mb-20">
              Te decimos qué está listo y qué no. Sin promesas infladas y sin
              proyectos interminables.
            </p>
          </Reveal>

          {/* Tres columnas con línea superior de 2 px tinta */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
            <Reveal delay={0.2}>
              <div className="pt-6 border-t-2 border-[#0B0B0D]">
                <h3 className="text-[26px] md:text-[30px] font-bold tracking-tight text-[#0B0B0D] mb-3">
                  Claridad
                </h3>
                <p className="text-[17px] text-[#6E6E73] leading-relaxed">
                  Alcances, tiempos y costos sin tecnicismos.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.28}>
              <div className="pt-6 border-t-2 border-[#0B0B0D]">
                <h3 className="text-[26px] md:text-[30px] font-bold tracking-tight text-[#0B0B0D] mb-3">
                  Integridad
                </h3>
                <p className="text-[17px] text-[#6E6E73] leading-relaxed">
                  No prometemos lo que todavía no está listo.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.36}>
              <div className="pt-6 border-t-2 border-[#0B0B0D]">
                <h3 className="text-[26px] md:text-[30px] font-bold tracking-tight text-[#0B0B0D] mb-3">
                  Responsabilidad
                </h3>
                <p className="text-[17px] text-[#6E6E73] leading-relaxed">
                  Datos protegidos y pruebas reales.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 6. El camino de la luz (Fondo blanco, 140 px arriba y abajo) */}
      <section
        id="camino-de-la-luz"
        className="w-full bg-white py-[140px]"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <Reveal>
            <h2 className="text-[40px] md:text-[80px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D] mb-16 md:mb-20">
              El camino
              <br />
              de la luz.
            </h2>
          </Reveal>

          {/* Cuatro columnas con línea superior de 4 px, una de cada color */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
            {caminoPasos.map((paso, index) => (
              <Reveal key={paso.num} delay={index * 0.1}>
                <div
                  style={{ borderTopColor: paso.color }}
                  className="pt-6 border-t-4 flex flex-col justify-between h-full"
                >
                  <div>
                    {/* Numeral de 120 px solo con contorno del mismo color rellenándose al entrar */}
                    <div className="mb-4">
                      <motion.span
                        initial={{ color: 'transparent' }}
                        whileInView={{ color: paso.color }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.4,
                          delay: index * 0.1,
                          ease: 'easeInOut',
                        }}
                        style={{
                          WebkitTextStroke: `3px ${paso.color}`,
                          paintOrder: 'stroke fill',
                        }}
                        className="text-[80px] md:text-[120px] font-bold leading-none select-none tracking-tighter"
                      >
                        {paso.num}
                      </motion.span>
                    </div>

                    <h3 className="text-[24px] md:text-[26px] font-bold tracking-tight text-[#0B0B0D] mb-3">
                      {paso.titulo}
                    </h3>
                  </div>

                  <p className="text-[17px] text-[#6E6E73] leading-relaxed mt-2">
                    {paso.texto}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Proyectos (Fondo #F5F5F7, 140 px arriba y abajo) */}
      <section className="w-full bg-[#F5F5F7] py-[140px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <Reveal>
            <h2 className="text-[40px] md:text-[80px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D] mb-14 md:mb-16">
              En lo que
              <br />
              trabajamos.
            </h2>
          </Reveal>

          {/* Tres tarjetas del mismo tamaño con 50 px de radio y barra de 6 px */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            <Reveal delay={0.08} className="h-full">
              <TarjetaProyecto
                colorBarra="#4F7BFF"
                estado="En desarrollo"
                titulo="PRISMA POS"
                descripcion="Un punto de venta para cada negocio."
                onClick={() => onNavigate('proyectos')}
              />
            </Reveal>

            <Reveal delay={0.16} className="h-full">
              <TarjetaProyecto
                colorBarra="#9B3CF5"
                estado="En construcción"
                titulo="PRISMA OS"
                descripcion="Nuestra plataforma para gestionar clientes y proyectos."
                onClick={() => onNavigate('proyectos')}
              />
            </Reveal>

            <Reveal delay={0.24} className="h-full">
              <TarjetaProyecto
                colorBarra="#FF2FA8"
                estado="Concepto"
                titulo="Prisma AI Chat"
                descripcion="Asistente que atiende pedidos por WhatsApp."
                onClick={() => onNavigate('proyectos')}
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 8. Sistema Integral PRISMA - SIP (Minimalista y limpio sobre blanco, con Plus en morado sólido) */}
      <section className="w-full bg-white py-[110px] md:py-[130px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="text-center max-w-[700px] mx-auto mb-14 md:mb-16">
            <Reveal>
              <span className="block text-[13px] uppercase font-semibold tracking-[0.16em] text-[#6E6E73] mb-4">
                Programa de membresías · SIP
              </span>
              <h2 className="text-[40px] md:text-[76px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D] mb-5">
                Sistema Integral{' '}
                <span className="brand-gradient-text">PRISMA.</span>
              </h2>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="text-[17px] md:text-[19px] leading-[1.5] text-[#424245]">
                Conecta personas, emprendedores y empresas con asesorías
                tecnológicas, descuentos en servicios y acceso anticipado.
              </p>
            </Reveal>
          </div>

          {/* Tres niveles: Essential y Premium en blanco limpio, Plus resaltado en morado sólido */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 items-stretch max-w-[1220px] mx-auto">
            {[
              {
                num: '01',
                nombre: 'Essential',
                sipTier: 'Essential' as const,
                enfoque: 'Orientación base',
                subEnfoque: '/ inicio',
                texto:
                  'Tu puerta de entrada al ecosistema, herramientas base y formación.',
                accentColor: '#4F7BFF',
                beneficios: [
                  'Kit de herramientas digitales base',
                  'Capacitaciones prácticas',
                  'Descuentos iniciales en servicios',
                  'Novedades del ecosistema',
                ],
                featured: false,
                isPremium: false,
              },
              {
                num: '02',
                nombre: 'Plus',
                sipTier: 'Plus' as const,
                enfoque: 'Asesorías 1 a 1',
                subEnfoque: '/ periódicas',
                texto:
                  'Asesorías 1 a 1, tarifas preferenciales y acceso anticipado.',
                accentColor: '#9B3CF5',
                beneficios: [
                  'Todo lo incluido en Essential',
                  'Asesorías tecnológicas 1 a 1',
                  'Descuentos preferenciales en proyectos',
                  'Acceso anticipado a nuevos productos',
                ],
                featured: true,
                isPremium: false,
              },
              {
                num: '03',
                nombre: 'Premium',
                sipTier: 'Premium' as const,
                enfoque: 'Dirección continua',
                subEnfoque: '/ integral',
                texto:
                  'Acompañamiento técnico continuo y máxima cobertura en soluciones.',
                accentColor: '#FF2FA8',
                beneficios: [
                  'Todo lo incluido en Plus',
                  'Dirección técnica continua',
                  'Mayor cobertura en soluciones',
                  'Prioridad en pilotos y lanzamientos',
                ],
                featured: false,
                isPremium: true,
              },
            ].map((tier, idx) => (
              <Reveal key={tier.num} delay={idx * 0.08} className="h-full">
                <motion.article
                  whileHover={shouldReduceMotion ? undefined : { y: -6 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className={`relative rounded-[44px] md:rounded-[50px] p-8 md:p-10 flex flex-col justify-between h-full transition-colors ${
                    tier.featured
                      ? 'bg-[#9B3CF5] text-white'
                      : 'bg-[#F5F5F7] border border-[#E8E8ED] text-[#0B0B0D]'
                  }`}
                >
                  {tier.featured && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full text-[12px] font-semibold bg-[#FF2FA8] text-[#0B0B0D] whitespace-nowrap">
                      Mejor opción
                    </span>
                  )}

                  <div>
                    <h3
                      className={`text-[26px] md:text-[28px] font-bold tracking-[-0.02em] leading-tight text-center mb-5 ${
                        tier.featured ? 'text-white' : 'text-[#0B0B0D]'
                      }`}
                    >
                      {tier.nombre}
                    </h3>

                    <div className="mb-3 flex flex-wrap items-baseline justify-center gap-2 text-center">
                      <span
                        className={`text-[28px] md:text-[32px] font-bold tracking-[-0.03em] leading-tight ${
                          tier.featured ? 'text-white' : 'text-[#0B0B0D]'
                        }`}
                      >
                        {tier.enfoque}
                      </span>
                      <span
                        className={`text-[14px] font-medium ${
                          tier.featured ? 'text-white/80' : 'text-[#6E6E73]'
                        }`}
                      >
                        {tier.subEnfoque}
                      </span>
                    </div>

                    <p
                      className={`text-[15px] leading-relaxed text-center ${
                        tier.featured ? 'text-white/85' : 'text-[#424245]'
                      }`}
                    >
                      {tier.texto}
                    </p>

                    <div
                      className={`my-7 border-t ${
                        tier.featured ? 'border-white/20' : 'border-[#E8E8ED]'
                      }`}
                    />

                    <ul className="flex flex-col gap-3.5 mb-9">
                      {tier.beneficios.map((beneficio, bIdx) => (
                        <li
                          key={bIdx}
                          className={`flex items-center gap-3 text-[15px] font-medium ${
                            tier.featured ? 'text-white' : 'text-[#0B0B0D]'
                          }`}
                        >
                          <span
                            style={
                              tier.featured
                                ? undefined
                                : {
                                    backgroundColor: tier.isPremium
                                      ? 'rgba(255, 47, 168, 0.14)'
                                      : 'rgba(79, 123, 255, 0.14)',
                                  }
                            }
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                              tier.featured
                                ? 'bg-white text-[#9B3CF5]'
                                : 'text-[#0B0B0D]'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          </span>
                          <span>{beneficio}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col items-center gap-3 pt-2">
                    <motion.button
                      type="button"
                      onClick={() =>
                        onNavigate('contacto', {
                          interest: 'Software a medida',
                          sipTier: tier.sipTier,
                        })
                      }
                      whileHover={
                        shouldReduceMotion
                          ? undefined
                          : { scale: 1.03, filter: 'brightness(1.05)' }
                      }
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                      className={`w-full h-[52px] px-6 rounded-full font-bold text-[15px] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap transition-all ${
                        tier.featured
                          ? 'bg-white text-[#0B0B0D]'
                          : 'bg-[#0B0B0D] text-white'
                      }`}
                    >
                      <span>Empezar con {tier.nombre}</span>
                      <span aria-hidden="true">→</span>
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => onNavigate('sip')}
                      className={`py-1 text-[13px] font-medium cursor-pointer transition-colors ${
                        tier.featured
                          ? 'text-white/85 hover:text-white'
                          : 'text-[#6E6E73] hover:text-[#0B0B0D]'
                      }`}
                    >
                      Ver detalles del nivel
                    </button>
                  </div>
                </motion.article>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <motion.button
              type="button"
              onClick={() => onNavigate('sip')}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { scale: 1.03, filter: 'brightness(1.03)' }
              }
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              className="h-[46px] px-7 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] border border-[#E8E8ED] text-[14px] font-semibold text-[#0B0B0D] cursor-pointer transition-colors"
            >
              Explorar el SIP y comparativa →
            </motion.button>
          </div>
        </div>
      </section>

      {/* 9. Testimonios de Clientes (Fondo #F5F5F7, carrusel sutil de casos de éxito) */}
      <CarruselTestimonios />

      {/* 10. Franja final con degradado */}
      <FranjaCTA
        title={
          <>
            <span>Cuéntanos</span>
            <br />
            <span>qué quieres</span>
            <br />
            <span>mejorar.</span>
          </>
        }
        buttonText="Empezar un proyecto"
        onButtonClick={() => onNavigate('contacto')}
      />

      {/* Pie de página real sobre #F5F5F7 */}
      <Footer onNavigate={onNavigate} />
    </div>
  );
}

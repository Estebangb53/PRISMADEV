import { useState, useEffect, FocusEvent, FormEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Desplegable } from '../components/Desplegable.tsx';
import { Footer } from '../components/Footer.tsx';
import { Reveal } from '../components/Reveal.tsx';
import type { NavigateOptions } from '../App.tsx';

export type SipTierOption = 'Sin membresía' | 'Essential' | 'Plus' | 'Premium';

interface FormData {
  nombre: string;
  negocio: string;
  correo: string;
  telefono: string;
  tipoSolucion: string;
  sipTier: SipTierOption;
  mensaje: string;
}

interface ContactoProps {
  onNavigate?: (page: string, options?: string | NavigateOptions) => void;
  initialInterest?: string;
  initialSipTier?: SipTierOption;
}

export function Contacto({
  onNavigate,
  initialInterest,
  initialSipTier,
}: ContactoProps) {
  const shouldReduceMotion = useReducedMotion();

  const [formData, setFormData] = useState<FormData>({
    nombre: '',
    negocio: '',
    correo: '',
    telefono: '',
    tipoSolucion: initialInterest || 'Software a medida',
    sipTier: initialSipTier || 'Sin membresía',
    mensaje: '',
  });

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      tipoSolucion: initialInterest || prev.tipoSolucion,
      sipTier: initialSipTier || prev.sipTier,
    }));
  }, [initialInterest, initialSipTier]);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [nombreError, setNombreError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const opcionesSolucion = [
    'Software a medida',
    'Automatización',
    'Experiencia y diseño',
    'Integración y métricas',
    'Solo membresía SIP',
  ];

  const opcionesSip: {
    id: SipTierOption;
    label: string;
    sublabel: string;
    color: string;
    resumen: string;
  }[] = [
    {
      id: 'Sin membresía',
      label: 'Sin membresía',
      sublabel: 'Proyecto puntual',
      color: '#0B0B0D',
      resumen: '',
    },
    {
      id: 'Essential',
      label: 'Essential',
      sublabel: 'Personas y emprendedores',
      color: '#4F7BFF',
      resumen:
        'Incluye vinculación Essential: herramientas digitales base, capacitaciones y descuentos iniciales en servicios.',
    },
    {
      id: 'Plus',
      label: 'Plus',
      sublabel: 'Negocios en crecimiento',
      color: '#9B3CF5',
      resumen:
        'Incluye vinculación Plus: asesorías tecnológicas periódicas, descuentos preferenciales y acceso anticipado a productos.',
    },
    {
      id: 'Premium',
      label: 'Premium',
      sublabel: 'Empresas',
      color: '#FF2FA8',
      resumen:
        'Incluye vinculación Premium: acompañamiento estratégico continuo, mayor cobertura de descuentos y prioridad en pilotos.',
    },
  ];

  const activeSipInfo = opcionesSip.find((o) => o.id === formData.sipTier);

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleEmailBlur = (e: FocusEvent<HTMLInputElement>) => {
    const val = e.target.value.trim();
    if (!val) {
      setEmailError('El correo es obligatorio.');
    } else if (!validateEmail(val)) {
      setEmailError('Ingresa un correo electrónico válido.');
    } else {
      setEmailError(null);
    }
  };

  const handleNombreBlur = (e: FocusEvent<HTMLInputElement>) => {
    if (!e.target.value.trim()) {
      setNombreError('El nombre es obligatorio.');
    } else {
      setNombreError(null);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    let hasError = false;
    if (!formData.nombre.trim()) {
      setNombreError('El nombre es obligatorio.');
      hasError = true;
    }
    if (!formData.correo.trim()) {
      setEmailError('El correo es obligatorio.');
      hasError = true;
    } else if (!validateEmail(formData.correo.trim())) {
      setEmailError('Ingresa un correo electrónico válido.');
      hasError = true;
    }

    if (hasError) return;

    setIsSubmitting(true);

    // TODO: Conectar un servicio de correo o webhook (Resend, SendGrid, etc.)
    // payload: { ...formData }
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 600);
  };

  const dudas = [
    {
      num: '01',
      pregunta: '¿Cuánto cuesta?',
      respuesta: 'Depende del alcance. Primero entendemos, luego proponemos.',
      initialOpen: true,
    },
    {
      num: '02',
      pregunta: '¿Cuánto tarda?',
      respuesta: 'Lo definimos por escrito en la propuesta.',
      initialOpen: false,
    },
    {
      num: '03',
      pregunta: '¿Qué ventaja tiene empezar un proyecto con el SIP?',
      respuesta:
        'Accedes a descuentos en servicios, asesorías tecnológicas continuas, herramientas digitales y pruebas anticipadas de nuevas soluciones.',
      initialOpen: false,
    },
    {
      num: '04',
      pregunta: '¿Y después de entregar?',
      respuesta: 'Soporte y mejora continua.',
      initialOpen: false,
    },
  ];

  const pasos = [
    {
      num: '01',
      titulo: 'Te respondemos',
      desc: 'Revisamos tu requerimiento y te contactamos directamente.',
    },
    {
      num: '02',
      titulo: 'Hablamos de tu proceso',
      desc: 'Evaluamos la viabilidad técnica, datos, flujos y el nivel SIP ideal.',
    },
    {
      num: '03',
      titulo: 'Te proponemos un camino',
      desc: 'Definimos etapas claras, alcance exacto y entregables reales.',
    },
  ];

  return (
    <div className="w-full bg-white text-[#0B0B0D]">
      {/* 2. Zona principal: Fondo degradado de marca a todo el ancho, 72 px arriba y 96 abajo */}
      <section className="w-full brand-gradient text-[#0B0B0D] pt-[72px] pb-[96px] overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          {/* Header del bloque */}
          <div className="mb-12 md:mb-16">
            <span className="inline-block text-[13px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0D] mb-4">
              Empezar un proyecto
            </span>
            <h1 className="text-[44px] sm:text-[64px] lg:text-[88px] font-bold leading-[0.98] tracking-[-0.045em] text-[#0B0B0D] max-w-4xl text-balance">
              Conversemos sobre tu próxima solución digital.
            </h1>
            <p className="mt-5 text-[18px] md:text-[22px] text-[#0B0B0D]/85 max-w-2xl leading-relaxed">
              Te decimos qué es viable, cómo estructurarlo y si te conviene
              vincularlo al Sistema Integral PRISMA (SIP).
            </p>
          </div>

          {/* Cuadrícula formal de contacto */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Columna Izquierda (5 columnas): Canales directos, proceso y enlace al SIP */}
            <div className="lg:col-span-5 flex flex-col gap-8">
              {/* Tarjeta de canales directos */}
              <div className="bg-white/40 backdrop-blur-md rounded-[36px] p-8 md:p-10 border border-[#0B0B0D]/10">
                <span className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0D] block mb-3">
                  Canales directos
                </span>
                <h2 className="text-[26px] md:text-[32px] font-bold tracking-[-0.03em] leading-[1.1] text-[#0B0B0D]">
                  Hablemos sin intermediarios.
                </h2>
                <p className="text-[15px] text-[#0B0B0D]/80 mt-2.5 mb-6 leading-relaxed">
                  Inicia una conversación directa si prefieres resolver dudas antes
                  de diligenciar el formulario.
                </p>

                <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 mb-6">
                  <a
                    href="https://wa.me/573202875610"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-[48px] px-6 rounded-full bg-[#0B0B0D] text-white text-[15px] font-semibold flex items-center justify-center gap-2 whitespace-nowrap hover:brightness-110 transition-all"
                  >
                    <span>Escribir por WhatsApp</span>
                    <span aria-hidden="true">→</span>
                  </a>
                  <a
                    href="mailto:contacto@prisma.co"
                    className="h-[48px] px-6 rounded-full bg-white/65 hover:bg-white border border-[#0B0B0D]/20 text-[#0B0B0D] text-[15px] font-semibold flex items-center justify-center whitespace-nowrap transition-colors"
                  >
                    Enviar correo
                  </a>
                </div>

                <div className="pt-4 border-t border-[#0B0B0D]/10 flex items-center justify-between text-[13px] text-[#0B0B0D]/80 font-medium">
                  <span>Sede operativa</span>
                  <span className="font-semibold text-[#0B0B0D]">Colombia</span>
                </div>
              </div>

              {/* Pasos de atención estructurados */}
              <div className="flex flex-col gap-5">
                <span className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0D]">
                  Cómo avanzamos
                </span>
                <div className="flex flex-col gap-4">
                  {pasos.map((paso, idx) => (
                    <Reveal key={paso.num} delay={idx * 0.08}>
                      <div className="flex items-start gap-4 p-5 rounded-[24px] bg-white/25 backdrop-blur-sm border border-[#0B0B0D]/10">
                        <div className="w-10 h-10 rounded-full bg-[#0B0B0D] text-white flex items-center justify-center font-bold text-sm shrink-0 tabular-nums">
                          {paso.num}
                        </div>
                        <div className="flex flex-col">
                          <h3 className="text-[18px] font-bold text-[#0B0B0D] tracking-tight leading-snug">
                            {paso.titulo}
                          </h3>
                          <p className="text-[14px] text-[#0B0B0D]/80 mt-1 leading-relaxed">
                            {paso.desc}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>

              {/* Tarjeta puente hacia SIP */}
              <div className="bg-white/35 backdrop-blur-md rounded-[32px] p-6 md:p-8 border border-[#0B0B0D]/10 flex flex-col gap-3">
                <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0D]">
                  Membresía · SIP
                </span>
                <p className="text-[15px] text-[#0B0B0D]/85 leading-relaxed">
                  Conecta tu proyecto con descuentos en servicios, asesorías
                  tecnológicas y acceso anticipado a herramientas PRISMA.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate?.('sip')}
                  className="text-left text-[14px] font-bold text-[#0B0B0D] underline underline-offset-4 cursor-pointer w-fit mt-1"
                >
                  Conocer niveles Essential, Plus y Premium →
                </button>
              </div>
            </div>

            {/* Columna Derecha (7 columnas): Formulario formal y minimalista */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                {!isSubmitted ? (
                  <motion.div
                    key="form-container"
                    initial={{ opacity: 1 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -20 }
                    }
                    transition={{ duration: 0.35 }}
                    className="bg-white rounded-[50px] p-8 sm:p-12 md:p-14 border border-[#E8E8ED] shadow-sm text-[#0B0B0D]"
                  >
                    <div className="mb-8 pb-6 border-b border-[#E8E8ED]">
                      <h2 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-[#0B0B0D]">
                        Formulario de requerimiento
                      </h2>
                      <p className="text-[15px] text-[#6E6E73] mt-1.5">
                        Diligencia los datos esenciales para recibir una propuesta
                        clara y conectada con el ecosistema PRISMA.
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} noValidate className="space-y-6">
                      {/* Fila 1: Nombre y Empresa */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="flex flex-col gap-2">
                          <label
                            htmlFor="nombre"
                            className="text-[13px] font-semibold text-[#0B0B0D] tracking-tight"
                          >
                            Nombre y apellido <span className="text-[#FF2FA8]">*</span>
                          </label>
                          <input
                            id="nombre"
                            type="text"
                            name="nombre"
                            placeholder="Tu nombre completo"
                            required
                            value={formData.nombre}
                            onChange={(e) => {
                              setFormData({ ...formData, nombre: e.target.value });
                              if (nombreError) setNombreError(null);
                            }}
                            onBlur={handleNombreBlur}
                            className={`w-full h-[52px] px-4 rounded-2xl bg-[#F5F5F7] text-[16px] text-[#0B0B0D] placeholder:text-[#6E6E73]/60 border transition-all duration-200 focus:bg-white focus:outline-none ${
                              nombreError
                                ? 'border-[#FF2FA8] focus:border-[#FF2FA8]'
                                : 'border-[#E8E8ED] focus:border-[#0B0B0D]'
                            }`}
                          />
                          {nombreError && (
                            <span className="text-[13px] font-medium text-[#0B0B0D] border-b-2 border-[#FF2FA8] pb-0.5 w-fit">
                              {nombreError}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          <label
                            htmlFor="negocio"
                            className="text-[13px] font-semibold text-[#0B0B0D] tracking-tight"
                          >
                            Empresa o proyecto
                          </label>
                          <input
                            id="negocio"
                            type="text"
                            name="negocio"
                            placeholder="Nombre de tu negocio u organización"
                            value={formData.negocio}
                            onChange={(e) =>
                              setFormData({ ...formData, negocio: e.target.value })
                            }
                            className="w-full h-[52px] px-4 rounded-2xl bg-[#F5F5F7] text-[16px] text-[#0B0B0D] placeholder:text-[#6E6E73]/60 border border-[#E8E8ED] transition-all duration-200 focus:bg-white focus:border-[#0B0B0D] focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Fila 2: Correo y Teléfono */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="flex flex-col gap-2">
                          <label
                            htmlFor="correo"
                            className="text-[13px] font-semibold text-[#0B0B0D] tracking-tight"
                          >
                            Correo electrónico <span className="text-[#FF2FA8]">*</span>
                          </label>
                          <input
                            id="correo"
                            type="email"
                            name="correo"
                            placeholder="nombre@empresa.com"
                            required
                            value={formData.correo}
                            onChange={(e) => {
                              setFormData({ ...formData, correo: e.target.value });
                              if (emailError) setEmailError(null);
                            }}
                            onBlur={handleEmailBlur}
                            className={`w-full h-[52px] px-4 rounded-2xl bg-[#F5F5F7] text-[16px] text-[#0B0B0D] placeholder:text-[#6E6E73]/60 border transition-all duration-200 focus:bg-white focus:outline-none ${
                              emailError
                                ? 'border-[#FF2FA8] focus:border-[#FF2FA8]'
                                : 'border-[#E8E8ED] focus:border-[#0B0B0D]'
                            }`}
                          />
                          {emailError && (
                            <span className="text-[13px] font-medium text-[#0B0B0D] border-b-2 border-[#FF2FA8] pb-0.5 w-fit">
                              {emailError}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          <label
                            htmlFor="telefono"
                            className="text-[13px] font-semibold text-[#0B0B0D] tracking-tight"
                          >
                            Teléfono o WhatsApp
                          </label>
                          <input
                            id="telefono"
                            type="tel"
                            name="telefono"
                            placeholder="+57 300 000 0000"
                            value={formData.telefono}
                            onChange={(e) =>
                              setFormData({ ...formData, telefono: e.target.value })
                            }
                            className="w-full h-[52px] px-4 rounded-2xl bg-[#F5F5F7] text-[16px] text-[#0B0B0D] placeholder:text-[#6E6E73]/60 border border-[#E8E8ED] transition-all duration-200 focus:bg-white focus:border-[#0B0B0D] focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Fila 3: Selección de Solución / Área de interés */}
                      <div className="flex flex-col gap-3">
                        <label className="text-[13px] font-semibold text-[#0B0B0D] tracking-tight">
                          ¿Qué necesitas construir o mejorar?
                        </label>
                        <div className="flex flex-wrap gap-2.5">
                          {opcionesSolucion.map((opcion) => {
                            const isSelected = formData.tipoSolucion === opcion;
                            return (
                              <button
                                key={opcion}
                                type="button"
                                onClick={() =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    tipoSolucion: opcion,
                                    sipTier:
                                      opcion === 'Solo membresía SIP' &&
                                      prev.sipTier === 'Sin membresía'
                                        ? 'Plus'
                                        : prev.sipTier,
                                  }))
                                }
                                className={`px-4 py-2 rounded-full text-[14px] font-medium tracking-tight transition-all duration-200 cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#0B0B0D] text-white'
                                    : 'bg-[#F5F5F7] text-[#424245] hover:bg-[#E8E8ED]'
                                }`}
                              >
                                {opcion}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Fila 4: Vinculación al Sistema Integral PRISMA (SIP) */}
                      <div className="flex flex-col gap-3 pt-2 border-t border-[#E8E8ED]">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[13px] font-semibold text-[#0B0B0D] tracking-tight">
                            Vinculación al SIP (Sistema Integral PRISMA)
                          </label>
                          <button
                            type="button"
                            onClick={() => onNavigate?.('sip')}
                            className="text-[12px] font-semibold text-[#6E6E73] hover:text-[#0B0B0D] underline underline-offset-4 cursor-pointer"
                          >
                            Ver niveles SIP
                          </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {opcionesSip.map((opcion) => {
                            const isSelected = formData.sipTier === opcion.id;
                            return (
                              <button
                                key={opcion.id}
                                type="button"
                                onClick={() =>
                                  setFormData({ ...formData, sipTier: opcion.id })
                                }
                                style={
                                  isSelected && opcion.id !== 'Sin membresía'
                                    ? {
                                        borderColor: opcion.color,
                                        backgroundColor:
                                          opcion.id === 'Plus'
                                            ? '#9B3CF5'
                                            : opcion.color,
                                        color:
                                          opcion.id === 'Plus'
                                            ? '#FFFFFF'
                                            : '#0B0B0D',
                                      }
                                    : undefined
                                }
                                className={`px-3.5 py-3 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                                  isSelected
                                    ? opcion.id === 'Sin membresía'
                                      ? 'bg-[#0B0B0D] border-[#0B0B0D] text-white'
                                      : 'font-semibold'
                                    : 'bg-[#F5F5F7] border-[#E8E8ED] text-[#424245] hover:border-[#0B0B0D]'
                                }`}
                              >
                                <span className="text-[14px] font-bold leading-tight">
                                  {opcion.label}
                                </span>
                                <span
                                  className={`text-[11px] mt-1 leading-tight ${
                                    isSelected ? 'opacity-90' : 'text-[#6E6E73]'
                                  }`}
                                >
                                  {opcion.sublabel}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {activeSipInfo && activeSipInfo.resumen && (
                          <p className="text-[13px] text-[#424245] bg-[#F5F5F7] rounded-2xl px-4 py-3 border border-[#E8E8ED] leading-relaxed">
                            {activeSipInfo.resumen}
                          </p>
                        )}
                      </div>

                      {/* Fila 5: Mensaje / Proceso a mejorar */}
                      <div className="flex flex-col gap-2">
                        <label
                          htmlFor="mensaje"
                          className="text-[13px] font-semibold text-[#0B0B0D] tracking-tight"
                        >
                          ¿Qué proceso o sistema necesitas transformar?
                        </label>
                        <textarea
                          id="mensaje"
                          name="mensaje"
                          rows={4}
                          placeholder="Describe brevemente el problema actual, las tareas repetitivas o la herramienta digital que buscas construir..."
                          value={formData.mensaje}
                          onChange={(e) =>
                            setFormData({ ...formData, mensaje: e.target.value })
                          }
                          className="w-full p-4 rounded-2xl bg-[#F5F5F7] text-[16px] text-[#0B0B0D] placeholder:text-[#6E6E73]/60 border border-[#E8E8ED] transition-all duration-200 focus:bg-white focus:border-[#0B0B0D] focus:outline-none resize-none leading-relaxed"
                        />
                      </div>

                      {/* Botón de envío */}
                      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <motion.button
                          type="submit"
                          disabled={isSubmitting}
                          whileHover={
                            shouldReduceMotion
                              ? undefined
                              : { scale: 1.02, filter: 'brightness(1.15)' }
                          }
                          whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                          className="h-[56px] px-9 rounded-full bg-[#0B0B0D] text-white font-semibold text-[17px] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shadow-none disabled:opacity-70 transition-all"
                        >
                          {isSubmitting ? (
                            <span>Procesando...</span>
                          ) : (
                            <>
                              <span>Enviar requerimiento</span>
                              <span aria-hidden="true">→</span>
                            </>
                          )}
                        </motion.button>

                        <p className="text-xs text-[#6E6E73]">
                          Información tratada con estricta confidencialidad.
                        </p>
                      </div>
                    </form>
                  </motion.div>
                ) : (
                  <motion.div
                    key="success-card"
                    initial={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 0, scale: 0.98 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    className="bg-white rounded-[50px] p-10 sm:p-14 md:p-16 border border-[#E8E8ED] shadow-sm text-[#0B0B0D] flex flex-col items-start gap-6"
                  >
                    <div className="w-16 h-16 rounded-full bg-[#FF2FA8]/15 text-[#0B0B0D] flex items-center justify-center font-bold text-2xl font-mono">
                      ✓
                    </div>
                    <div>
                      <h2 className="text-[36px] sm:text-[44px] font-bold tracking-tight text-[#0B0B0D] leading-tight">
                        Requerimiento recibido.
                      </h2>
                      <p className="mt-3 text-[18px] text-[#424245] leading-relaxed max-w-xl">
                        Gracias por ponerte en contacto con PRISMA. Evaluaremos el
                        alcance y los detalles del proceso para responderte con una
                        propuesta clara y viable.
                      </p>
                    </div>

                    {/* Resumen de selección */}
                    <div className="w-full bg-[#F5F5F7] rounded-[24px] p-5 border border-[#E8E8ED] flex flex-wrap gap-3 items-center">
                      <span className="text-xs uppercase font-semibold tracking-wider text-[#6E6E73]">
                        Resumen:
                      </span>
                      <span className="px-3.5 py-1 rounded-full bg-white border border-[#E8E8ED] text-sm font-semibold text-[#0B0B0D]">
                        {formData.tipoSolucion}
                      </span>
                      {formData.sipTier !== 'Sin membresía' && (
                        <span className="px-3.5 py-1 rounded-full bg-[#0B0B0D] text-white text-sm font-semibold">
                          SIP · {formData.sipTier}
                        </span>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#E8E8ED] w-full flex flex-wrap gap-4 items-center justify-between">
                      <span className="text-sm font-medium text-[#6E6E73]">
                        PRISMA · Soluciones Digitales
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSubmitted(false);
                          setFormData({
                            nombre: '',
                            negocio: '',
                            correo: '',
                            telefono: '',
                            tipoSolucion: 'Software a medida',
                            sipTier: 'Sin membresía',
                            mensaje: '',
                          });
                        }}
                        className="px-6 py-2.5 rounded-full bg-[#F5F5F7] text-[#0B0B0D] font-semibold text-sm hover:bg-[#E8E8ED] transition-colors cursor-pointer"
                      >
                        Enviar otro requerimiento
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Dudas rápidas (Fondo blanco, 120 px arriba y abajo) */}
      <section className="w-full bg-white py-[120px]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <Reveal>
            <h2 className="text-[40px] md:text-[80px] font-bold leading-[1] tracking-[-0.04em] text-[#0B0B0D] mb-12 md:mb-16">
              Dudas rápidas<span className="text-[#FF2FA8]">.</span>
            </h2>
          </Reveal>

          <div className="flex flex-col">
            {dudas.map((duda) => (
              <Desplegable
                key={duda.num}
                numero={duda.num}
                titulo={duda.pregunta}
                contenido={duda.respuesta}
                initialOpen={duda.initialOpen}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Pie de página real sobre #F5F5F7 */}
      <Footer onNavigate={onNavigate} />
    </div>
  );
}

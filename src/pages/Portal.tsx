import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Crown,
  Download,
  FileCheck2,
  FolderKanban,
  Lock,
  LogOut,
  Plus,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../lib/auth-context.tsx';
import { downloadVirtualContractPdf } from '../lib/contract-pdf.ts';
import { SignaturePad } from '../components/SignaturePad.tsx';
import { AdminConsole } from '../components/AdminConsole.tsx';
import {
  formatProjectStageLabel,
  SIP_TIERS,
  type ProjectStage,
  type RedemptionStatus,
  type SipTier,
} from '../lib/sip-catalog.ts';

interface ContractRecord {
  id: number;
  memberId: number;
  folio: string;
  sipTier: SipTier;
  termsSnapshot: string;
  status: string;
  signatureData: string | null;
  signedByName: string | null;
  signedAt: string | null;
  createdAt: string;
}

interface BenefitRecord {
  id: number;
  code: string;
  title: string;
  description: string;
  category: string;
  minTier: SipTier;
  highlightLabel: string;
  eligible: boolean;
  redemption: {
    id: number;
    status: RedemptionStatus;
    requestNote: string;
    requestedAt: string;
  } | null;
}

interface ProjectRecord {
  id: number;
  title: string;
  category: string;
  stage: ProjectStage;
  progress: number;
  sipBenefitApplied: string;
  summary: string;
  updatedAt: string;
  milestones: {
    id: number;
    title: string;
    completed: boolean;
  }[];
}

interface DashboardPayload {
  member: {
    id: number;
    email: string;
    fullName: string;
    companyName: string;
    documentId: string;
    phone: string;
    role: 'admin' | 'preasociado' | 'asociado';
    sipTier: SipTier;
  };
  contracts: ContractRecord[];
  benefits: BenefitRecord[];
  projects: ProjectRecord[];
}

interface PortalProps {
  onNavigate: (page: string) => void;
}

export function Portal({ onNavigate }: PortalProps) {
  const {
    firebaseUser,
    member,
    loading,
    unregisteredEmail,
    authError,
    signInWithGoogle,
    logout,
    refreshProfile,
    authFetch,
  } = useAuth();

  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [dashLoading, setDashLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'portal' | 'admin'>('portal');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Contract Signature State
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [signedByName, setSignedByName] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [signing, setSigning] = useState(false);

  // Benefit Request State
  const [redeemingId, setRedeemingId] = useState<number | null>(null);

  // Request New Project State
  const [showRequestProject, setShowRequestProject] = useState(false);
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjCategory, setNewProjCategory] = useState(
    'Páginas Web y Sistemas'
  );
  const [newProjBenefit, setNewProjBenefit] = useState(
    'Tarifa preferencial de asociado SIP'
  );
  const [newProjSummary, setNewProjSummary] = useState('');
  const [requestingProject, setRequestingProject] = useState(false);

  // Plan Upgrade State
  const [upgradingTier, setUpgradingTier] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!member) return;
    setDashLoading(true);
    try {
      const res = await authFetch('/api/portal/dashboard');
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'Error al cargar el portal.');
      }
      setDashboard(payload as DashboardPayload);
      setSignedByName((prev) => prev || payload.member.fullName);
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'No fue posible cargar tu panel SIP.',
      });
    } finally {
      setDashLoading(false);
    }
  }, [authFetch, member]);

  useEffect(() => {
    if (member) {
      setViewMode(member.role === 'admin' ? 'admin' : 'portal');
      void loadDashboard();
    } else {
      setDashboard(null);
    }
  }, [member, loadDashboard]);

  const handleSignContract = async (contract: ContractRecord) => {
    setFeedback(null);
    if (!acceptedTerms) {
      setFeedback({
        type: 'error',
        message: 'Debes aceptar los términos del contrato virtual.',
      });
      return;
    }
    if (!signatureData) {
      setFeedback({
        type: 'error',
        message: 'Dibuja tu firma manuscrita antes de continuar.',
      });
      return;
    }

    setSigning(true);
    try {
      const res = await authFetch(`/api/contracts/${contract.id}/sign`, {
        method: 'POST',
        body: JSON.stringify({
          signatureData,
          signedByName,
          acceptedTerms,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No se pudo firmar el contrato.');
      }

      setSignatureData(null);
      setAcceptedTerms(false);
      setFeedback({
        type: 'success',
        message:
          'Contrato firmado digitalmente. Tu membresía SIP ya se encuentra activa.',
      });
      await refreshProfile();
      await loadDashboard();
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Error al procesar firma.',
      });
    } finally {
      setSigning(false);
    }
  };

  const handleRedeemBenefit = async (benefitId: number) => {
    setRedeemingId(benefitId);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/benefits/${benefitId}/redeem`, {
        method: 'POST',
        body: JSON.stringify({ requestNote: '' }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No se pudo solicitar el beneficio.');
      }
      setFeedback({
        type: 'success',
        message:
          'Solicitud registrada. Nuestro equipo activará este beneficio en tu plan SIP.',
      });
      await loadDashboard();
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'No fue posible solicitar el beneficio.',
      });
    } finally {
      setRedeemingId(null);
    }
  };

  const handleRequestProject = async (event: React.FormEvent) => {
    event.preventDefault();
    setRequestingProject(true);
    setFeedback(null);
    try {
      const res = await authFetch('/api/projects/request', {
        method: 'POST',
        body: JSON.stringify({
          title: newProjTitle,
          category: newProjCategory,
          sipBenefitApplied: newProjBenefit,
          summary: newProjSummary,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No se pudo registrar el proyecto.');
      }
      setNewProjTitle('');
      setNewProjSummary('');
      setShowRequestProject(false);
      setFeedback({
        type: 'success',
        message:
          'Proyecto solicitado. Ya puedes hacer seguimiento de sus hitos en tu panel.',
      });
      await loadDashboard();
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'No pudimos registrar tu solicitud.',
      });
    } finally {
      setRequestingProject(false);
    }
  };

  const handleUpgradePlan = async (targetTier: SipTier) => {
    setUpgradingTier(true);
    setFeedback(null);
    try {
      const res = await authFetch('/api/plan-upgrade', {
        method: 'POST',
        body: JSON.stringify({ targetTier }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No se pudo generar el ascenso.');
      }
      setFeedback({
        type: 'success',
        message: `Generamos el otrosí virtual (${payload.contract.folio}) para escalar a ${SIP_TIERS[targetTier].name}. Fírmalo abajo para activarlo.`,
      });
      await loadDashboard();
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Error al solicitar ascenso.',
      });
    } finally {
      setUpgradingTier(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-24 text-center">
        <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-[#F5F5F7] text-[14px] font-semibold text-[#0B0B0D]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF2FA8] animate-pulse" />
          Validando tu membresía PRISMA...
        </div>
      </div>
    );
  }

  // 1. Unregistered Google account screen
  if (firebaseUser && unregisteredEmail) {
    return (
      <div className="max-w-[720px] mx-auto px-6 py-20 md:py-28">
        <div className="rounded-[36px] bg-[#F5F5F7] border border-[#E8E8ED] p-8 md:p-12 text-center">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white border border-[#E8E8ED] mb-6">
            <ShieldCheck className="w-6 h-6 text-[#FF2FA8]" />
          </span>
          <h1 className="text-[28px] md:text-[36px] font-bold tracking-[-0.03em] text-[#0B0B0D] mb-4">
            Cuenta aún no habilitada en SIP
          </h1>
          <p className="text-[16px] leading-relaxed text-[#424245] mb-3">
            El correo <strong className="text-[#0B0B0D]">{unregisteredEmail}</strong>{' '}
            todavía no figura en nuestra base de preasociados o asociados.
          </p>
          <p className="text-[15px] leading-relaxed text-[#6E6E73] mb-8">
            En PRISMA habilitamos cada cuenta personalmente al momento de iniciar
            tu vinculación SIP y emitir tu contrato virtual.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('contacto')}
              className="h-12 px-7 rounded-full brand-gradient text-[#0B0B0D] font-bold text-[15px] cursor-pointer whitespace-nowrap"
            >
              Solicitar vinculación SIP →
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="h-12 px-6 rounded-full bg-white border border-[#E8E8ED] text-[#0B0B0D] font-semibold text-[14px] cursor-pointer whitespace-nowrap"
            >
              Cambiar de cuenta
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated Login Screen
  if (!firebaseUser || !member) {
    return (
      <div className="max-w-[1160px] mx-auto px-6 md:px-12 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
            <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#FF2FA8] block mb-4">
              Portal de Asociados · SIP
            </span>
            <h1 className="text-[40px] md:text-[58px] font-bold tracking-[-0.04em] leading-[1.02] text-[#0B0B0D] mb-5">
              Tu plan, tu contrato y tus proyectos en un solo lugar
              <span className="text-[#FF2FA8]">.</span>
            </h1>
            <p className="text-[17px] leading-relaxed text-[#424245] mb-8">
              Ingresa con el correo registrado por el equipo de PRISMA al momento
              de tu vinculación como preasociado o asociado.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-[#E8E8ED]">
                <p className="text-[14px] font-bold text-[#0B0B0D] mb-1">
                  Contrato virtual inmediato
                </p>
                <p className="text-[13px] text-[#6E6E73]">
                  Firma digital en pantalla y descarga de PDF oficial con folio.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-[#E8E8ED]">
                <p className="text-[14px] font-bold text-[#0B0B0D] mb-1">
                  Beneficios y proyectos SIP
                </p>
                <p className="text-[13px] text-[#6E6E73]">
                  Claridad total de tu nivel Essential, Plus o Premium en vivo.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[36px] bg-white border border-[#E8E8ED] p-8 md:p-11 shadow-[0_24px_64px_-24px_rgba(11,11,13,0.12)]">
            <h2 className="text-[24px] font-bold tracking-[-0.02em] text-[#0B0B0D] mb-2">
              Iniciar sesión en Portal SIP
            </h2>
            <p className="text-[14px] text-[#6E6E73] mb-7">
              Acceso protegido con verificación de identidad Google para cuentas
              habilitadas por PRISMA.
            </p>

            {authError && (
              <div className="mb-5 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-[13px] font-medium text-[#991B1B]">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="w-full h-14 px-6 rounded-full bg-[#0B0B0D] hover:bg-[#1E1E24] text-white font-semibold text-[15px] flex items-center justify-center gap-3 cursor-pointer transition-colors"
            >
              <span className="w-6 h-6 rounded-full bg-white text-[#0B0B0D] font-bold text-[13px] flex items-center justify-center">
                G
              </span>
              <span>Continuar con Google</span>
            </button>

            <div className="mt-7 pt-6 border-t border-[#E8E8ED] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px] text-[#6E6E73]">
              <span>¿Aún no eres preasociado?</span>
              <button
                type="button"
                onClick={() => onNavigate('contacto')}
                className="font-semibold text-[#0B0B0D] hover:text-[#FF2FA8] inline-flex items-center gap-1 cursor-pointer"
              >
                Solicitar ingreso al SIP <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Admin Console View when selected
  if (member.role === 'admin' && viewMode === 'admin') {
    return (
      <div>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-6 flex items-center justify-between text-[13px] text-[#6E6E73]">
          <span>
            Sesión administrativa: <strong className="text-[#0B0B0D]">{member.email}</strong>
          </span>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 font-semibold text-[#0B0B0D] hover:text-[#FF2FA8] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Cerrar sesión
          </button>
        </div>
        <AdminConsole onSwitchToPortal={() => setViewMode('portal')} />
      </div>
    );
  }

  // 4. Authenticated Member Portal (Pre-asociado & Asociado)
  const activeTierMeta = SIP_TIERS[member.sipTier] ?? SIP_TIERS.plus;
  const pendingContract = dashboard?.contracts.find(
    (c) => c.status === 'pendiente_firma'
  );
  const latestSignedContract = dashboard?.contracts.find(
    (c) => c.status === 'firmado'
  );
  const nextUpgradeTier: SipTier | null =
    member.sipTier === 'essential'
      ? 'plus'
      : member.sipTier === 'plus'
        ? 'premium'
        : null;

  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-10 md:py-14">
      {/* Top utility bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#6E6E73] block">
            Portal SIP · {member.companyName || member.email}
          </span>
          <h1 className="text-[30px] md:text-[40px] font-bold tracking-[-0.03em] text-[#0B0B0D]">
            Hola, {member.fullName.split(' ')[0]}
            <span className="text-[#FF2FA8]">.</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {member.role === 'admin' && (
            <button
              type="button"
              onClick={() => setViewMode('admin')}
              className="h-10 px-4 rounded-full bg-[#FF2FA8] text-[#0B0B0D] text-[13px] font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              Consola Admin
            </button>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            className="h-10 px-4 rounded-full border border-[#E8E8ED] bg-white text-[13px] font-semibold text-[#0B0B0D] hover:border-[#0B0B0D]/30 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            Cerrar sesión
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`mb-7 rounded-2xl px-5 py-3.5 text-[14px] font-medium border ${
            feedback.type === 'success'
              ? 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]'
              : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {dashLoading && !dashboard ? (
        <div className="py-16 text-center text-[15px] text-[#6E6E73]">
          Cargando información de tu membresía SIP...
        </div>
      ) : (
        <div className="flex flex-col gap-12">
          {/* A. PENDING VIRTUAL CONTRACT (Pre-asociado onboarding OR Upgrade Otrosí) */}
          {pendingContract && (
            <section className="rounded-[36px] bg-[#F5F5F7] border border-[#E8E8ED] p-6 md:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E4E4EA] mb-8">
                <div>
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF7ED] text-[#9A3412] text-[12px] font-bold uppercase tracking-wider mb-2">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    {member.role === 'preasociado'
                      ? 'Paso requerido · Contrato virtual pendiente de firma'
                      : 'Actualización de nivel · Otrosí pendiente de firma'}
                  </span>
                  <h2 className="text-[26px] md:text-[32px] font-bold tracking-[-0.02em] text-[#0B0B0D]">
                    {SIP_TIERS[pendingContract.sipTier]?.name} ·{' '}
                    <span className="font-mono text-[20px] text-[#6E6E73] tabular-nums">
                      {pendingContract.folio}
                    </span>
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    downloadVirtualContractPdf({
                      folio: pendingContract.folio,
                      sipTier: pendingContract.sipTier,
                      status: pendingContract.status,
                      termsSnapshot: pendingContract.termsSnapshot,
                      signatureData: pendingContract.signatureData,
                      signedByName: pendingContract.signedByName,
                      signedAt: pendingContract.signedAt,
                      createdAt: pendingContract.createdAt,
                      memberName: member.fullName,
                      memberEmail: member.email,
                      companyName: member.companyName,
                      documentId: member.documentId,
                    })
                  }
                  className="h-11 px-5 rounded-full bg-white border border-[#D4D4DB] text-[13px] font-semibold text-[#0B0B0D] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" />
                  Descargar borrador PDF
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-start">
                {/* Contract Document Preview */}
                <div className="rounded-3xl bg-white border border-[#E8E8ED] p-6 md:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-[#F0F0F4] text-[13px] text-[#6E6E73]">
                    <span>
                      Titular:{' '}
                      <strong className="text-[#0B0B0D]">{member.fullName}</strong>
                    </span>
                    {member.documentId && (
                      <span className="font-mono tabular-nums">
                        ID/NIT: {member.documentId}
                      </span>
                    )}
                  </div>
                  <div className="whitespace-pre-line text-[14px] leading-[1.7] text-[#323236]">
                    {pendingContract.termsSnapshot}
                  </div>
                </div>

                {/* Digital Signature Pad */}
                <div className="rounded-3xl bg-white border border-[#E8E8ED] p-6 md:p-8 flex flex-col gap-5">
                  <div>
                    <h3 className="text-[19px] font-bold text-[#0B0B0D]">
                      Firma digital en pantalla
                    </h3>
                    <p className="text-[13px] text-[#6E6E73] mt-1">
                      Al firmar activas automáticamente tu cuenta como{' '}
                      <strong className="text-[#0B0B0D]">Asociado SIP</strong>.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Nombre del firmante
                    </label>
                    <input
                      type="text"
                      value={signedByName}
                      onChange={(e) => setSignedByName(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl bg-[#F5F5F7] border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>

                  <SignaturePad onChange={setSignatureData} disabled={signing} />

                  <label className="flex items-start gap-3 text-[13px] text-[#424245] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#FF2FA8]"
                    />
                    <span>
                      He leído las cláusulas del nivel{' '}
                      <strong>{SIP_TIERS[pendingContract.sipTier]?.name}</strong>{' '}
                      y acepto vincularme digitalmente bajo estos términos.
                    </span>
                  </label>

                  <button
                    type="button"
                    disabled={signing}
                    onClick={() => void handleSignContract(pendingContract)}
                    className="w-full h-13 px-6 rounded-full brand-gradient text-[#0B0B0D] font-bold text-[15px] cursor-pointer disabled:opacity-50"
                  >
                    {signing
                      ? 'Registrando firma...'
                      : 'Firmar y activar membresía'}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* B. SPOTIFY-PREMIUM-INSPIRED SIP HERO CARD */}
          {member.role !== 'preasociado' && (
            <>
              <section
                className={`relative overflow-hidden rounded-[36px] p-8 md:p-12 ${activeTierMeta.surfaceClass} shadow-[0_28px_72px_-26px_rgba(11,11,13,0.35)]`}
              >
                {member.sipTier === 'premium' && (
                  <div className="pointer-events-none absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#FF2FA8]/20 blur-3xl" />
                )}

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                  <div className="max-w-[680px]">
                    <div className="flex flex-wrap items-center gap-3 mb-5">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-[12px] font-bold tracking-wide text-white whitespace-nowrap">
                        <Crown className="w-3.5 h-3.5" />
                        Membresía activa
                      </span>
                      <span className="text-[13px] font-medium text-white/75">
                        {activeTierMeta.rhythmLabel}
                      </span>
                    </div>

                    <h2 className="text-[36px] md:text-[54px] font-bold tracking-[-0.04em] leading-[1.02] text-white mb-4">
                      {activeTierMeta.name}
                    </h2>
                    <p className="text-[16px] md:text-[18px] leading-relaxed text-white/85">
                      {activeTierMeta.summary}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                    {latestSignedContract && (
                      <button
                        type="button"
                        onClick={() =>
                          downloadVirtualContractPdf({
                            folio: latestSignedContract.folio,
                            sipTier: latestSignedContract.sipTier,
                            status: latestSignedContract.status,
                            termsSnapshot: latestSignedContract.termsSnapshot,
                            signatureData: latestSignedContract.signatureData,
                            signedByName: latestSignedContract.signedByName,
                            signedAt: latestSignedContract.signedAt,
                            createdAt: latestSignedContract.createdAt,
                            memberName: member.fullName,
                            memberEmail: member.email,
                            companyName: member.companyName,
                            documentId: member.documentId,
                          })
                        }
                        className="h-12 px-6 rounded-full bg-white text-[#0B0B0D] font-bold text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-4 h-4" />
                        Descargar contrato PDF
                      </button>
                    )}

                    {nextUpgradeTier && !pendingContract && (
                      <button
                        type="button"
                        disabled={upgradingTier}
                        onClick={() => void handleUpgradePlan(nextUpgradeTier)}
                        className="h-12 px-6 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-semibold text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap border border-white/25"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                        {upgradingTier
                          ? 'Generando...'
                          : `Escalar a ${SIP_TIERS[nextUpgradeTier].name}`}
                      </button>
                    )}
                  </div>
                </div>

                {latestSignedContract && (
                  <div className="relative z-10 mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-6 text-[13px] text-white/75">
                    <span className="font-mono tabular-nums">
                      Folio: {latestSignedContract.folio}
                    </span>
                    <span>
                      Titular: {latestSignedContract.signedByName || member.fullName}
                    </span>
                    {latestSignedContract.signedAt && (
                      <span>
                        Activado el{' '}
                        {new Date(
                          latestSignedContract.signedAt
                        ).toLocaleDateString('es-CO')}
                      </span>
                    )}
                  </div>
                )}
              </section>

              {/* C. TUS BENEFICIOS SIP */}
              <section>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
                  <div>
                    <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#6E6E73] block mb-1.5">
                      Beneficios de tu plan
                    </span>
                    <h2 className="text-[28px] md:text-[34px] font-bold tracking-[-0.03em] text-[#0B0B0D]">
                      Incluido en tu {activeTierMeta.name}
                    </h2>
                  </div>
                  <p className="text-[14px] text-[#6E6E73]">
                    Activa cualquiera de tus beneficios disponibles cuando los
                    necesites.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                  {(dashboard?.benefits ?? []).map((benefit) => {
                    const redemption = benefit.redemption;
                    return (
                      <div
                        key={benefit.id}
                        className={`rounded-[28px] p-6 flex flex-col justify-between transition-all ${
                          benefit.eligible
                            ? 'bg-[#F5F5F7] border border-[#E8E8ED]'
                            : 'bg-white border border-dashed border-[#E0E0E6] opacity-75'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-4">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E6E73]">
                              {benefit.category}
                            </span>
                            {redemption ? (
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${
                                  redemption.status === 'activo' ||
                                  redemption.status === 'completado'
                                    ? 'bg-[#ECFDF5] text-[#065F46]'
                                    : 'bg-[#EEF2FF] text-[#3730A3]'
                                }`}
                              >
                                {redemption.status === 'activo'
                                  ? 'Activo'
                                  : redemption.status === 'completado'
                                    ? 'Completado'
                                    : 'Solicitado'}
                              </span>
                            ) : benefit.eligible ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#059669]">
                                <Check className="w-3.5 h-3.5" />
                                Disponible
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6E6E73]">
                                <Lock className="w-3 h-3" />
                                {SIP_TIERS[benefit.minTier]?.name}
                              </span>
                            )}
                          </div>

                          <h3 className="text-[17px] font-bold text-[#0B0B0D] leading-snug mb-2">
                            {benefit.title}
                          </h3>
                          <p className="text-[13px] leading-relaxed text-[#424245]">
                            {benefit.description}
                          </p>
                        </div>

                        <div className="pt-5 mt-5 border-t border-[#E4E4EA]">
                          {benefit.eligible ? (
                            redemption ? (
                              <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#424245]">
                                <UserCheck className="w-4 h-4 text-[#059669]" />
                                En seguimiento PRISMA
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={redeemingId === benefit.id}
                                onClick={() => void handleRedeemBenefit(benefit.id)}
                                className="w-full h-10 rounded-full bg-[#0B0B0D] hover:bg-[#1E1E24] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                              >
                                <Sparkles className="w-3.5 h-3.5 text-[#FF2FA8]" />
                                {redeemingId === benefit.id
                                  ? 'Solicitando...'
                                  : 'Activar beneficio'}
                              </button>
                            )
                          ) : (
                            <span className="text-[12px] font-medium text-[#6E6E73]">
                              Disponible desde {SIP_TIERS[benefit.minTier]?.name}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* D. PROYECTOS ACTIVOS Y SOLICITUDES */}
              <section>
                <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
                  <div>
                    <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#6E6E73] block mb-1.5">
                      Ejecución y entregables
                    </span>
                    <h2 className="text-[28px] md:text-[34px] font-bold tracking-[-0.03em] text-[#0B0B0D]">
                      Tus proyectos SIP
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowRequestProject(!showRequestProject)}
                    className="h-11 px-6 rounded-full brand-gradient text-[#0B0B0D] text-[14px] font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    {showRequestProject
                      ? 'Cerrar solicitud'
                      : 'Solicitar nuevo proyecto'}
                  </button>
                </div>

                {showRequestProject && (
                  <form
                    onSubmit={handleRequestProject}
                    className="mb-8 rounded-3xl bg-[#F5F5F7] border border-[#E8E8ED] p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    <div>
                      <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                        Nombre del proyecto *
                      </label>
                      <input
                        type="text"
                        required
                        value={newProjTitle}
                        onChange={(e) => setNewProjTitle(e.target.value)}
                        placeholder="Ej. Automatización de cotizaciones o portal web"
                        className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                        Línea de solución
                      </label>
                      <select
                        value={newProjCategory}
                        onChange={(e) => setNewProjCategory(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                      >
                        <option value="Páginas Web y Sistemas">
                          Páginas Web y Sistemas
                        </option>
                        <option value="Automatización e IA">
                          Automatización e IA
                        </option>
                        <option value="Software a la Medida">
                          Software a la Medida
                        </option>
                        <option value="Diseño y Branding">
                          Diseño y Branding
                        </option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                        Beneficio SIP que deseas aplicar
                      </label>
                      <input
                        type="text"
                        value={newProjBenefit}
                        onChange={(e) => setNewProjBenefit(e.target.value)}
                        className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                        Descripción breve del objetivo
                      </label>
                      <textarea
                        rows={3}
                        value={newProjSummary}
                        onChange={(e) => setNewProjSummary(e.target.value)}
                        placeholder="Cuéntanos qué problema quieres resolver y en qué plazo."
                        className="w-full p-3.5 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                      />
                    </div>
                    <div className="md:col-span-2 flex justify-end">
                      <button
                        type="submit"
                        disabled={requestingProject}
                        className="h-11 px-7 rounded-full bg-[#0B0B0D] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {requestingProject
                          ? 'Enviando...'
                          : 'Enviar solicitud SIP'}
                      </button>
                    </div>
                  </form>
                )}

                {(dashboard?.projects ?? []).length === 0 ? (
                  <div className="rounded-[32px] bg-[#F5F5F7] border border-[#E8E8ED] p-10 text-center">
                    <FolderKanban className="w-8 h-8 text-[#6E6E73] mx-auto mb-3" />
                    <h3 className="text-[19px] font-bold text-[#0B0B0D] mb-1.5">
                      Tu espacio de proyectos está listo
                    </h3>
                    <p className="text-[14px] text-[#6E6E73] max-w-[460px] mx-auto mb-6">
                      Solicita tu primer desarrollo o espera la asignación inicial de
                      nuestro equipo para seguir sus hitos en tiempo real.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowRequestProject(true)}
                      className="h-11 px-6 rounded-full bg-[#0B0B0D] text-white text-[14px] font-semibold cursor-pointer"
                    >
                      Iniciar primer proyecto SIP
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {(dashboard?.projects ?? []).map((proj) => (
                      <article
                        key={proj.id}
                        className="rounded-[32px] bg-white border border-[#E8E8ED] p-7 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <span className="text-[12px] font-bold uppercase tracking-wider text-[#6E6E73]">
                              {proj.category}
                            </span>
                            <span className="px-3 py-1 rounded-full bg-[#F5F5F7] text-[#0B0B0D] text-[12px] font-bold">
                              {formatProjectStageLabel(proj.stage)}
                            </span>
                          </div>

                          <h3 className="text-[22px] font-bold text-[#0B0B0D] mb-2">
                            {proj.title}
                          </h3>
                          {proj.summary && (
                            <p className="text-[14px] leading-relaxed text-[#424245] mb-5">
                              {proj.summary}
                            </p>
                          )}

                          <div className="mb-5">
                            <div className="flex items-center justify-between text-[13px] font-semibold text-[#0B0B0D] mb-2">
                              <span>Avance general</span>
                              <span className="tabular-nums">{proj.progress}%</span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-[#F5F5F7] overflow-hidden">
                              <div
                                className="h-full brand-gradient transition-all duration-300"
                                style={{ width: `${proj.progress}%` }}
                              />
                            </div>
                          </div>

                          {proj.milestones.length > 0 && (
                            <ul className="flex flex-col gap-2.5 pt-4 border-t border-[#F0F0F4]">
                              {proj.milestones.map((m) => (
                                <li
                                  key={m.id}
                                  className="flex items-center gap-2.5 text-[14px]"
                                >
                                  <CheckCircle2
                                    className={`w-4 h-4 shrink-0 ${
                                      m.completed
                                        ? 'text-[#059669]'
                                        : 'text-[#D4D4DB]'
                                    }`}
                                  />
                                  <span
                                    className={
                                      m.completed
                                        ? 'text-[#6E6E73] line-through'
                                        : 'text-[#0B0B0D] font-medium'
                                    }
                                  >
                                    {m.title}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        {proj.sipBenefitApplied && (
                          <div className="mt-6 pt-4 border-t border-[#F0F0F4] text-[12px] font-semibold text-[#6E6E73]">
                            Beneficio SIP aplicado:{' '}
                            <span className="text-[#0B0B0D]">
                              {proj.sipBenefitApplied}
                            </span>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
}

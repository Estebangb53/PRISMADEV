import { useCallback, useEffect, useState } from 'react';
import {
  CheckSquare,
  Download,
  FileSignature,
  FolderKanban,
  Plus,
  RefreshCw,
  Sparkles,
  Square,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '../lib/auth-context.tsx';
import { downloadVirtualContractPdf } from '../lib/contract-pdf.ts';
import {
  formatProjectStageLabel,
  SIP_TIERS,
  type MemberRole,
  type ProjectStage,
  type RedemptionStatus,
  type SipTier,
} from '../lib/sip-catalog.ts';

interface AdminMemberRow {
  id: number;
  uid: string | null;
  email: string;
  fullName: string;
  companyName: string;
  documentId: string;
  phone: string;
  role: MemberRole;
  sipTier: SipTier;
  notes: string;
  createdAt: string;
}

interface AdminContractRow {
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
  member: AdminMemberRow;
}

interface AdminMilestoneRow {
  id: number;
  projectId: number;
  title: string;
  completed: boolean;
  sortOrder: number;
}

interface AdminProjectRow {
  id: number;
  memberId: number;
  title: string;
  category: string;
  stage: ProjectStage;
  progress: number;
  sipBenefitApplied: string;
  summary: string;
  updatedAt: string;
  member: AdminMemberRow;
  milestones: AdminMilestoneRow[];
}

interface AdminRedemptionRow {
  id: number;
  memberId: number;
  benefitId: number;
  status: RedemptionStatus;
  requestNote: string;
  adminNote: string;
  requestedAt: string;
  member: AdminMemberRow;
  benefit: {
    id: number;
    title: string;
    category: string;
    minTier: SipTier;
  };
}

interface AdminOverviewData {
  members: AdminMemberRow[];
  contracts: AdminContractRow[];
  projects: AdminProjectRow[];
  redemptions: AdminRedemptionRow[];
}

type AdminSection = 'miembros' | 'contratos' | 'proyectos' | 'beneficios';

export function AdminConsole({ onSwitchToPortal }: { onSwitchToPortal: () => void }) {
  const { authFetch } = useAuth();
  const [section, setSection] = useState<AdminSection>('miembros');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // New Member Form
  const [showNewMember, setShowNewMember] = useState(false);
  const [creatingMember, setCreatingMember] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newDocumentId, setNewDocumentId] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRole, setNewRole] = useState<MemberRole>('preasociado');
  const [newTier, setNewTier] = useState<SipTier>('plus');
  const [newNotes, setNewNotes] = useState('');

  // New Project Form
  const [showNewProject, setShowNewProject] = useState(false);
  const [creatingProject, setCreatingProject] = useState(false);
  const [projMemberId, setProjMemberId] = useState<number | ''>('');
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] = useState('Software a la Medida');
  const [projStage, setProjStage] = useState<ProjectStage>('descubrimiento');
  const [projBenefit, setProjBenefit] = useState('Tarifa preferencial SIP');
  const [projSummary, setProjSummary] = useState('');
  const [projMilestonesText, setProjMilestonesText] = useState(
    'Kickoff técnico y alcance\nDiseño de interfaz y arquitectura\nDespliegue y entrega final'
  );

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/overview');
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'Error al cargar datos.');
      }
      setData(payload as AdminOverviewData);
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'No pudimos cargar el panel administrativo.',
      });
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleCreateMember = async (event: React.FormEvent) => {
    event.preventDefault();
    setCreatingMember(true);
    setFeedback(null);
    try {
      const res = await authFetch('/api/admin/members', {
        method: 'POST',
        body: JSON.stringify({
          email: newEmail,
          fullName: newFullName,
          companyName: newCompany,
          documentId: newDocumentId,
          phone: newPhone,
          role: newRole,
          sipTier: newTier,
          notes: newNotes,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No fue posible crear el usuario.');
      }

      setNewEmail('');
      setNewFullName('');
      setNewCompany('');
      setNewDocumentId('');
      setNewPhone('');
      setNewNotes('');
      setShowNewMember(false);
      setFeedback({
        type: 'success',
        message:
          newRole === 'preasociado'
            ? 'Preasociado creado y contrato virtual emitido correctamente.'
            : 'Usuario registrado en PRISMA correctamente.',
      });
      await loadOverview();
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Error al registrar miembro.',
      });
    } finally {
      setCreatingMember(false);
    }
  };

  const handleUpdateMemberRoleOrTier = async (
    memberId: number,
    updates: { role?: MemberRole; sipTier?: SipTier }
  ) => {
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/members/${memberId}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No fue posible actualizar.');
      }
      setFeedback({
        type: 'success',
        message: 'Perfil actualizado correctamente.',
      });
      await loadOverview();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Error al actualizar.',
      });
    }
  };

  const handleIssueContract = async (memberId: number, sipTier: SipTier) => {
    setFeedback(null);
    try {
      const res = await authFetch('/api/admin/contracts', {
        method: 'POST',
        body: JSON.stringify({ memberId, sipTier, status: 'pendiente_firma' }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No se pudo emitir el contrato.');
      }
      setFeedback({
        type: 'success',
        message: `Contrato ${payload.contract.folio} emitido para firma.`,
      });
      await loadOverview();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Error al emitir contrato.',
      });
    }
  };

  const handleCreateProject = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!projMemberId) return;
    setCreatingProject(true);
    setFeedback(null);
    try {
      const milestoneTitles = projMilestonesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const res = await authFetch('/api/admin/projects', {
        method: 'POST',
        body: JSON.stringify({
          memberId: Number(projMemberId),
          title: projTitle,
          category: projCategory,
          stage: projStage,
          progress: 15,
          sipBenefitApplied: projBenefit,
          summary: projSummary,
          milestoneTitles,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.message || 'No se pudo crear el proyecto.');
      }
      setProjTitle('');
      setProjSummary('');
      setShowNewProject(false);
      setFeedback({
        type: 'success',
        message: 'Proyecto asignado al asociado correctamente.',
      });
      await loadOverview();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Error al crear proyecto.',
      });
    } finally {
      setCreatingProject(false);
    }
  };

  const handleUpdateProjectStage = async (
    projectId: number,
    stage: ProjectStage
  ) => {
    try {
      const res = await authFetch(`/api/admin/projects/${projectId}`, {
        method: 'PATCH',
        body: JSON.stringify({ stage }),
      });
      if (res.ok) {
        await loadOverview();
      }
    } catch {
      // handled silently with refresh
    }
  };

  const handleToggleMilestone = async (
    milestoneId: number,
    completed: boolean
  ) => {
    try {
      const res = await authFetch(`/api/admin/milestones/${milestoneId}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed }),
      });
      if (res.ok) {
        await loadOverview();
      }
    } catch {
      // ignore
    }
  };

  const handleUpdateRedemption = async (
    redemptionId: number,
    status: RedemptionStatus
  ) => {
    try {
      const res = await authFetch(`/api/admin/redemptions/${redemptionId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminNote: '' }),
      });
      if (res.ok) {
        setFeedback({
          type: 'success',
          message: 'Estado de beneficio actualizado.',
        });
        await loadOverview();
      }
    } catch {
      // ignore
    }
  };

  const memberCount = data?.members.filter((m) => m.role !== 'admin').length ?? 0;
  const preCount =
    data?.members.filter((m) => m.role === 'preasociado').length ?? 0;
  const signedCount =
    data?.contracts.filter((c) => c.status === 'firmado').length ?? 0;
  const projectCount = data?.projects.length ?? 0;

  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-10 md:py-14">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E8E8ED]">
        <div>
          <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#FF2FA8] block mb-2">
            Consola interna PRISMA
          </span>
          <h1 className="text-[34px] md:text-[48px] font-bold tracking-[-0.03em] leading-[1.04] text-[#0B0B0D]">
            Gestión SIP<span className="text-[#FF2FA8]">.</span>
          </h1>
          <p className="text-[15px] text-[#6E6E73] mt-2">
            Crea preasociados y asociados, emite contratos virtuales y administra
            proyectos y beneficios.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="h-10 px-4 rounded-full border border-[#E8E8ED] bg-white text-[13px] font-semibold text-[#0B0B0D] hover:border-[#0B0B0D]/30 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
          <button
            type="button"
            onClick={onSwitchToPortal}
            className="h-10 px-5 rounded-full bg-[#0B0B0D] text-white text-[13px] font-semibold hover:bg-[#1E1E24] cursor-pointer whitespace-nowrap shrink-0"
          >
            Ver Portal Asociado
          </button>
        </div>
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 my-8">
        <div className="rounded-2xl bg-[#F5F5F7] p-5 border border-[#E8E8ED]">
          <span className="text-[12px] font-semibold text-[#6E6E73] uppercase tracking-wider">
            Miembros SIP
          </span>
          <p className="text-[32px] font-bold tracking-tight text-[#0B0B0D] mt-1 tabular-nums">
            {memberCount}
          </p>
        </div>
        <div className="rounded-2xl bg-[#F5F5F7] p-5 border border-[#E8E8ED]">
          <span className="text-[12px] font-semibold text-[#6E6E73] uppercase tracking-wider">
            Preasociados
          </span>
          <p className="text-[32px] font-bold tracking-tight text-[#0B0B0D] mt-1 tabular-nums">
            {preCount}
          </p>
        </div>
        <div className="rounded-2xl bg-[#F5F5F7] p-5 border border-[#E8E8ED]">
          <span className="text-[12px] font-semibold text-[#6E6E73] uppercase tracking-wider">
            Contratos firmados
          </span>
          <p className="text-[32px] font-bold tracking-tight text-[#0B0B0D] mt-1 tabular-nums">
            {signedCount}
          </p>
        </div>
        <div className="rounded-2xl bg-[#F5F5F7] p-5 border border-[#E8E8ED]">
          <span className="text-[12px] font-semibold text-[#6E6E73] uppercase tracking-wider">
            Proyectos activos
          </span>
          <p className="text-[32px] font-bold tracking-tight text-[#0B0B0D] mt-1 tabular-nums">
            {projectCount}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`mb-6 rounded-2xl px-5 py-3.5 text-[14px] font-medium border ${
            feedback.type === 'success'
              ? 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]'
              : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Workspace layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8 items-start">
        <aside className="flex flex-row lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
          {(
            [
              { id: 'miembros', label: 'Miembros SIP', icon: Users },
              { id: 'contratos', label: 'Contratos virtuales', icon: FileSignature },
              { id: 'proyectos', label: 'Proyectos e hitos', icon: FolderKanban },
              { id: 'beneficios', label: 'Beneficios solicitados', icon: Sparkles },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`h-11 px-4 rounded-xl text-[14px] font-semibold flex items-center gap-3 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0B0B0D] text-white'
                    : 'bg-[#F5F5F7] text-[#424245] hover:text-[#0B0B0D]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        <section className="min-w-0">
          {/* MIEMBROS */}
          {section === 'miembros' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-[22px] font-bold text-[#0B0B0D]">
                    Base de preasociados y asociados
                  </h2>
                  <p className="text-[14px] text-[#6E6E73]">
                    Al crear un preasociado se emite automáticamente su contrato
                    virtual pendiente de firma.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewMember(!showNewMember)}
                  className="h-11 px-5 rounded-full bg-[#FF2FA8] text-[#0B0B0D] text-[14px] font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <UserPlus className="w-4 h-4" />
                  {showNewMember ? 'Cerrar formulario' : 'Crear usuario SIP'}
                </button>
              </div>

              {showNewMember && (
                <form
                  onSubmit={handleCreateMember}
                  className="rounded-3xl bg-[#F5F5F7] border border-[#E8E8ED] p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-5"
                >
                  <div>
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Correo electrónico (Google Login) *
                    </label>
                    <input
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="cliente@empresa.com"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Nombre completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={newFullName}
                      onChange={(e) => setNewFullName(e.target.value)}
                      placeholder="Nombre y apellido"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Empresa u organización
                    </label>
                    <input
                      type="text"
                      value={newCompany}
                      onChange={(e) => setNewCompany(e.target.value)}
                      placeholder="Razón social"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Cédula o NIT
                    </label>
                    <input
                      type="text"
                      value={newDocumentId}
                      onChange={(e) => setNewDocumentId(e.target.value)}
                      placeholder="Ej. 901.234.567-8"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Teléfono / WhatsApp
                    </label>
                    <input
                      type="text"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="+57 300 000 0000"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                        Estado inicial
                      </label>
                      <select
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value as MemberRole)}
                        className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                      >
                        <option value="preasociado">Preasociado</option>
                        <option value="asociado">Asociado</option>
                        <option value="admin">Administrador</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                        Nivel SIP
                      </label>
                      <select
                        value={newTier}
                        onChange={(e) => setNewTier(e.target.value as SipTier)}
                        className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                      >
                        <option value="essential">SIP Essential</option>
                        <option value="plus">SIP Plus</option>
                        <option value="premium">SIP Premium</option>
                      </select>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Notas internas
                    </label>
                    <input
                      type="text"
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      placeholder="Observaciones de vinculación..."
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div className="md:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={creatingMember}
                      className="h-11 px-7 rounded-full bg-[#0B0B0D] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {creatingMember
                        ? 'Registrando...'
                        : 'Crear usuario y generar contrato'}
                    </button>
                  </div>
                </form>
              )}

              <div className="flex flex-col gap-3">
                {(data?.members ?? []).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white border border-[#E8E8ED] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-[16px] font-bold text-[#0B0B0D]">
                          {item.fullName}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
                            item.role === 'admin'
                              ? 'bg-[#0B0B0D] text-white'
                              : item.role === 'asociado'
                                ? 'bg-[#ECFDF5] text-[#065F46]'
                                : 'bg-[#FFF7ED] text-[#9A3412]'
                          }`}
                        >
                          {item.role}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F5F5F7] text-[#424245] text-[11px] font-semibold whitespace-nowrap">
                          {SIP_TIERS[item.sipTier]?.name ?? item.sipTier}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#6E6E73] mt-1">
                        {item.email}
                        {item.companyName ? ` · ${item.companyName}` : ''}
                        {item.documentId ? ` · ID ${item.documentId}` : ''}
                      </p>
                    </div>

                    {item.role !== 'admin' && (
                      <div className="flex flex-wrap items-center gap-2.5">
                        <select
                          aria-label={`Cambiar nivel SIP de ${item.fullName}`}
                          value={item.sipTier}
                          onChange={(e) =>
                            void handleUpdateMemberRoleOrTier(item.id, {
                              sipTier: e.target.value as SipTier,
                            })
                          }
                          className="h-9 px-3 rounded-lg bg-[#F5F5F7] border border-[#E8E8ED] text-[13px] font-medium text-[#0B0B0D]"
                        >
                          <option value="essential">Essential</option>
                          <option value="plus">Plus</option>
                          <option value="premium">Premium</option>
                        </select>

                        <select
                          aria-label={`Cambiar rol de ${item.fullName}`}
                          value={item.role}
                          onChange={(e) =>
                            void handleUpdateMemberRoleOrTier(item.id, {
                              role: e.target.value as MemberRole,
                            })
                          }
                          className="h-9 px-3 rounded-lg bg-[#F5F5F7] border border-[#E8E8ED] text-[13px] font-medium text-[#0B0B0D]"
                        >
                          <option value="preasociado">Preasociado</option>
                          <option value="asociado">Asociado</option>
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            void handleIssueContract(item.id, item.sipTier)
                          }
                          className="h-9 px-3.5 rounded-full border border-[#E8E8ED] text-[12px] font-semibold text-[#0B0B0D] hover:bg-[#F5F5F7] cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Emitir contrato
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CONTRATOS */}
          {section === 'contratos' && (
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-[22px] font-bold text-[#0B0B0D]">
                  Contratos virtuales SIP
                </h2>
                <p className="text-[14px] text-[#6E6E73]">
                  Historial de acuerdos emitidos, firmas digitales registradas y
                  descarga PDF oficial.
                </p>
              </div>

              {(data?.contracts ?? []).length === 0 ? (
                <div className="rounded-3xl bg-[#F5F5F7] p-8 text-center text-[14px] text-[#6E6E73]">
                  Aún no se han emitido contratos virtuales.
                </div>
              ) : (
                (data?.contracts ?? []).map((contract) => (
                  <div
                    key={contract.id}
                    className="rounded-2xl bg-white border border-[#E8E8ED] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-[13px] font-bold text-[#0B0B0D] tabular-nums">
                          {contract.folio}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
                            contract.status === 'firmado'
                              ? 'bg-[#ECFDF5] text-[#065F46]'
                              : contract.status === 'anulado'
                                ? 'bg-[#F4F4F5] text-[#71717A]'
                                : 'bg-[#FFF7ED] text-[#9A3412]'
                          }`}
                        >
                          {contract.status === 'firmado'
                            ? 'Firmado'
                            : contract.status === 'anulado'
                              ? 'Anulado'
                              : 'Pendiente de firma'}
                        </span>
                        <span className="text-[12px] font-semibold text-[#6E6E73]">
                          {SIP_TIERS[contract.sipTier]?.name}
                        </span>
                      </div>
                      <p className="text-[14px] font-semibold text-[#0B0B0D] mt-1">
                        {contract.member?.fullName} ({contract.member?.email})
                      </p>
                      <p className="text-[12px] text-[#6E6E73] mt-0.5">
                        {contract.signedAt
                          ? `Firmado el ${new Date(contract.signedAt).toLocaleString('es-CO')}`
                          : `Emitido el ${new Date(contract.createdAt).toLocaleDateString('es-CO')}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {contract.signatureData && (
                        <img
                          src={contract.signatureData}
                          alt={`Firma de ${contract.signedByName || contract.member?.fullName}`}
                          className="h-11 w-28 object-contain rounded-lg border border-[#E8E8ED] bg-[#FAFAFB] p-1"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          downloadVirtualContractPdf({
                            folio: contract.folio,
                            sipTier: contract.sipTier,
                            status: contract.status,
                            termsSnapshot: contract.termsSnapshot,
                            signatureData: contract.signatureData,
                            signedByName: contract.signedByName,
                            signedAt: contract.signedAt,
                            createdAt: contract.createdAt,
                            memberName: contract.member?.fullName ?? '',
                            memberEmail: contract.member?.email ?? '',
                            companyName: contract.member?.companyName ?? '',
                            documentId: contract.member?.documentId ?? '',
                          })
                        }
                        className="h-10 px-4 rounded-full bg-[#0B0B0D] text-white text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        PDF
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* PROYECTOS */}
          {section === 'proyectos' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-[22px] font-bold text-[#0B0B0D]">
                    Proyectos e hitos de asociados
                  </h2>
                  <p className="text-[14px] text-[#6E6E73]">
                    Marca hitos completados para actualizar automáticamente el
                    avance en el portal del asociado.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewProject(!showNewProject)}
                  className="h-11 px-5 rounded-full bg-[#FF2FA8] text-[#0B0B0D] text-[14px] font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  {showNewProject ? 'Cerrar' : 'Asignar proyecto'}
                </button>
              </div>

              {showNewProject && (
                <form
                  onSubmit={handleCreateProject}
                  className="rounded-3xl bg-[#F5F5F7] border border-[#E8E8ED] p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div>
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Asociado *
                    </label>
                    <select
                      required
                      value={projMemberId}
                      onChange={(e) =>
                        setProjMemberId(
                          e.target.value ? Number(e.target.value) : ''
                        )
                      }
                      className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    >
                      <option value="">Selecciona un miembro...</option>
                      {(data?.members ?? [])
                        .filter((m) => m.role !== 'admin')
                        .map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.fullName} ({m.email})
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Título del proyecto *
                    </label>
                    <input
                      type="text"
                      required
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      placeholder="Ej. Plataforma B2B y automatización"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Categoría
                    </label>
                    <select
                      value={projCategory}
                      onChange={(e) => setProjCategory(e.target.value)}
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
                      <option value="Diseño y Branding">Diseño y Branding</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Etapa inicial
                    </label>
                    <select
                      value={projStage}
                      onChange={(e) =>
                        setProjStage(e.target.value as ProjectStage)
                      }
                      className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    >
                      <option value="descubrimiento">Descubrimiento</option>
                      <option value="diseno">Diseño</option>
                      <option value="construccion">Construcción</option>
                      <option value="entrega">Entrega</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Beneficio SIP aplicado
                    </label>
                    <input
                      type="text"
                      value={projBenefit}
                      onChange={(e) => setProjBenefit(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Resumen ejecutivo
                    </label>
                    <textarea
                      rows={2}
                      value={projSummary}
                      onChange={(e) => setProjSummary(e.target.value)}
                      placeholder="Objetivo y entregables clave..."
                      className="w-full p-3.5 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                      Hitos (uno por línea)
                    </label>
                    <textarea
                      rows={3}
                      value={projMilestonesText}
                      onChange={(e) => setProjMilestonesText(e.target.value)}
                      className="w-full p-3.5 rounded-xl bg-white border border-[#D4D4DB] text-[14px] text-[#0B0B0D]"
                    />
                  </div>
                  <div className="md:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={creatingProject}
                      className="h-11 px-7 rounded-full bg-[#0B0B0D] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {creatingProject ? 'Guardando...' : 'Crear proyecto'}
                    </button>
                  </div>
                </form>
              )}

              <div className="flex flex-col gap-4">
                {(data?.projects ?? []).map((proj) => (
                  <div
                    key={proj.id}
                    className="rounded-3xl bg-white border border-[#E8E8ED] p-6"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                      <div>
                        <span className="text-[12px] font-semibold text-[#6E6E73]">
                          {proj.member?.fullName} · {proj.category}
                        </span>
                        <h3 className="text-[19px] font-bold text-[#0B0B0D]">
                          {proj.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-3">
                        <select
                          aria-label={`Etapa de ${proj.title}`}
                          value={proj.stage}
                          onChange={(e) =>
                            void handleUpdateProjectStage(
                              proj.id,
                              e.target.value as ProjectStage
                            )
                          }
                          className="h-9 px-3 rounded-lg bg-[#F5F5F7] border border-[#E8E8ED] text-[13px] font-semibold text-[#0B0B0D]"
                        >
                          <option value="descubrimiento">Descubrimiento</option>
                          <option value="diseno">Diseño</option>
                          <option value="construccion">Construcción</option>
                          <option value="entrega">Entrega</option>
                        </select>
                        <span className="text-[14px] font-bold text-[#0B0B0D] tabular-nums">
                          {proj.progress}%
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-2 rounded-full bg-[#F5F5F7] overflow-hidden mb-4">
                      <div
                        className="h-full brand-gradient transition-all duration-300"
                        style={{ width: `${proj.progress}%` }}
                      />
                    </div>

                    {proj.milestones.length > 0 && (
                      <div className="flex flex-col gap-2 pt-2">
                        {proj.milestones.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() =>
                              void handleToggleMilestone(m.id, !m.completed)
                            }
                            className="flex items-center gap-2.5 text-left text-[14px] text-[#0B0B0D] hover:text-[#FF2FA8] cursor-pointer"
                          >
                            {m.completed ? (
                              <CheckSquare className="w-4 h-4 text-[#059669] shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-[#A1A1AA] shrink-0" />
                            )}
                            <span
                              className={
                                m.completed ? 'line-through text-[#6E6E73]' : ''
                              }
                            >
                              {m.title}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    <p className="text-[12px] text-[#6E6E73] mt-3">
                      Etapa actual: {formatProjectStageLabel(proj.stage)}
                      {proj.sipBenefitApplied
                        ? ` · ${proj.sipBenefitApplied}`
                        : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BENEFICIOS SOLICITADOS */}
          {section === 'beneficios' && (
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-[22px] font-bold text-[#0B0B0D]">
                  Solicitudes de beneficios SIP
                </h2>
                <p className="text-[14px] text-[#6E6E73]">
                  Activa o marca como completados los beneficios redimidos por los
                  asociados.
                </p>
              </div>

              {(data?.redemptions ?? []).length === 0 ? (
                <div className="rounded-3xl bg-[#F5F5F7] p-8 text-center text-[14px] text-[#6E6E73]">
                  No hay solicitudes de beneficios pendientes en este momento.
                </div>
              ) : (
                (data?.redemptions ?? []).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white border border-[#E8E8ED] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <span className="text-[12px] font-semibold text-[#6E6E73]">
                        {item.member?.fullName} ({item.member?.email}) ·{' '}
                        {item.benefit?.category}
                      </span>
                      <h3 className="text-[16px] font-bold text-[#0B0B0D]">
                        {item.benefit?.title}
                      </h3>
                      {item.requestNote && (
                        <p className="text-[13px] text-[#424245] mt-1">
                          Nota: {item.requestNote}
                        </p>
                      )}
                    </div>

                    <select
                      aria-label={`Estado beneficio ${item.benefit?.title}`}
                      value={item.status}
                      onChange={(e) =>
                        void handleUpdateRedemption(
                          item.id,
                          e.target.value as RedemptionStatus
                        )
                      }
                      className="h-10 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#E8E8ED] text-[13px] font-semibold text-[#0B0B0D]"
                    >
                      <option value="solicitado">Solicitado</option>
                      <option value="activo">Activo</option>
                      <option value="completado">Completado</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

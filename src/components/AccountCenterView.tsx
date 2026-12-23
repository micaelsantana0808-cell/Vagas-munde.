import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Headphones,
  Heart,
  HelpCircle,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  Shield,
  ShieldCheck,
  Trash2,
  User,
  UserPen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatPhoneDisplay, formatRelativeDate } from '../data/seedData';
import { WorkerAccount } from '../types';

type SubView =
  | 'menu'
  | 'edit-profile'
  | 'change-password'
  | 'applications'
  | 'favorites'
  | 'notifications'
  | 'faq'
  | 'privacy'
  | 'terms';

const SUPPORT_PHONE_DISPLAY = '+55 71 98433-2694';
const SUPPORT_WHATSAPP_MESSAGE =
  'Olá! Sou usuário do VAGAS MUNDE e preciso de ajuda com o aplicativo.';
const SUPPORT_WHATSAPP_URL = `https://wa.me/5571984332694?text=${encodeURIComponent(SUPPORT_WHATSAPP_MESSAGE)}`;

const NOTIF_PREFS_KEY = 'vagas_munde_notif_prefs_v1';

interface NotificationPrefs {
  jobAlerts: boolean;
  applicationUpdates: boolean;
  systemTips: boolean;
}

function readNotifPrefs(): NotificationPrefs {
  try {
    const raw = window.localStorage.getItem(NOTIF_PREFS_KEY);
    if (!raw) {
      return { jobAlerts: true, applicationUpdates: true, systemTips: true };
    }
    const parsed = JSON.parse(raw) as Partial<NotificationPrefs>;
    return {
      jobAlerts: parsed.jobAlerts ?? true,
      applicationUpdates: parsed.applicationUpdates ?? true,
      systemTips: parsed.systemTips ?? true,
    };
  } catch {
    return { jobAlerts: true, applicationUpdates: true, systemTips: true };
  }
}

const FAQ_ITEMS: { q: string; a: string }[] = [
  {
    q: 'O VAGAS MUNDE é gratuito para candidatos?',
    a: 'Sim. Buscar vagas, salvar favoritos e falar diretamente com as empresas pelo WhatsApp é totalmente gratuito para trabalhadores.',
  },
  {
    q: 'Como sei se uma vaga é real e verificada?',
    a: 'Toda vaga real enviada por empresas passa pela análise do administrador antes de aparecer publicamente como verificada. Exemplos ilustrativos ficam sempre separados com o aviso de Demonstração.',
  },
  {
    q: 'Como me candidato a uma vaga?',
    a: 'Abra os detalhes da vaga e toque no botão verde de WhatsApp ou ligação. Seu contato fica registrado automaticamente em Minhas candidaturas.',
  },
  {
    q: 'Sou empresa. Como faço para publicar uma vaga?',
    a: 'Acesse a aba Empresas no menu inferior, entre com sua conta Google e cadastre os dados da empresa. Depois, publique suas vagas: elas entram como PENDENTE e são publicadas após aprovação.',
  },
  {
    q: 'Outros usuários podem ver meus dados privados?',
    a: 'Não. As regras de segurança do Firebase Firestore garantem que somente você e o administrador autorizado acessem seu cadastro privado.',
  },
  {
    q: 'Como denunciar uma vaga suspeita ou golpe?',
    a: 'Nunca pague taxas para participar de processos seletivos. Se encontrar algo suspeito, use o botão Denunciar na página da vaga ou fale com nosso atendimento pelo WhatsApp.',
  },
];

export const AccountCenterView: React.FC = () => {
  const {
    currentWorker,
    currentCompany,
    firebaseAuthInfo,
    navigate,
    jobs,
    favorites,
    toggleFavorite,
    applications,
    updateWorkerProfile,
    updateCompanyProfile,
    changePassword,
    sendPasswordReset,
    logout,
    showToast,
  } = useApp();

  const [subView, setSubView] = useState<SubView>('menu');
  const [confirmLogout, setConfirmLogout] = useState(false);

  // Notification preferences (local UI preference)
  const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs>(() => readNotifPrefs());

  const updateNotifPref = (key: keyof NotificationPrefs) => {
    setNotifPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(NOTIF_PREFS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      showToast('Preferência de notificação salva.');
      return next;
    });
  };

  // FAQ accordion
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Edit profile state (initialized when opening edit-profile)
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editState, setEditState] = useState('BR');
  const [editNeighborhood, setEditNeighborhood] = useState('');
  const [editDesiredRole, setEditDesiredRole] = useState('');
  const [editEducation, setEditEducation] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editExperience, setEditExperience] =
    useState<WorkerAccount['experienceLevel']>('sem-experiencia');
  const [editAvailability, setEditAvailability] =
    useState<WorkerAccount['availability']>('Imediata');
  const [editCnpj, setEditCnpj] = useState('');
  const [editSector, setEditSector] = useState('');

  // Password form state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const isLoggedIn = Boolean(currentWorker || currentCompany || firebaseAuthInfo);
  const isGoogleOnly = Boolean(
    firebaseAuthInfo && !firebaseAuthInfo.providerIds.includes('password'),
  );

  const accountName =
    currentCompany?.name ||
    currentWorker?.name ||
    firebaseAuthInfo?.displayName ||
    'Visitante';
  const accountEmail =
    currentCompany?.email ||
    currentWorker?.email ||
    firebaseAuthInfo?.email ||
    'Não conectado';
  const accountPhone =
    currentCompany?.whatsapp ||
    currentWorker?.phone ||
    '';

  const accountInitials = accountName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const accountTypeLabel = currentCompany
    ? 'Conta Empresa'
    : currentWorker
      ? 'Conta Trabalhador'
      : firebaseAuthInfo
        ? 'Conta Google'
        : 'Acesso visitante';

  const favoriteJobs = useMemo(
    () => jobs.filter((job) => favorites.includes(job.id)),
    [jobs, favorites],
  );

  // Real derived notifications — zero fake fabricated items!
  const realNotifications = useMemo(() => {
    const items: {
      id: string;
      title: string;
      body: string;
      date?: string;
      tone: 'green' | 'amber' | 'red' | 'slate';
      onClick?: () => void;
    }[] = [];

    if (currentCompany) {
      const ownJobs = jobs.filter((j) => j.companyId === currentCompany.id && !j.isDemo);
      ownJobs.slice(0, 6).forEach((job) => {
        if (job.status === 'approved') {
          items.push({
            id: `job-app-${job.id}`,
            title: `Vaga aprovada: ${job.title}`,
            body: 'Sua vaga está publicada como verificada no VAGAS MUNDE.',
            date: job.lastConfirmedAt || job.publishedAt,
            tone: 'green',
            onClick: () => navigate('company-dashboard'),
          });
        } else if (job.status === 'pending') {
          items.push({
            id: `job-pen-${job.id}`,
            title: `Em análise: ${job.title}`,
            body: 'Status PENDENTE. Assim que for aprovada, aparecerá publicamente.',
            date: job.publishedAt,
            tone: 'amber',
            onClick: () => navigate('company-dashboard'),
          });
        } else if (job.status === 'rejected') {
          items.push({
            id: `job-rej-${job.id}`,
            title: `Vaga rejeitada: ${job.title}`,
            body: job.rejectionReason
              ? `Motivo: ${job.rejectionReason}`
              : 'Revise os dados e reenvie para aprovação.',
            date: job.lastConfirmedAt || job.publishedAt,
            tone: 'red',
            onClick: () => navigate('company-dashboard'),
          });
        } else if (job.status === 'closed') {
          items.push({
            id: `job-cls-${job.id}`,
            title: `Vaga encerrada: ${job.title}`,
            body: 'Esta vaga não está mais visível para candidatos.',
            date: job.lastConfirmedAt || job.publishedAt,
            tone: 'slate',
            onClick: () => navigate('company-dashboard'),
          });
        }
      });
    }

    if (applications.length > 0) {
      applications.slice(0, 5).forEach((app) => {
        items.push({
          id: `notif-app-${app.id}`,
          title: `Contato iniciado: ${app.jobTitle}`,
          body: `Você abriu conversa com ${app.companyName}.`,
          date: app.appliedAt,
          tone: 'green',
          onClick: () => navigate('job-detail', { jobId: app.jobId }),
        });
      });
    }

    return items;
  }, [currentCompany, jobs, applications, navigate]);

  const openEditProfile = () => {
    setProfileMsg(null);
    if (currentCompany) {
      setEditName(currentCompany.name);
      setEditPhone(currentCompany.whatsapp);
      setEditCity(currentCompany.city);
      setEditState(currentCompany.state || 'BR');
      setEditNeighborhood(currentCompany.neighborhood || '');
      setEditCnpj(currentCompany.cnpj || '');
      setEditSector(currentCompany.sector || '');
      setEditBio(currentCompany.description || '');
    } else if (currentWorker) {
      setEditName(currentWorker.name);
      setEditPhone(currentWorker.phone);
      setEditCity(currentWorker.city);
      setEditState(currentWorker.state || 'BR');
      setEditNeighborhood(currentWorker.neighborhood || '');
      setEditDesiredRole(currentWorker.desiredRole || '');
      setEditEducation(currentWorker.education || '');
      setEditBio(currentWorker.bio || '');
      setEditExperience(currentWorker.experienceLevel);
      setEditAvailability(currentWorker.availability);
    }
    setSubView('edit-profile');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    if (!editName.trim()) {
      setProfileMsg({ type: 'err', text: 'Informe seu nome para salvar.' });
      return;
    }
    if (!editPhone.trim()) {
      setProfileMsg({ type: 'err', text: 'Informe seu telefone ou WhatsApp.' });
      return;
    }

    setSavingProfile(true);
    try {
      if (currentCompany) {
        const res = await updateCompanyProfile({
          name: editName.trim(),
          whatsapp: editPhone.trim(),
          city: editCity.trim() || currentCompany.city,
          state: editState.trim().toUpperCase().slice(0, 2) || 'BR',
          neighborhood: editNeighborhood.trim() || 'Centro',
          cnpj: editCnpj.trim(),
          sector: editSector.trim(),
          description: editBio.trim(),
        });
        if (!res.ok) {
          setProfileMsg({ type: 'err', text: res.error || 'Erro ao salvar dados.' });
        } else {
          setProfileMsg({ type: 'ok', text: 'Dados da empresa atualizados com segurança no Firebase.' });
        }
      } else if (currentWorker) {
        const res = await updateWorkerProfile({
          name: editName.trim(),
          phone: editPhone.trim(),
          city: editCity.trim() || currentWorker.city,
          state: editState.trim().toUpperCase().slice(0, 2) || 'BR',
          neighborhood: editNeighborhood.trim() || 'Centro',
          desiredRole: editDesiredRole.trim(),
          education: editEducation.trim(),
          bio: editBio.trim(),
          experienceLevel: editExperience,
          availability: editAvailability,
        });
        if (!res.ok) {
          setProfileMsg({ type: 'err', text: res.error || 'Erro ao salvar dados.' });
        } else {
          setProfileMsg({
            type: 'ok',
            text: res.syncedToCloud
              ? 'Dados pessoais atualizados e salvos no Firebase.'
              : 'Dados pessoais atualizados na sua conta.',
          });
        }
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    if (!currentPwd && !isGoogleOnly) {
      setPwdMsg({ type: 'err', text: 'Digite sua senha atual.' });
      return;
    }
    if (newPwd.length < 6) {
      setPwdMsg({ type: 'err', text: 'A nova senha deve ter pelo menos 6 caracteres.' });
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdMsg({ type: 'err', text: 'A confirmação não coincide com a nova senha.' });
      return;
    }

    setSavingPwd(true);
    try {
      const res = await changePassword(currentPwd, newPwd);
      if (!res.ok) {
        setPwdMsg({ type: 'err', text: res.error || 'Não foi possível alterar a senha.' });
      } else {
        setPwdMsg({ type: 'ok', text: 'Senha alterada com segurança.' });
        setCurrentPwd('');
        setNewPwd('');
        setConfirmPwd('');
      }
    } finally {
      setSavingPwd(false);
    }
  };

  const handleSendResetEmail = async () => {
    setPwdMsg(null);
    setSendingReset(true);
    try {
      const res = await sendPasswordReset();
      if (!res.ok) {
        setPwdMsg({ type: 'err', text: res.error || 'Não foi possível enviar o link.' });
      } else {
        setPwdMsg({
          type: 'ok',
          text: 'Enviamos um link de redefinição de senha para o seu e-mail cadastrado.',
        });
      }
    } finally {
      setSendingReset(false);
    }
  };

  const renderBackHeader = (title: string, subtitle?: string) => (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => {
          setProfileMsg(null);
          setPwdMsg(null);
          setSubView('menu');
        }}
        aria-label="Voltar para Central de Conta"
        className="w-10 h-10 rounded-full bg-white shadow-app-card flex items-center justify-center text-[#0B3D2E] hover:bg-[#ECFDF3] active:scale-95 transition-all cursor-pointer shrink-0"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
      <div className="min-w-0">
        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#0A291F] leading-tight truncate">
          {title}
        </h1>
        {subtitle && <p className="text-xs text-[#647C72] mt-0.5 truncate">{subtitle}</p>}
      </div>
    </div>
  );

  // Highlighted WhatsApp Support Card (always accessible & direct real link)
  const supportCard = (
    <section
      aria-label="Central de Atendimento"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B3D2E] via-[#0F4C39] to-[#11513D] text-white p-5 sm:p-6 shadow-app-card-hover"
    >
      <div
        aria-hidden="true"
        className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-[#22C55E]/15 pointer-events-none"
      />
      <div className="relative space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#22C55E]/20 border border-[#4ADE80]/30 text-[#86EFAC] flex items-center justify-center shrink-0">
            <Headphones className="w-6 h-6" strokeWidth={2.2} />
          </div>
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#86EFAC]">
              Central de Atendimento
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold leading-snug">
              Precisa de ajuda? Estamos aqui para você!
            </h2>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              Fale diretamente com nossa equipe pelo WhatsApp para tirar dúvidas sobre vagas, cadastro ou uso do aplicativo.
            </p>
          </div>
        </div>

        <a
          href={SUPPORT_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[54px] px-5 py-3.5 rounded-full bg-[#22C55E] hover:bg-[#16A34A] active:scale-[0.98] text-[#052116] hover:text-white font-extrabold text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2.5 text-center shadow-lg transition-all"
        >
          <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={2.4} />
          <span>FALAR COM ATENDIMENTO PELO WHATSAPP</span>
        </a>

        <p className="text-center text-[11px] text-white/75 tabular-nums inline-flex items-center justify-center gap-1.5 w-full">
          <Phone className="w-3.5 h-3.5 text-[#86EFAC]" />
          Atendimento direto: {SUPPORT_PHONE_DISPLAY}
        </p>
      </div>
    </section>
  );

  // ---------- SUB-VIEW: EDIT PROFILE ----------
  if (subView === 'edit-profile') {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-5 md:py-10 pb-8 space-y-5 app-screen-enter">
        {renderBackHeader('Editar meus dados', 'Suas informações ficam protegidas')}

        {!currentWorker && !currentCompany ? (
          <div className="bg-white rounded-3xl shadow-app-card p-6 text-center space-y-4">
            <p className="text-sm text-[#415A50]">
              Entre na sua conta de trabalhador ou empresa para editar seus dados pessoais.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                type="button"
                onClick={() => navigate('worker-auth')}
                className="min-h-[46px] px-6 rounded-full bg-[#0B3D2E] text-white text-sm font-bold cursor-pointer"
              >
                Entrar como trabalhador
              </button>
              <button
                type="button"
                onClick={() => navigate('company-auth')}
                className="min-h-[46px] px-6 rounded-full bg-[#DCFCE7] text-[#0B3D2E] text-sm font-bold cursor-pointer"
              >
                Área de empresas
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-3xl shadow-app-card p-5 sm:p-7 space-y-4"
          >
            {profileMsg && (
              <div
                role="status"
                className={`p-3.5 rounded-2xl text-sm font-medium ${
                  profileMsg.type === 'ok'
                    ? 'bg-[#DCFCE7] text-[#0B3D2E]'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {profileMsg.text}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#0A291F] block">
                {currentCompany ? 'Nome da empresa *' : 'Nome completo *'}
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm text-[#0A291F] focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#0A291F] block">E-mail da conta</label>
              <input
                type="email"
                value={accountEmail}
                disabled
                className="w-full min-h-[48px] px-4 rounded-2xl bg-[#EBF2EE] text-sm text-[#647C72] cursor-not-allowed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#0A291F] block">
                Telefone / WhatsApp *
              </label>
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder="(71) 99999-9999"
                required
                className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm text-[#0A291F] focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-[#0A291F] block">Cidade</label>
                <input
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#0A291F] block">UF</label>
                <input
                  type="text"
                  maxLength={2}
                  value={editState}
                  onChange={(e) => setEditState(e.target.value.toUpperCase())}
                  className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm text-center uppercase focus:outline-none focus:border-[#16A34A] focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#0A291F] block">Bairro</label>
              <input
                type="text"
                value={editNeighborhood}
                onChange={(e) => setEditNeighborhood(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
            </div>

            {currentCompany ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#0A291F] block">CNPJ</label>
                    <input
                      type="text"
                      value={editCnpj}
                      onChange={(e) => setEditCnpj(e.target.value)}
                      className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#0A291F] block">Ramo de atuação</label>
                    <input
                      type="text"
                      value={editSector}
                      onChange={(e) => setEditSector(e.target.value)}
                      className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#0A291F] block">Sobre a empresa</label>
                  <textarea
                    rows={3}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#0A291F] block">Cargo desejado</label>
                  <input
                    type="text"
                    value={editDesiredRole}
                    onChange={(e) => setEditDesiredRole(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#0A291F] block">Experiência</label>
                    <select
                      value={editExperience}
                      onChange={(e) =>
                        setEditExperience(e.target.value as WorkerAccount['experienceLevel'])
                      }
                      className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                    >
                      <option value="sem-experiencia">Sem experiência (1º emprego)</option>
                      <option value="iniciante">Pouca experiência (até 1 ano)</option>
                      <option value="experiente">Com experiência (+1 ano)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#0A291F] block">Disponibilidade</label>
                    <select
                      value={editAvailability}
                      onChange={(e) =>
                        setEditAvailability(e.target.value as WorkerAccount['availability'])
                      }
                      className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                    >
                      <option value="Imediata">Imediata</option>
                      <option value="Integral">Período integral</option>
                      <option value="Manhã">Manhã</option>
                      <option value="Tarde">Tarde</option>
                      <option value="Noite">Noite</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#0A291F] block">Escolaridade</label>
                  <input
                    type="text"
                    value={editEducation}
                    onChange={(e) => setEditEducation(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#0A291F] block">Apresentação curta</label>
                  <textarea
                    rows={3}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full min-h-[50px] px-6 rounded-full bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 active:scale-[0.98] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {savingProfile ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </form>
        )}
      </div>
    );
  }

  // ---------- SUB-VIEW: CHANGE PASSWORD ----------
  if (subView === 'change-password') {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-5 md:py-10 pb-8 space-y-5 app-screen-enter">
        {renderBackHeader('Alterar senha', 'Proteja o acesso à sua conta')}

        {!isLoggedIn ? (
          <div className="bg-white rounded-3xl shadow-app-card p-6 text-center space-y-4">
            <Lock className="w-8 h-8 text-[#16A34A] mx-auto" />
            <p className="text-sm text-[#415A50]">
              Entre na sua conta para gerenciar ou alterar sua senha com segurança.
            </p>
            <button
              type="button"
              onClick={() => navigate('worker-auth')}
              className="min-h-[46px] px-6 rounded-full bg-[#0B3D2E] text-white text-sm font-bold cursor-pointer"
            >
              Entrar na minha conta
            </button>
          </div>
        ) : isGoogleOnly ? (
          <div className="bg-white rounded-3xl shadow-app-card p-5 sm:p-7 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#DCFCE7] text-[#0B3D2E] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6 text-[#16A34A]" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-[#0A291F]">
                  Conta protegida pelo Google
                </h2>
                <p className="text-sm text-[#415A50] leading-relaxed">
                  Você entrou usando sua conta Google (<strong>{accountEmail}</strong>). Por segurança, o VAGAS MUNDE não armazena sua senha. Para alterar sua senha, acesse diretamente as configurações de segurança do Google.
                </p>
              </div>
            </div>
            <a
              href="https://myaccount.google.com/security"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] px-5 rounded-full bg-[#0B3D2E] hover:bg-[#11513D] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              Gerenciar senha no Google
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        ) : (
          <form
            onSubmit={handleChangePasswordSubmit}
            className="bg-white rounded-3xl shadow-app-card p-5 sm:p-7 space-y-4"
          >
            {pwdMsg && (
              <div
                role="status"
                className={`p-3.5 rounded-2xl text-sm font-medium ${
                  pwdMsg.type === 'ok'
                    ? 'bg-[#DCFCE7] text-[#0B3D2E]'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {pwdMsg.text}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#0A291F] block">Senha atual *</label>
              <div className="relative flex items-center">
                <input
                  type={showCurrentPwd ? 'text' : 'password'}
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Digite sua senha atual"
                  required
                  className="w-full min-h-[48px] pl-4 pr-12 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPwd((p) => !p)}
                  aria-label="Mostrar ou ocultar senha atual"
                  className="absolute right-3 p-1.5 text-[#647C72] hover:text-[#0B3D2E] cursor-pointer"
                >
                  {showCurrentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#0A291F] block">
                Nova senha (mínimo 6 caracteres) *
              </label>
              <div className="relative flex items-center">
                <input
                  type={showNewPwd ? 'text' : 'password'}
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Crie uma nova senha forte"
                  required
                  className="w-full min-h-[48px] pl-4 pr-12 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPwd((p) => !p)}
                  aria-label="Mostrar ou ocultar nova senha"
                  className="absolute right-3 p-1.5 text-[#647C72] hover:text-[#0B3D2E] cursor-pointer"
                >
                  {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#0A291F] block">
                Confirmar nova senha *
              </label>
              <input
                type="password"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                autoComplete="new-password"
                placeholder="Repita a nova senha"
                required
                className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={savingPwd}
              className="w-full min-h-[50px] px-6 rounded-full bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 active:scale-[0.98] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {savingPwd ? 'Atualizando...' : 'Atualizar senha com segurança'}
            </button>

            {firebaseAuthInfo && (
              <div className="pt-3 border-t border-[#EDF3F0] text-center">
                <button
                  type="button"
                  disabled={sendingReset}
                  onClick={handleSendResetEmail}
                  className="text-xs font-bold text-[#0B3D2E] hover:text-[#16A34A] cursor-pointer"
                >
                  {sendingReset
                    ? 'Enviando link...'
                    : 'Esqueci minha senha? Enviar link por e-mail'}
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    );
  }

  // ---------- SUB-VIEW: APPLICATIONS ----------
  if (subView === 'applications') {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-5 md:py-10 pb-8 space-y-5 app-screen-enter">
        {renderBackHeader(
          'Minhas candidaturas',
          `${applications.length} ${applications.length === 1 ? 'contato registrado' : 'contatos registrados'}`,
        )}

        {applications.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-app-card p-8 text-center space-y-3">
            <Briefcase className="w-9 h-9 text-[#16A34A] mx-auto" strokeWidth={1.8} />
            <h2 className="font-display text-lg font-bold text-[#0A291F]">
              Nenhuma candidatura ainda
            </h2>
            <p className="text-sm text-[#415A50] max-w-sm mx-auto">
              Quando você chamar uma empresa pelo WhatsApp em uma vaga, seu histórico aparecerá aqui automaticamente.
            </p>
            <button
              type="button"
              onClick={() => navigate('categories')}
              className="min-h-[46px] px-6 rounded-full bg-[#0B3D2E] text-white text-sm font-bold cursor-pointer"
            >
              Buscar vagas agora
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => navigate('job-detail', { jobId: app.jobId })}
                className="w-full text-left bg-white rounded-3xl shadow-app-card hover:shadow-app-card-hover active:scale-[0.99] p-4 sm:p-5 flex items-center justify-between gap-3 transition-all cursor-pointer"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="font-display text-base font-bold text-[#0A291F] truncate">
                    {app.jobTitle}
                  </p>
                  <p className="text-xs text-[#415A50] truncate">{app.companyName}</p>
                  <p className="text-[11px] text-[#16A34A] font-semibold tabular-nums">
                    Enviado {formatRelativeDate(app.appliedAt).toLowerCase()}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-[#647C72] shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ---------- SUB-VIEW: FAVORITES ----------
  if (subView === 'favorites') {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-5 md:py-10 pb-8 space-y-5 app-screen-enter">
        {renderBackHeader(
          'Minhas vagas favoritas',
          `${favoriteJobs.length} ${favoriteJobs.length === 1 ? 'vaga salva' : 'vagas salvas'}`,
        )}

        {favoriteJobs.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-app-card p-8 text-center space-y-3">
            <Heart className="w-9 h-9 text-[#16A34A] mx-auto" strokeWidth={1.8} />
            <h2 className="font-display text-lg font-bold text-[#0A291F]">
              Nenhuma vaga favoritada
            </h2>
            <p className="text-sm text-[#415A50] max-w-sm mx-auto">
              Toque no coração das vagas que mais chamarem sua atenção para revisitar depois.
            </p>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="min-h-[46px] px-6 rounded-full bg-[#0B3D2E] text-white text-sm font-bold cursor-pointer"
            >
              Ver vagas
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {favoriteJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-3xl shadow-app-card p-4 sm:p-5 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => navigate('job-detail', { jobId: job.id })}
                  className="text-left min-w-0 flex-1 space-y-0.5 cursor-pointer"
                >
                  <p className="font-display text-base font-bold text-[#0A291F] truncate">
                    {job.title}
                  </p>
                  <p className="text-xs text-[#415A50] truncate">
                    {job.companyName} · {job.city}
                  </p>
                  <p className="text-xs font-bold text-[#16A34A] tabular-nums">{job.salary}</p>
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(job.id)}
                  aria-label="Remover dos favoritos"
                  className="w-10 h-10 rounded-full bg-[#F3F7F4] hover:bg-red-50 text-[#647C72] hover:text-red-600 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => navigate('favorites')}
              className="w-full min-h-[46px] rounded-full bg-[#DCFCE7] text-[#0B3D2E] text-sm font-bold cursor-pointer"
            >
              Abrir lista completa de favoritos
            </button>
          </div>
        )}
      </div>
    );
  }

  // ---------- SUB-VIEW: NOTIFICATIONS ----------
  if (subView === 'notifications') {
    const toneMap = {
      green: 'bg-[#DCFCE7] text-[#16A34A]',
      amber: 'bg-amber-100 text-amber-700',
      red: 'bg-red-100 text-red-700',
      slate: 'bg-slate-100 text-slate-600',
    };

    return (
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-5 md:py-10 pb-8 space-y-5 app-screen-enter">
        {renderBackHeader('Notificações', 'Avisos reais e preferências')}

        <section className="bg-white rounded-3xl shadow-app-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#EDF3F0]">
            <h2 className="font-display text-base font-bold text-[#0A291F]">
              Atividade recente
            </h2>
          </div>
          {realNotifications.length === 0 ? (
            <div className="p-6 text-center space-y-2">
              <Bell className="w-7 h-7 text-[#16A34A] mx-auto" strokeWidth={1.8} />
              <p className="text-sm font-semibold text-[#0A291F]">Tudo tranquilo por aqui</p>
              <p className="text-xs text-[#647C72]">
                Quando você enviar candidaturas ou publicar vagas, as atualizações aparecerão aqui.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#EDF3F0]">
              {realNotifications.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={item.onClick}
                    className="w-full text-left p-4 sm:p-5 flex items-start gap-3 hover:bg-[#F7FBF8] transition-colors cursor-pointer"
                  >
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${toneMap[item.tone]}`}
                    >
                      {item.tone === 'amber' ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-sm font-bold text-[#0A291F]">{item.title}</p>
                      <p className="text-xs text-[#415A50] leading-relaxed">{item.body}</p>
                      {item.date && (
                        <p className="text-[11px] text-[#647C72] tabular-nums">
                          {formatRelativeDate(item.date)}
                        </p>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white rounded-3xl shadow-app-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#EDF3F0]">
            <h2 className="font-display text-base font-bold text-[#0A291F]">
              Preferências de alerta
            </h2>
          </div>
          <div className="divide-y divide-[#EDF3F0]">
            {(
              [
                {
                  key: 'jobAlerts',
                  title: 'Novas vagas na minha cidade',
                  desc: 'Destaque para oportunidades compatíveis com seu perfil.',
                },
                {
                  key: 'applicationUpdates',
                  title: 'Atualizações de candidaturas e vagas',
                  desc: 'Avisos sobre status pendente, aprovado ou encerrado.',
                },
                {
                  key: 'systemTips',
                  title: 'Dicas de segurança',
                  desc: 'Orientações contra golpes e vagas falsas.',
                },
              ] as const
            ).map((opt) => {
              const enabled = notifPrefs[opt.key];
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => updateNotifPref(opt.key)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0A291F]">{opt.title}</p>
                    <p className="text-xs text-[#647C72] mt-0.5">{opt.desc}</p>
                  </div>
                  <span
                    role="switch"
                    aria-checked={enabled}
                    className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 flex items-center ${
                      enabled ? 'bg-[#16A34A] justify-end' : 'bg-[#D1DDD6] justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // ---------- SUB-VIEW: FAQ ----------
  if (subView === 'faq') {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-5 md:py-10 pb-8 space-y-5 app-screen-enter">
        {renderBackHeader('Ajuda e perguntas frequentes', 'Tire suas dúvidas rapidamente')}

        <div className="bg-white rounded-3xl shadow-app-card divide-y divide-[#EDF3F0] overflow-hidden">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="text-sm font-bold text-[#0A291F]">{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#16A34A] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-4 sm:px-5 pb-4 sm:pb-5 text-sm text-[#415A50] leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {supportCard}
      </div>
    );
  }

  // ---------- SUB-VIEW: PRIVACY ----------
  if (subView === 'privacy') {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-5 md:py-10 pb-8 space-y-5 app-screen-enter">
        {renderBackHeader('Política de privacidade', 'LGPD · Proteção dos seus dados')}

        <article className="bg-white rounded-3xl shadow-app-card p-5 sm:p-7 space-y-4 text-sm text-[#415A50] leading-relaxed">
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-bold text-[#0A291F]">
              1. Dados coletados
            </h2>
            <p>
              Coletamos apenas os dados necessários para o funcionamento do aplicativo: nome, e-mail, telefone/WhatsApp, cidade, bairro e, para empresas, dados opcionais como CNPJ e ramo de atuação.
            </p>
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-bold text-[#0A291F]">
              2. Segurança e isolamento no Firebase
            </h2>
            <p>
              Os dados cadastrais autenticados são armazenados no Firebase Firestore com regras de acesso restritas. Nenhum usuário comum consegue consultar ou alterar os dados privados de outro usuário ou empresa — apenas o próprio titular e o administrador autorizado possuem acesso.
            </p>
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-bold text-[#0A291F]">
              3. Contato pelo WhatsApp
            </h2>
            <p>
              Quando você decide falar com uma empresa ou com o atendimento do VAGAS MUNDE, a conversa acontece diretamente no WhatsApp. O aplicativo não lê o conteúdo das suas mensagens privadas.
            </p>
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-bold text-[#0A291F]">
              4. Seus direitos (LGPD)
            </h2>
            <p>
              Você pode revisar e editar seus dados pessoais a qualquer momento na área Editar meus dados ou solicitar suporte e exclusão de conta diretamente pelo atendimento oficial no WhatsApp ({SUPPORT_PHONE_DISPLAY}).
            </p>
          </div>
        </article>
      </div>
    );
  }

  // ---------- SUB-VIEW: TERMS ----------
  if (subView === 'terms') {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-5 md:py-10 pb-8 space-y-5 app-screen-enter">
        {renderBackHeader('Termos de uso', 'Regras para candidatos e empresas')}

        <article className="bg-white rounded-3xl shadow-app-card p-5 sm:p-7 space-y-4 text-sm text-[#415A50] leading-relaxed">
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-bold text-[#0A291F]">
              1. Objetivo da plataforma
            </h2>
            <p>
              O VAGAS MUNDE conecta trabalhadores e empresas de forma direta, simples e segura. Não cobramos taxas de candidatos para se candidatar a qualquer oportunidade.
            </p>
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-bold text-[#0A291F]">
              2. Publicação de vagas por empresas
            </h2>
            <p>
              Toda empresa deve fornecer informações verdadeiras, salário ou faixa clara, local e contato real. Vagas novas entram com status PENDENTE e só aparecem publicamente após aprovação administrativa.
            </p>
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-bold text-[#0A291F]">
              3. Condutas proibidas
            </h2>
            <p>
              É estritamente proibido publicar vagas falsas, exigir pagamento antecipado, pedir senhas bancárias ou usar o aplicativo para golpes. Contas suspeitas são bloqueadas imediatamente pela moderação.
            </p>
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-bold text-[#0A291F]">
              4. Atendimento e atualizações
            </h2>
            <p>
              Estes termos podem ser atualizados para melhorar a segurança da comunidade. Em caso de dúvidas, utilize o atendimento oficial pelo WhatsApp ({SUPPORT_PHONE_DISPLAY}).
            </p>
          </div>
        </article>
      </div>
    );
  }

  // ---------- MAIN VIEW: CENTRAL DE CONTA E ATENDIMENTO ----------
  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-5 md:py-10 pb-8 space-y-5 app-screen-enter">
      {/* 1. Minha conta card */}
      <section className="bg-white rounded-3xl shadow-app-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#0B3D2E] text-white font-display text-2xl font-extrabold flex items-center justify-center shrink-0">
            {isLoggedIn ? accountInitials || 'VM' : <User className="w-7 h-7" />}
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <span className="inline-block text-[11px] font-bold text-[#16A34A] uppercase tracking-wider">
              {accountTypeLabel}
            </span>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#0A291F] truncate">
              {accountName}
            </h1>
            <p className="text-xs sm:text-sm text-[#415A50] truncate inline-flex items-center gap-1.5 max-w-full">
              <Mail className="w-3.5 h-3.5 text-[#647C72] shrink-0" />
              <span className="truncate">{accountEmail}</span>
            </p>
            {accountPhone && (
              <p className="text-xs text-[#647C72] tabular-nums inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                {formatPhoneDisplay(accountPhone)}
              </p>
            )}
          </div>
        </div>

        {!isLoggedIn ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigate('worker-auth')}
              className="min-h-[46px] px-5 rounded-full bg-[#0B3D2E] hover:bg-[#11513D] active:scale-[0.98] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <User className="w-4 h-4" />
              Entrar como trabalhador
            </button>
            <button
              type="button"
              onClick={() => navigate('company-auth')}
              className="min-h-[46px] px-5 rounded-full bg-[#DCFCE7] hover:bg-[#BBF7D0] active:scale-[0.98] text-[#0B3D2E] text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              Área de empresas
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={openEditProfile}
              className="min-h-[44px] px-4 rounded-full bg-[#DCFCE7] hover:bg-[#BBF7D0] active:scale-[0.98] text-[#0B3D2E] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <UserPen className="w-4 h-4" />
              Editar dados
            </button>
            <button
              type="button"
              onClick={() => navigate(currentCompany ? 'company-dashboard' : 'worker-profile')}
              className="min-h-[44px] px-4 rounded-full bg-[#F3F7F4] hover:bg-[#E7EFEA] active:scale-[0.98] text-[#0B3D2E] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              {currentCompany ? (
                <>
                  <Building2 className="w-4 h-4" />
                  Painel empresa
                </>
              ) : (
                <>
                  <User className="w-4 h-4" />
                  Meu perfil
                </>
              )}
            </button>
          </div>
        )}
      </section>

      {/* CENTRAL DE ATENDIMENTO — Highlighted WhatsApp Support Card */}
      {supportCard}

      {/* Account Management Menu */}
      <section className="space-y-2">
        <h2 className="px-2 text-xs font-bold uppercase tracking-wider text-[#647C72]">
          Minha conta
        </h2>
        <div className="bg-white rounded-3xl shadow-app-card divide-y divide-[#EDF3F0] overflow-hidden">
          <MenuRow
            icon={<UserPen className="w-5 h-5" />}
            label="Editar meus dados pessoais"
            sublabel="Nome, telefone, cidade e informações"
            onClick={openEditProfile}
          />
          <MenuRow
            icon={<Lock className="w-5 h-5" />}
            label="Alterar senha com segurança"
            sublabel={isGoogleOnly ? 'Gerenciada pela Conta Google' : 'Troque sua senha de acesso'}
            onClick={() => {
              setPwdMsg(null);
              setSubView('change-password');
            }}
          />
          <MenuRow
            icon={<Briefcase className="w-5 h-5" />}
            label="Minhas candidaturas"
            sublabel="Histórico de vagas contatadas"
            badge={applications.length}
            onClick={() => setSubView('applications')}
          />
          <MenuRow
            icon={<Heart className="w-5 h-5" />}
            label="Minhas vagas favoritas"
            sublabel="Vagas salvas para ver depois"
            badge={favorites.length}
            onClick={() => setSubView('favorites')}
          />
          <MenuRow
            icon={<Bell className="w-5 h-5" />}
            label="Notificações"
            sublabel="Atualizações e preferências"
            badge={realNotifications.length}
            onClick={() => setSubView('notifications')}
          />
        </div>
      </section>

      {/* Help & Legal Menu */}
      <section className="space-y-2">
        <h2 className="px-2 text-xs font-bold uppercase tracking-wider text-[#647C72]">
          Ajuda e legal
        </h2>
        <div className="bg-white rounded-3xl shadow-app-card divide-y divide-[#EDF3F0] overflow-hidden">
          <MenuRow
            icon={<HelpCircle className="w-5 h-5" />}
            label="Ajuda e perguntas frequentes"
            sublabel="Dúvidas sobre uso e segurança"
            onClick={() => setSubView('faq')}
          />
          <MenuRow
            icon={<Shield className="w-5 h-5" />}
            label="Política de privacidade"
            sublabel="Como protegemos seus dados (LGPD)"
            onClick={() => setSubView('privacy')}
          />
          <MenuRow
            icon={<FileText className="w-5 h-5" />}
            label="Termos de uso"
            sublabel="Regras da plataforma VAGAS MUNDE"
            onClick={() => setSubView('terms')}
          />
        </div>
      </section>

      {/* Logout button with inline confirmation */}
      {isLoggedIn && (
        <section className="pt-1">
          {!confirmLogout ? (
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              className="w-full min-h-[50px] px-6 rounded-full bg-white hover:bg-red-50 text-red-700 font-bold text-sm shadow-app-card inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.98] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sair da conta
            </button>
          ) : (
            <div className="bg-white rounded-3xl shadow-app-card border border-red-200 p-4 space-y-3">
              <p className="text-sm font-bold text-[#0A291F] text-center">
                Deseja realmente sair da sua conta?
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmLogout(false)}
                  className="min-h-[44px] rounded-full bg-[#F3F7F4] text-[#415A50] text-sm font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setConfirmLogout(false);
                    await logout();
                  }}
                  className="min-h-[44px] rounded-full bg-red-600 hover:bg-red-700 text-white text-sm font-bold cursor-pointer"
                >
                  Sair agora
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

interface MenuRowProps {
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  badge?: number;
  onClick: () => void;
}

const MenuRow: React.FC<MenuRowProps> = ({ icon, label, sublabel, badge, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full min-h-[62px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F7FBF8] active:bg-[#ECFDF3] transition-colors cursor-pointer"
  >
    <div className="flex items-center gap-3.5 min-w-0">
      <span className="w-10 h-10 rounded-2xl bg-[#ECFDF3] text-[#0B3D2E] flex items-center justify-center shrink-0">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-bold text-[#0A291F] truncate">{label}</p>
        {sublabel && <p className="text-xs text-[#647C72] truncate mt-0.5">{sublabel}</p>}
      </div>
    </div>
    <div className="flex items-center gap-2 shrink-0">
      {badge && badge > 0 ? (
        <span className="min-w-[24px] h-6 px-2 rounded-full bg-[#DCFCE7] text-[#0B3D2E] text-xs font-extrabold flex items-center justify-center tabular-nums">
          {badge > 99 ? '99+' : badge}
        </span>
      ) : null}
      <ChevronRight className="w-5 h-5 text-[#94A89E]" />
    </div>
  </button>
);

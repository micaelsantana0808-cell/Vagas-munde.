import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { Building2, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APP_IMAGES } from '../data/seedData';
import { auth, googleProvider } from '../lib/firebase';
import { BrandImage } from './BrandImage';

export const CompanyAuthView: React.FC = () => {
  const { registerCompany, loginCompany, loginCompanyWithGoogle, navigate } = useApp();
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(auth.currentUser);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [name, setName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [sector, setSector] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('SP');
  const [neighborhood, setNeighborhood] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setAuthUser(u);
      if (u?.email && !email) {
        setEmail(u.email);
      }
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConnectGoogle = async () => {
    setError('');
    setSuccessMsg('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      setAuthUser(cred.user);
      if (cred.user.email) {
        setEmail(cred.user.email);
      }
      setSuccessMsg(`Conta Google conectada: ${cred.user.email}. Agora conclua o cadastro.`);
    } catch {
      setError('Não foi possível conectar sua conta Google. Verifique se pop-ups estão permitidos.');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!loginEmail.trim() || !loginPassword) {
      setError('Informe o e-mail e a senha da empresa.');
      return;
    }
    const res = loginCompany(loginEmail, loginPassword);
    if (!res.ok) {
      setError(res.error ?? 'Não foi possível acessar o painel.');
      return;
    }
    navigate('company-dashboard');
  };

  const handleGoogleLogin = async () => {
    setError('');
    setSuccessMsg('');
    setSaving(true);
    const res = await loginCompanyWithGoogle();
    setSaving(false);
    if (!res.ok) {
      setError(res.error ?? 'Não foi possível entrar com o Google.');
      return;
    }
    navigate('company-dashboard');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!name.trim() || !email.trim() || !whatsapp.trim() || !city.trim()) {
      setError('Preencha nome da empresa, e-mail, WhatsApp/telefone e cidade.');
      return;
    }
    if (password && password.length < 4) {
      setError('A senha precisa ter pelo menos 4 caracteres.');
      return;
    }

    setSaving(true);
    const res = await registerCompany({
      name: name.trim(),
      cnpj: cnpj.trim(),
      sector: sector.trim() || 'Comércio e Serviços',
      city: city.trim(),
      state: state.trim().toUpperCase().slice(0, 2) || 'BR',
      neighborhood: neighborhood.trim() || 'Centro',
      whatsapp: whatsapp.trim(),
      email: email.trim(),
      password: password || '',
      description: description.trim(),
    });
    setSaving(false);

    if (!res.ok) {
      setError(res.error ?? 'Não foi possível cadastrar a empresa no Firestore.');
      return;
    }

    setSuccessMsg(
      res.isUpdate
        ? 'Cadastro da empresa atualizado no Firebase Firestore com sucesso!'
        : 'Empresa cadastrada e salva no Firebase Firestore com sucesso!',
    );
    window.setTimeout(() => {
      navigate('company-dashboard');
    }, 900);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-8 md:pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left editorial column (compact on mobile, rich on desktop) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="hidden lg:block rounded-3xl overflow-hidden shadow-app-card h-56">
            <BrandImage
              src={APP_IMAGES.companyBanner}
              alt="Empresária recebendo candidato para entrevista"
              className="w-full h-full object-cover"
              fallbackTitle="Empresas VAGAS MUNDE"
            />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16A34A]">
              <Building2 className="w-4 h-4" />
              <span>Cadastro de empresas</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A291F] leading-tight">
              Publique vagas e contrate no seu bairro
            </h1>
            <p className="text-xs sm:text-sm text-[#415A50] leading-relaxed">
              Divulgue suas oportunidades e receba mensagens de candidatos diretamente no WhatsApp.
            </p>
          </div>

          <ul className="hidden lg:block space-y-2.5 text-sm text-[#415A50]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              <span>Publicação rápida com salário, horário e benefícios.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              <span>Sinalize vagas abertas para quem busca primeiro emprego.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              <span>Acompanhe aprovação, edite ou encerre quando preencher.</span>
            </li>
          </ul>
        </div>

        {/* Form column */}
        <div className="lg:col-span-7 bg-white rounded-3xl shadow-app-card p-5 sm:p-7 space-y-5">
          <div className="grid grid-cols-2 p-1 bg-[#F3F7F4] rounded-full">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`min-h-[44px] text-sm font-bold rounded-full transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#0B3D2E] text-white shadow-sm'
                  : 'text-[#415A50] hover:text-[#0B3D2E]'
              }`}
            >
              Cadastrar empresa
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`min-h-[44px] text-sm font-bold rounded-full transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#0B3D2E] text-white shadow-sm'
                  : 'text-[#415A50] hover:text-[#0B3D2E]'
              }`}
            >
              Acessar painel
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-[#ECFDF3] border border-[#86EFAC] text-sm text-[#0B3D2E] font-medium flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'login' ? (
            <div className="space-y-5">
              <button
                type="button"
                disabled={saving}
                onClick={handleGoogleLogin}
                className="w-full min-h-[48px] px-4 bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-sm font-bold rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                Entrar com conta Google da empresa
              </button>

              <div className="relative flex items-center">
                <div className="flex-1 border-t border-[#DCE7E1]" />
                <span className="px-3 text-xs text-[#647C72]">ou acesso local salvo neste navegador</span>
                <div className="flex-1 border-t border-[#DCE7E1]" />
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">
                    E-mail da empresa
                  </label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="rh@suaempresa.com.br"
                    required
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">Senha</label>
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    required
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[48px] bg-[#0B3D2E] hover:bg-[#11513D] text-white text-sm font-bold rounded-xl cursor-pointer transition-colors"
                >
                  Entrar no painel da empresa
                </button>
              </form>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              {/* Authentication bar for Firestore security */}
              <div className="rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                {authUser ? (
                  <>
                    <span className="text-[#0B3D2E]">
                      Conectado com Google: <strong>{authUser.email}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => signOut(auth)}
                      className="text-[#647C72] hover:text-[#0B3D2E] font-semibold cursor-pointer self-start sm:self-auto"
                    >
                      Trocar conta
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-[#415A50]">
                      Para salvar no banco de dados com segurança, conecte sua conta Google.
                    </span>
                    <button
                      type="button"
                      onClick={handleConnectGoogle}
                      className="min-h-[34px] px-3 py-1 rounded-lg bg-[#0B3D2E] text-white font-semibold cursor-pointer whitespace-nowrap self-start sm:self-auto"
                    >
                      Conectar Google
                    </button>
                  </>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">
                    Nome da empresa *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Padaria Pão Dourado"
                    required
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">
                    CNPJ (opcional)
                  </label>
                  <input
                    type="text"
                    value={cnpj}
                    onChange={(e) => setCnpj(e.target.value)}
                    placeholder="00.000.000/0001-00"
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">
                    Ramo de atuação
                  </label>
                  <input
                    type="text"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    placeholder="Ex: Alimentação, Loja, Clínica"
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">Cidade *</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex: Curitiba"
                    required
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-sm font-semibold text-[#0A291F] block">Bairro</label>
                    <input
                      type="text"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Ex: Batel"
                      className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-[#0A291F] block">UF</label>
                    <input
                      type="text"
                      maxLength={2}
                      value={state}
                      onChange={(e) => setState(e.target.value.toUpperCase())}
                      placeholder="PR"
                      className="w-full min-h-[46px] px-3 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-center uppercase focus:outline-none focus:border-[#16A34A] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">
                    WhatsApp para candidatos *
                  </label>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="(41) 99999-9999"
                    required
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">
                    E-mail de acesso *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contato@empresa.com.br"
                    required
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">
                    Sobre a empresa
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Conte brevemente o que sua empresa faz..."
                    className="w-full p-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">
                    Senha local (opcional)
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 4 caracteres (opcional ao usar conta Google)"
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[50px] bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] disabled:opacity-65 text-white text-sm font-bold rounded-full cursor-pointer transition-all inline-flex items-center justify-center gap-2"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {saving
                  ? 'Salvando empresa no banco de dados...'
                  : 'Cadastrar empresa e publicar vagas'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

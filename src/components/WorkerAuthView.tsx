import React, { useState } from 'react';
import { Building2, CheckCircle2, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WorkerAccount } from '../types';

export const WorkerAuthView: React.FC = () => {
  const { registerWorker, loginWorker, navigate } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('SP');
  const [neighborhood, setNeighborhood] = useState('');
  const [desiredRole, setDesiredRole] = useState('');
  const [experienceLevel, setExperienceLevel] =
    useState<WorkerAccount['experienceLevel']>('sem-experiencia');
  const [availability, setAvailability] = useState<WorkerAccount['availability']>('Imediata');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!loginEmail.trim() || !loginPassword) {
      setError('Preencha seu e-mail e sua senha.');
      return;
    }
    const res = loginWorker(loginEmail, loginPassword);
    if (!res.ok) {
      setError(res.error ?? 'Não foi possível entrar.');
      return;
    }
    navigate('worker-profile');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !password || !phone.trim() || !city.trim()) {
      setError('Preencha os campos obrigatórios: nome, e-mail, senha, WhatsApp e cidade.');
      return;
    }
    if (password.length < 4) {
      setError('Escolha uma senha com pelo menos 4 caracteres.');
      return;
    }

    const res = registerWorker({
      name: name.trim(),
      email: email.trim(),
      password,
      phone: phone.trim(),
      city: city.trim(),
      state: state.trim().toUpperCase().slice(0, 2) || 'BR',
      neighborhood: neighborhood.trim() || 'Centro',
      desiredRole: desiredRole.trim() || 'Qualquer área / Primeiro emprego',
      experienceLevel,
      bio: '',
      skills: [],
      availability,
      education: 'Ensino médio completo',
    });

    if (!res.ok) {
      setError(res.error ?? 'Não foi possível concluir seu cadastro.');
      return;
    }
    navigate('worker-profile');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-5 md:py-10 pb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left info panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex lg:flex-col items-center lg:items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#0B3D2E] flex items-center justify-center shrink-0">
              <User className="w-6 h-6" strokeWidth={2} />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A291F] leading-tight">
                Área do trabalhador
              </h1>
              <p className="text-xs sm:text-sm text-[#415A50] mt-1 lg:hidden">
                Salve vagas e candidate-se mais rápido pelo WhatsApp.
              </p>
            </div>
          </div>
          <p className="hidden lg:block text-sm sm:text-base text-[#415A50] leading-relaxed">
            Entre na sua conta ou crie seu perfil gratuito para organizar candidaturas, salvar vagas favoritas e se apresentar mais rápido pelo WhatsApp.
          </p>

          <ul className="hidden lg:block space-y-3 pt-2 text-sm text-[#415A50]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              <span>Seu nome já vai preenchido na mensagem do WhatsApp.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              <span>Acompanhe seu histórico de vagas enviadas.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              <span>Destaque se busca primeiro emprego ou já tem experiência.</span>
            </li>
          </ul>

          <div className="hidden lg:block pt-5 border-t border-[#DCE7E1]">
            <p className="text-xs text-[#647C72] mb-2">Você representa uma empresa?</p>
            <button
              type="button"
              onClick={() => navigate('company-auth')}
              className="min-h-[44px] px-5 py-2 bg-white hover:bg-[#ECFDF3] border border-[#DCE7E1] text-[#0B3D2E] text-sm font-semibold rounded-full inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              Ir para cadastro de empresas
            </button>
          </div>
        </div>

        {/* Form card */}
        <div className="lg:col-span-7 bg-white rounded-3xl shadow-app-card p-5 sm:p-8 space-y-5">
          {/* Segmented mode switch */}
          <div className="grid grid-cols-2 p-1 bg-[#F3F7F4] rounded-full">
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
              Entrar
            </button>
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
              Criar conta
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

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-[#0A291F] block">E-mail</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="seuemail@exemplo.com"
                  required
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] focus:outline-none focus:border-[#16A34A] focus:bg-white"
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
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[50px] bg-[#0B3D2E] hover:bg-[#11513D] active:scale-[0.98] text-white text-sm font-bold rounded-full transition-all cursor-pointer"
              >
                Entrar na minha conta
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">
                    Nome completo *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Maria Clara Santos"
                    required
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">E-mail *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="maria@email.com"
                    required
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">WhatsApp *</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(11) 99999-9999"
                    required
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">Cidade *</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex: São Paulo"
                    required
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-sm font-semibold text-[#0A291F] block">Bairro</label>
                    <input
                      type="text"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Ex: Centro"
                      className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-[#0A291F] block">UF</label>
                    <input
                      type="text"
                      maxLength={2}
                      value={state}
                      onChange={(e) => setState(e.target.value.toUpperCase())}
                      placeholder="SP"
                      className="w-full min-h-[46px] px-3 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] text-center uppercase focus:outline-none focus:border-[#16A34A] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">
                    Qual vaga você procura?
                  </label>
                  <input
                    type="text"
                    value={desiredRole}
                    onChange={(e) => setDesiredRole(e.target.value)}
                    placeholder="Ex: Atendente, Caixa, Auxiliar de Estoque"
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">Experiência</label>
                  <select
                    value={experienceLevel}
                    onChange={(e) =>
                      setExperienceLevel(e.target.value as WorkerAccount['experienceLevel'])
                    }
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  >
                    <option value="sem-experiencia">Sem experiência (1º emprego)</option>
                    <option value="iniciante">Pouca experiência (até 1 ano)</option>
                    <option value="experiente">Tenho experiência (+1 ano)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">
                    Disponibilidade
                  </label>
                  <select
                    value={availability}
                    onChange={(e) =>
                      setAvailability(e.target.value as WorkerAccount['availability'])
                    }
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  >
                    <option value="Imediata">Imediata</option>
                    <option value="Integral">Período integral</option>
                    <option value="Manhã">Manhã</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Noite">Noite</option>
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-sm font-semibold text-[#0A291F] block">
                    Crie uma senha *
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 4 caracteres"
                    required
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[50px] bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white text-sm font-bold rounded-full transition-all cursor-pointer"
              >
                Concluir cadastro
              </button>
              <p className="text-xs text-[#647C72] text-center">
                Seus dados ficam salvos localmente neste navegador.
              </p>
            </form>
          )}
        </div>

        {/* Mobile shortcut to company auth */}
        <div className="lg:hidden bg-white rounded-3xl shadow-app-card p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#0A291F]">Você é empresa?</p>
            <p className="text-xs text-[#647C72]">Publique vagas pelo aplicativo.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('company-auth')}
            className="min-h-[42px] px-4 bg-[#ECFDF3] hover:bg-[#DCFCE7] active:scale-[0.98] text-[#0B3D2E] text-xs font-bold rounded-full inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-all"
          >
            <Building2 className="w-4 h-4" />
            Entrar
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  Check,
  Headphones,
  Heart,
  LogOut,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WorkerAccount } from '../types';
import { formatPhoneDisplay, formatRelativeDate } from '../data/seedData';

const EXPERIENCE_LABEL: Record<WorkerAccount['experienceLevel'], string> = {
  'sem-experiencia': 'Sem experiência (Primeiro emprego)',
  iniciante: 'Pouca experiência (até 1 ano)',
  experiente: 'Com experiência (+1 ano)',
};

export const WorkerProfileView: React.FC = () => {
  const {
    currentWorker,
    updateWorkerProfile,
    logout,
    navigate,
    favorites,
    applications,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [skillInput, setSkillInput] = useState('');

  const [name, setName] = useState(currentWorker?.name ?? '');
  const [phone, setPhone] = useState(currentWorker?.phone ?? '');
  const [city, setCity] = useState(currentWorker?.city ?? '');
  const [state, setState] = useState(currentWorker?.state ?? '');
  const [neighborhood, setNeighborhood] = useState(currentWorker?.neighborhood ?? '');
  const [desiredRole, setDesiredRole] = useState(currentWorker?.desiredRole ?? '');
  const [education, setEducation] = useState(currentWorker?.education ?? '');
  const [bio, setBio] = useState(currentWorker?.bio ?? '');
  const [experienceLevel, setExperienceLevel] = useState<WorkerAccount['experienceLevel']>(
    currentWorker?.experienceLevel ?? 'sem-experiencia',
  );
  const [availability, setAvailability] = useState<WorkerAccount['availability']>(
    currentWorker?.availability ?? 'Imediata',
  );

  if (!currentWorker) {
    return (
      <div className="max-w-xl mx-auto px-4 md:px-8 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#0A291F]">
          Entre para ver seu perfil
        </h1>
        <p className="text-sm text-[#415A50]">
          Crie sua conta gratuita de trabalhador para editar seus dados e acompanhar suas candidaturas.
        </p>
        <button
          type="button"
          onClick={() => navigate('worker-auth')}
          className="min-h-[48px] px-7 py-2.5 bg-[#0B3D2E] active:scale-[0.98] text-white text-sm font-bold rounded-full cursor-pointer transition-all"
        >
          Entrar ou criar conta
        </button>
      </div>
    );
  }

  const initials = currentWorker.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateWorkerProfile({
      name: name.trim() || currentWorker.name,
      phone: phone.trim() || currentWorker.phone,
      city: city.trim() || currentWorker.city,
      state: state.trim().toUpperCase().slice(0, 2) || currentWorker.state,
      neighborhood: neighborhood.trim() || currentWorker.neighborhood,
      desiredRole: desiredRole.trim() || currentWorker.desiredRole,
      education: education.trim(),
      bio: bio.trim(),
      experienceLevel,
      availability,
    });
    setEditing(false);
  };

  const handleAddSkill = () => {
    const clean = skillInput.trim();
    if (!clean || currentWorker.skills.includes(clean)) return;
    updateWorkerProfile({ skills: [...currentWorker.skills, clean] });
    setSkillInput('');
  };

  const handleRemoveSkill = (skill: string) => {
    updateWorkerProfile({ skills: currentWorker.skills.filter((s) => s !== skill) });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-5 md:py-10 pb-8 space-y-5">
      {/* Top profile header */}
      <section className="bg-white rounded-3xl shadow-app-card p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#0B3D2E] text-white font-display text-2xl font-extrabold flex items-center justify-center shrink-0">
            {initials || 'VM'}
          </div>
          <div className="space-y-1 min-w-0">
            <h1 className="font-display text-xl sm:text-3xl font-extrabold text-[#0A291F] truncate">
              {currentWorker.name}
            </h1>
            <p className="text-sm font-medium text-[#16A34A]">{currentWorker.desiredRole}</p>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#647C72]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {currentWorker.neighborhood}, {currentWorker.city} - {currentWorker.state}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Phone className="w-3.5 h-3.5" />
                {formatPhoneDisplay(currentWorker.phone)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setName(currentWorker.name);
              setPhone(currentWorker.phone);
              setCity(currentWorker.city);
              setState(currentWorker.state);
              setNeighborhood(currentWorker.neighborhood);
              setDesiredRole(currentWorker.desiredRole);
              setEducation(currentWorker.education);
              setBio(currentWorker.bio);
              setExperienceLevel(currentWorker.experienceLevel);
              setAvailability(currentWorker.availability);
              setEditing((prev) => !prev);
            }}
            className="min-h-[44px] px-5 py-2 bg-[#DCFCE7] hover:bg-[#BBF7D0] active:scale-[0.98] text-[#0B3D2E] text-sm font-bold rounded-full inline-flex items-center gap-2 transition-all cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
            {editing ? 'Fechar edição' : 'Editar perfil'}
          </button>
          <button
            type="button"
            onClick={() => navigate('account-center')}
            className="min-h-[44px] px-5 py-2 bg-[#ECFDF3] hover:bg-[#DCFCE7] active:scale-[0.98] text-[#0B3D2E] text-sm font-bold rounded-full inline-flex items-center gap-2 transition-all cursor-pointer"
          >
            <Headphones className="w-4 h-4 text-[#16A34A]" />
            Conta e Ajuda
          </button>
          <button
            type="button"
            onClick={logout}
            className="min-h-[44px] px-5 py-2 bg-[#F3F7F4] hover:bg-[#E7EFEA] active:scale-[0.98] text-[#415A50] text-sm font-semibold rounded-full inline-flex items-center gap-2 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </section>

      {/* Compact stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => navigate('favorites')}
          className="text-left bg-white rounded-3xl shadow-app-card hover:shadow-app-card-hover active:scale-[0.98] p-4 sm:p-5 transition-all cursor-pointer"
        >
          <p className="text-xs text-[#647C72] flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-[#16A34A]" />
            Vagas favoritas
          </p>
          <p className="font-display text-2xl font-bold text-[#0A291F] mt-1 tabular-nums">
            {favorites.length}
          </p>
        </button>
        <div className="bg-white rounded-3xl shadow-app-card p-4 sm:p-5">
          <p className="text-xs text-[#647C72] flex items-center gap-1.5">
            <MessageCircle className="w-3.5 h-3.5 text-[#16A34A]" />
            Contatos no WhatsApp
          </p>
          <p className="font-display text-2xl font-bold text-[#0A291F] mt-1 tabular-nums">
            {applications.length}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1 bg-white rounded-3xl shadow-app-card p-4 sm:p-5">
          <p className="text-xs text-[#647C72]">Disponibilidade</p>
          <p className="font-display text-xl font-bold text-[#0B3D2E] mt-1">
            {currentWorker.availability}
          </p>
        </div>
      </div>

      {/* Edit form */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-3xl shadow-app-card p-5 sm:p-8 space-y-5"
        >
          <h2 className="font-display text-xl font-bold text-[#0A291F]">
            Atualizar informações
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-[#0A291F] block">Nome completo</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-[#0A291F] block">WhatsApp</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-[#0A291F] block">Cidade</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 space-y-1.5">
                <label className="text-sm font-semibold text-[#0A291F] block">Bairro</label>
                <input
                  type="text"
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-[#0A291F] block">UF</label>
                <input
                  type="text"
                  maxLength={2}
                  value={state}
                  onChange={(e) => setState(e.target.value.toUpperCase())}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-center uppercase focus:outline-none focus:border-[#16A34A] focus:bg-white"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-[#0A291F] block">Cargo desejado</label>
              <input
                type="text"
                value={desiredRole}
                onChange={(e) => setDesiredRole(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-[#0A291F] block">Escolaridade</label>
              <input
                type="text"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="Ex: Ensino médio completo"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-[#0A291F] block">Experiência</label>
              <select
                value={experienceLevel}
                onChange={(e) =>
                  setExperienceLevel(e.target.value as WorkerAccount['experienceLevel'])
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
              >
                <option value="sem-experiencia">Sem experiência (1º emprego)</option>
                <option value="iniciante">Pouca experiência (até 1 ano)</option>
                <option value="experiente">Com experiência (+1 ano)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-[#0A291F] block">Disponibilidade</label>
              <select
                value={availability}
                onChange={(e) =>
                  setAvailability(e.target.value as WorkerAccount['availability'])
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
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
                Sobre você (apresentação curta)
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Conte um pouco sobre seus pontos fortes, cursos ou disponibilidade..."
                className="w-full p-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="submit"
              className="min-h-[46px] px-6 py-2 bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white text-sm font-bold rounded-full inline-flex items-center gap-2 cursor-pointer transition-all"
            >
              <Check className="w-4 h-4" />
              Salvar alterações
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="min-h-[46px] px-5 py-2 bg-[#F3F7F4] text-[#415A50] text-sm font-semibold rounded-full cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Details & Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-3xl shadow-app-card p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#0A291F]">Resumo profissional</h2>
            <p className="text-sm text-[#415A50] leading-relaxed">
              {currentWorker.bio ||
                'Adicione uma apresentação curta clicando em "Editar perfil" para se destacar ao entrar em contato com empresas.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#EDF3F0] text-sm">
            <div>
              <p className="text-xs text-[#647C72]">Nível de experiência</p>
              <p className="font-semibold text-[#0A291F] mt-0.5">
                {EXPERIENCE_LABEL[currentWorker.experienceLevel]}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#647C72]">Escolaridade</p>
              <p className="font-semibold text-[#0A291F] mt-0.5">
                {currentWorker.education || 'Não informada'}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EDF3F0] space-y-3">
            <h3 className="text-sm font-semibold text-[#0A291F]">Habilidades</h3>
            <div className="flex flex-wrap gap-2">
              {currentWorker.skills.length === 0 ? (
                <p className="text-xs text-[#647C72]">
                  Nenhuma habilidade adicionada ainda (ex: atendimento, caixa, pontualidade).
                </p>
              ) : (
                currentWorker.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ECFDF3] text-[#0B3D2E] text-xs font-semibold"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Remover ${skill}`}
                      className="text-[#415A50] hover:text-[#0B3D2E] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Adicionar habilidade..."
                className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="min-h-[44px] px-5 rounded-full bg-[#0B3D2E] hover:bg-[#11513D] active:scale-[0.98] text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-all"
              >
                <Plus className="w-4 h-4" />
                Incluir
              </button>
            </div>
          </div>
        </div>

        {/* Recent WhatsApp contacts */}
        <div className="lg:col-span-5 bg-white rounded-3xl shadow-app-card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0A291F]">
            Candidaturas recentes
          </h2>
          {applications.length === 0 ? (
            <div className="space-y-3 py-3">
              <p className="text-sm text-[#415A50] leading-relaxed">
                Quando você clicar em "WhatsApp" em alguma vaga, ela ficará registrada aqui para facilitar seu controle.
              </p>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="min-h-[44px] px-5 py-2 bg-[#DCFCE7] text-[#0B3D2E] text-sm font-bold rounded-full cursor-pointer"
              >
                Buscar vagas agora
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#EDF3F0]">
              {applications.slice(0, 6).map((app) => (
                <li key={app.id} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => navigate('job-detail', { jobId: app.jobId })}
                    className="w-full text-left hover:opacity-80 cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-[#0A291F]">{app.jobTitle}</p>
                    <p className="text-xs text-[#647C72] mt-0.5 tabular-nums">
                      {app.companyName} · Enviado {formatRelativeDate(app.appliedAt).toLowerCase()}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

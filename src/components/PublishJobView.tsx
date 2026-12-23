import React, { useState } from 'react';
import { Check, CheckCircle2, ChevronLeft, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/seedData';
import { CategoryId, ContractType, WorkModel } from '../types';

export const PublishJobView: React.FC = () => {
  const { currentCompany, editingJob, publishJob, updateJob, navigate } = useApp();

  const [title, setTitle] = useState(editingJob?.title ?? '');
  const [category, setCategory] = useState<Exclude<CategoryId, 'todas'>>(
    editingJob?.category ?? 'atendimento',
  );
  const [city, setCity] = useState(editingJob?.city ?? currentCompany?.city ?? '');
  const [state, setState] = useState(editingJob?.state ?? currentCompany?.state ?? 'SP');
  const [neighborhood, setNeighborhood] = useState(
    editingJob?.neighborhood ?? currentCompany?.neighborhood ?? '',
  );
  const [salary, setSalary] = useState(editingJob?.salary ?? '');
  const [contractType, setContractType] = useState<ContractType>(
    editingJob?.contractType ?? 'CLT',
  );
  const [workModel, setWorkModel] = useState<WorkModel>(editingJob?.workModel ?? 'Presencial');
  const [schedule, setSchedule] = useState(editingJob?.schedule ?? '');
  const [noExperience, setNoExperience] = useState(editingJob?.noExperience ?? true);
  const [whatsapp, setWhatsapp] = useState(editingJob?.whatsapp ?? currentCompany?.whatsapp ?? '');
  const [description, setDescription] = useState(editingJob?.description ?? '');
  const [requirementsText, setRequirementsText] = useState(
    editingJob?.requirements.join('\n') ?? '',
  );
  const [benefitsText, setBenefitsText] = useState(editingJob?.benefits.join('\n') ?? '');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [saving, setSaving] = useState(false);

  if (!currentCompany) {
    return (
      <div className="max-w-xl mx-auto px-4 md:px-8 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#0A291F]">
          Entre como empresa para publicar uma vaga
        </h1>
        <p className="text-sm text-[#415A50]">
          Primeiro cadastre sua empresa ou acesse seu painel existente.
        </p>
        <button
          type="button"
          onClick={() => navigate('company-auth')}
          className="min-h-[46px] px-6 py-2.5 bg-[#0B3D2E] text-white text-sm font-semibold rounded-xl cursor-pointer"
        >
          Cadastrar ou entrar
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!title.trim() || !city.trim() || !neighborhood.trim() || !whatsapp.trim() || !description.trim()) {
      setError('Preencha nome do cargo, cidade, bairro, telefone/WhatsApp e descrição da oportunidade.');
      return;
    }
    if (title.trim().length < 2) {
      setError('Informe um nome de cargo válido (mínimo 2 caracteres).');
      return;
    }

    const requirements = requirementsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const benefits = benefitsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      category,
      city: city.trim(),
      state: state.trim().toUpperCase().slice(0, 2) || 'BR',
      neighborhood: neighborhood.trim(),
      salary: salary.trim() || 'A combinar',
      contractType,
      workModel,
      schedule: schedule.trim() || 'Horário comercial',
      noExperience,
      whatsapp: whatsapp.trim(),
      description: description.trim(),
      requirements: requirements.length
        ? requirements
        : noExperience
          ? ['Não exigimos experiência anterior', 'Vontade de aprender']
          : ['Experiência na função'],
      benefits,
    };

    setSaving(true);
    const res = editingJob
      ? await updateJob(editingJob.id, { ...payload, companyName: currentCompany.name })
      : await publishJob(payload);
    setSaving(false);

    if (!res.ok) {
      setError(res.error ?? 'Não foi possível enviar a vaga para o banco de dados.');
      return;
    }

    setSuccessMsg(
      editingJob
        ? 'Vaga atualizada no Firestore com status PENDENTE até nova aprovação!'
        : 'Vaga enviada para análise no Firestore com status PENDENTE!',
    );
    window.setTimeout(() => {
      navigate('company-dashboard');
    }, 900);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-8 md:pb-12 space-y-4">
      <button
        type="button"
        onClick={() => navigate('company-dashboard')}
        className="hidden md:inline-flex items-center gap-1.5 text-sm font-semibold text-[#415A50] hover:text-[#0B3D2E] cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
        Voltar ao painel da empresa
      </button>

      <div className="space-y-1">
        <p className="text-xs font-bold text-[#16A34A]">
          Empresa responsável: {currentCompany.name}
        </p>
        <h1 className="hidden md:block font-display text-3xl font-extrabold text-[#0A291F]">
          {editingJob ? 'Editar vaga' : 'Publicar nova vaga'}
        </h1>
        <p className="text-xs sm:text-sm text-[#415A50] leading-relaxed">
          Toda vaga publicada ou editada entra com status{' '}
          <strong className="text-[#0A291F]">PENDENTE</strong> até aprovação do administrador.
        </p>
      </div>

      <div className="rounded-3xl bg-[#ECFDF3] px-4 py-3 text-xs text-[#0B3D2E]">
        Vinculada oficialmente a <strong>{currentCompany.name}</strong> ({currentCompany.city} -{' '}
        {currentCompany.state}).
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl shadow-app-card p-5 sm:p-7 space-y-5"
      >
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 space-y-1.5">
            <label className="text-sm font-semibold text-[#0A291F] block">
              Nome do cargo *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Atendente de Loja, Auxiliar de Cozinha"
              required
              minLength={2}
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-[#0A291F] block">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Exclude<CategoryId, 'todas'>)}
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-[#0A291F] block">Salário</label>
            <input
              type="text"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              placeholder="Ex: R$ 1.950 ou A combinar"
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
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
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2 space-y-1.5">
              <label className="text-sm font-semibold text-[#0A291F] block">Bairro *</label>
              <input
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="Ex: Pinheiros"
                required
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
                placeholder="SP"
                className="w-full min-h-[46px] px-3 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-center uppercase focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-[#0A291F] block">Tipo de contratação</label>
            <select
              value={contractType}
              onChange={(e) => setContractType(e.target.value as ContractType)}
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
            >
              <option value="CLT">CLT</option>
              <option value="Temporário">Temporário</option>
              <option value="Estágio">Estágio</option>
              <option value="Jovem Aprendiz">Jovem Aprendiz</option>
              <option value="Freelancer">Freelancer</option>
              <option value="PJ">PJ</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-[#0A291F] block">Modelo de trabalho</label>
            <select
              value={workModel}
              onChange={(e) => setWorkModel(e.target.value as WorkModel)}
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
            >
              <option value="Presencial">Presencial</option>
              <option value="Híbrido">Híbrido</option>
              <option value="Remoto">Remoto</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-[#0A291F] block">Horário de trabalho</label>
            <input
              type="text"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              placeholder="Ex: Seg a sex · 08h às 17h"
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-[#0A291F] block">
              Telefone ou WhatsApp para contato *
            </label>
            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="(11) 99999-9999"
              required
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
          </div>

          {/* Toggle sem experiência */}
          <div className="sm:col-span-2">
            <button
              type="button"
              onClick={() => setNoExperience((prev) => !prev)}
              aria-pressed={noExperience}
              className={`w-full min-h-[54px] px-4 py-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                noExperience
                  ? 'bg-[#ECFDF3] border-[#86EFAC] text-[#0B3D2E]'
                  : 'bg-[#F6F9F7] border-[#DCE7E1] text-[#415A50]'
              }`}
            >
              <div>
                <p className="text-sm font-bold">Aceita pessoas sem experiência</p>
                <p className="text-xs opacity-80">
                  Marque para destacar esta vaga na seção de primeiro emprego.
                </p>
              </div>
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                  noExperience
                    ? 'bg-[#16A34A] border-[#16A34A] text-white'
                    : 'bg-white border-[#DCE7E1]'
                }`}
              >
                {noExperience && <Check className="w-4 h-4" strokeWidth={2.8} />}
              </span>
            </button>
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <label className="text-sm font-semibold text-[#0A291F] block">
              Descrição da oportunidade *
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explique as atividades do dia a dia, ambiente de trabalho e oportunidades..."
              required
              className="w-full p-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-[#0A291F] block">
              Requisitos (um por linha)
            </label>
            <textarea
              rows={3}
              value={requirementsText}
              onChange={(e) => setRequirementsText(e.target.value)}
              placeholder={'Ensino médio completo\nBoa comunicação'}
              className="w-full p-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-[#0A291F] block">
              Benefícios (um por linha)
            </label>
            <textarea
              rows={3}
              value={benefitsText}
              onChange={(e) => setBenefitsText(e.target.value)}
              placeholder={'Vale-transporte\nVale-refeição'}
              className="w-full p-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:flex-1 min-h-[50px] px-7 bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] disabled:opacity-65 text-white text-sm font-bold rounded-full cursor-pointer transition-all inline-flex items-center justify-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving
              ? 'Enviando vaga para análise...'
              : editingJob
                ? 'Salvar e reenviar para análise'
                : 'Enviar vaga para aprovação'}
          </button>
          <button
            type="button"
            onClick={() => navigate('company-dashboard')}
            className="w-full sm:w-auto min-h-[48px] px-6 bg-[#F3F7F4] hover:bg-[#ECFDF3] active:scale-[0.98] text-[#415A50] text-sm font-bold rounded-full cursor-pointer transition-all"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};

import { CategoryInfo, CompanyAccount, Job, JobStatus, WorkerAccount } from '../types';

export const APP_IMAGES = {
  hero: '/src/assets/images/hero_vagas_munde_1798039473642.jpg',
  noExperience: '/src/assets/images/primeiro_emprego_1798039474021.jpg',
  services: '/src/assets/images/categoria_servicos_1798039475141.jpg',
  companyBanner: '/src/assets/images/empresa_banner_1798039473930.jpg',
} as const;

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  pending: 'Pendente (aguardando aprovação)',
  approved: 'Aprovada',
  rejected: 'Rejeitada',
  closed: 'Encerrada',
};

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'atendimento',
    label: 'Atendimento',
    description: 'Recepção, suporte ao cliente e teleatendimento',
    iconName: 'Headphones',
  },
  {
    id: 'vendas',
    label: 'Vendas e Comércio',
    description: 'Lojas, quiosques, caixa e consultoria comercial',
    iconName: 'ShoppingBag',
  },
  {
    id: 'alimentacao',
    label: 'Alimentação',
    description: 'Cafeterias, restaurantes, padarias e cozinha',
    iconName: 'Utensils',
  },
  {
    id: 'logistica',
    label: 'Logística e Entregas',
    description: 'Estoque, separação, motoboy e motoristas',
    iconName: 'Truck',
  },
  {
    id: 'administrativo',
    label: 'Administrativo',
    description: 'Auxiliar de escritório, financeiro e RH',
    iconName: 'Briefcase',
  },
  {
    id: 'saude',
    label: 'Saúde e Farmácia',
    description: 'Clínicas, drogarias, cuidadores e recepção médica',
    iconName: 'HeartPulse',
  },
  {
    id: 'servicos-gerais',
    label: 'Serviços Gerais',
    description: 'Limpeza, conservação, portaria e zeladoria',
    iconName: 'Sparkles',
  },
  {
    id: 'tecnologia',
    label: 'Tecnologia',
    description: 'Suporte técnico, redes e desenvolvimento',
    iconName: 'Laptop',
  },
  {
    id: 'construcao',
    label: 'Construção e Manutenção',
    description: 'Elétrica, hidráulica, pintura e obras',
    iconName: 'Hammer',
  },
  {
    id: 'beleza',
    label: 'Beleza e Estética',
    description: 'Salões, barbearias e atendimento estético',
    iconName: 'Scissors',
  },
  {
    id: 'educacao',
    label: 'Educação',
    description: 'Monitoria escolar, cursos e apoio pedagógico',
    iconName: 'GraduationCap',
  },
  {
    id: 'industria',
    label: 'Indústria e Produção',
    description: 'Auxiliar de produção, embalagem e qualidade',
    iconName: 'Factory',
  },
];

export const BRAZILIAN_CITIES: string[] = [
  'São Paulo',
  'Rio de Janeiro',
  'Belo Horizonte',
  'Salvador',
  'Curitiba',
  'Recife',
  'Fortaleza',
  'Porto Alegre',
];

// Empresas claramente identificadas como exemplos de demonstração (nenhuma marca real utilizada sem autorização).
export const INITIAL_COMPANIES: CompanyAccount[] = [
  {
    id: 'demo-comp-1',
    name: 'Empresa Demonstração — Cafeteria',
    cnpj: '00.000.000/0000-00',
    sector: 'Alimentação (Exemplo)',
    city: 'São Paulo',
    state: 'SP',
    neighborhood: 'Pinheiros',
    whatsapp: '',
    email: 'exemplo.cafeteria@demonstracao.local',
    password: 'demo',
    description:
      'Perfil de demonstração para ilustrar como empresas reais exibem suas informações e vagas no VAGAS MUNDE.',
    createdAt: '2026-12-01',
  },
  {
    id: 'demo-comp-2',
    name: 'Empresa Demonstração — Mercado',
    cnpj: '00.000.000/0000-00',
    sector: 'Varejo (Exemplo)',
    city: 'Belo Horizonte',
    state: 'MG',
    neighborhood: 'Savassi',
    whatsapp: '',
    email: 'exemplo.mercado@demonstracao.local',
    password: 'demo',
    description:
      'Perfil de demonstração para ilustrar vagas no comércio local. Não representa uma empresa real.',
    createdAt: '2026-12-03',
  },
  {
    id: 'demo-comp-3',
    name: 'Empresa Demonstração — Logística',
    cnpj: '00.000.000/0000-00',
    sector: 'Logística (Exemplo)',
    city: 'Curitiba',
    state: 'PR',
    neighborhood: 'CIC',
    whatsapp: '',
    email: 'exemplo.logistica@demonstracao.local',
    password: 'demo',
    description:
      'Perfil de demonstração para ilustrar oportunidades na área de estoque e distribuição.',
    createdAt: '2026-12-05',
  },
  {
    id: 'demo-comp-4',
    name: 'Empresa Demonstração — Clínica',
    cnpj: '00.000.000/0000-00',
    sector: 'Saúde (Exemplo)',
    city: 'Rio de Janeiro',
    state: 'RJ',
    neighborhood: 'Botafogo',
    whatsapp: '',
    email: 'exemplo.clinica@demonstracao.local',
    password: 'demo',
    description:
      'Perfil de demonstração para ilustrar vagas na área de recepção e saúde.',
    createdAt: '2026-12-08',
  },
];

// Todas as vagas abaixo estão explicitamente marcadas com isDemo: true.
// Não representam oportunidades reais de contratação e nunca são misturadas como vagas verificadas.
export const INITIAL_JOBS: Job[] = [
  {
    id: 'demo-job-1',
    companyId: 'demo-comp-1',
    title: 'Atendente de Cafeteria',
    companyName: 'Empresa Demonstração — Cafeteria',
    category: 'alimentacao',
    city: 'São Paulo',
    state: 'SP',
    neighborhood: 'Pinheiros',
    salary: 'Exemplo: R$ 1.850',
    contractType: 'CLT',
    workModel: 'Presencial',
    schedule: 'Escala 6x1 · 08h às 16h20',
    noExperience: true,
    whatsapp: '',
    description:
      '[VAGA DE DEMONSTRAÇÃO — NÃO É OPORTUNIDADE REAL] Exemplo ilustrativo de anúncio para atendimento ao balcão, preparo de cafés e organização de loja com treinamento inicial.',
    requirements: [
      'Não exige experiência anterior (exemplo)',
      'Boa comunicação e vontade de aprender',
      'Ensino médio completo ou cursando',
    ],
    benefits: ['Vale-transporte (exemplo)', 'Vale-refeição (exemplo)', 'Treinamento inicial'],
    publishedAt: '2026-12-22',
    lastConfirmedAt: '2026-12-22',
    status: 'approved',
    active: true,
    isDemo: true,
    whatsappClicks: 0,
  },
  {
    id: 'demo-job-2',
    companyId: 'demo-comp-2',
    title: 'Operador de Caixa',
    companyName: 'Empresa Demonstração — Mercado',
    category: 'vendas',
    city: 'Belo Horizonte',
    state: 'MG',
    neighborhood: 'Savassi',
    salary: 'Exemplo: R$ 1.790',
    contractType: 'CLT',
    workModel: 'Presencial',
    schedule: 'Tarde · 13h40 às 22h',
    noExperience: true,
    whatsapp: '',
    description:
      '[VAGA DE DEMONSTRAÇÃO — NÃO É OPORTUNIDADE REAL] Modelo de anúncio para fechamento de compras, operação de caixa e apoio na organização.',
    requirements: [
      'Aceita primeiro emprego (exemplo)',
      'Atenção e responsabilidade com valores',
      'Disponibilidade para o período da tarde',
    ],
    benefits: ['Vale-transporte (exemplo)', 'Cesta básica (exemplo)'],
    publishedAt: '2026-12-22',
    lastConfirmedAt: '2026-12-22',
    status: 'approved',
    active: true,
    isDemo: true,
    whatsappClicks: 0,
  },
  {
    id: 'demo-job-3',
    companyId: 'demo-comp-3',
    title: 'Auxiliar de Estoque e Separação',
    companyName: 'Empresa Demonstração — Logística',
    category: 'logistica',
    city: 'Curitiba',
    state: 'PR',
    neighborhood: 'CIC',
    salary: 'Exemplo: R$ 2.150',
    contractType: 'CLT',
    workModel: 'Presencial',
    schedule: 'Segunda a sexta · 07h às 16h48',
    noExperience: true,
    whatsapp: '',
    description:
      '[VAGA DE DEMONSTRAÇÃO — NÃO É OPORTUNIDADE REAL] Modelo de anúncio para conferência de mercadorias, separação de pedidos e organização de estoque.',
    requirements: [
      'Sem necessidade de experiência prévia (exemplo)',
      'Organização e agilidade no dia a dia',
      'Ensino fundamental completo',
    ],
    benefits: ['Vale-transporte (exemplo)', 'Vale-alimentação (exemplo)'],
    publishedAt: '2026-12-21',
    lastConfirmedAt: '2026-12-21',
    status: 'approved',
    active: true,
    isDemo: true,
    whatsappClicks: 0,
  },
  {
    id: 'demo-job-4',
    companyId: 'demo-comp-4',
    title: 'Recepcionista de Clínica',
    companyName: 'Empresa Demonstração — Clínica',
    category: 'saude',
    city: 'Rio de Janeiro',
    state: 'RJ',
    neighborhood: 'Botafogo',
    salary: 'Exemplo: R$ 2.280',
    contractType: 'CLT',
    workModel: 'Presencial',
    schedule: 'Segunda a sexta · 08h às 17h',
    noExperience: false,
    whatsapp: '',
    description:
      '[VAGA DE DEMONSTRAÇÃO — NÃO É OPORTUNIDADE REAL] Exemplo de vaga para recepção de pacientes, agendamentos e orientação sobre atendimentos.',
    requirements: [
      'Experiência prévia em atendimento (exemplo)',
      'Conhecimento básico de informática',
      'Postura acolhedora e organizada',
    ],
    benefits: ['Vale-transporte (exemplo)', 'Vale-refeição (exemplo)'],
    publishedAt: '2026-12-21',
    lastConfirmedAt: '2026-12-21',
    status: 'approved',
    active: true,
    isDemo: true,
    whatsappClicks: 0,
  },
  {
    id: 'demo-job-5',
    companyId: 'demo-comp-1',
    title: 'Jovem Aprendiz Administrativo',
    companyName: 'Empresa Demonstração — Escritório',
    category: 'administrativo',
    city: 'São Paulo',
    state: 'SP',
    neighborhood: 'Vila Madalena',
    salary: 'Exemplo: R$ 1.320',
    contractType: 'Jovem Aprendiz',
    workModel: 'Presencial',
    schedule: 'Segunda a sexta · 09h às 13h',
    noExperience: true,
    whatsapp: '',
    description:
      '[VAGA DE DEMONSTRAÇÃO — NÃO É OPORTUNIDADE REAL] Exemplo ilustrativo para primeiro emprego em rotinas administrativas e arquivo digital.',
    requirements: [
      'Não precisa de experiência (exemplo)',
      'Cursando ou concluído ensino médio',
    ],
    benefits: ['Vale-transporte (exemplo)', 'Capacitação inclusa (exemplo)'],
    publishedAt: '2026-12-20',
    lastConfirmedAt: '2026-12-20',
    status: 'approved',
    active: true,
    isDemo: true,
    whatsappClicks: 0,
  },
  {
    id: 'demo-job-6',
    companyId: 'demo-comp-2',
    title: 'Auxiliar de Serviços Gerais',
    companyName: 'Empresa Demonstração — Serviços',
    category: 'servicos-gerais',
    city: 'Salvador',
    state: 'BA',
    neighborhood: 'Pituba',
    salary: 'Exemplo: R$ 1.720',
    contractType: 'CLT',
    workModel: 'Presencial',
    schedule: 'Escala 6x1 · 07h às 15h20',
    noExperience: true,
    whatsapp: '',
    description:
      '[VAGA DE DEMONSTRAÇÃO — NÃO É OPORTUNIDADE REAL] Exemplo de vaga para conservação e limpeza dos espaços internos.',
    requirements: [
      'Não exige experiência (exemplo)',
      'Pontualidade e trabalho em equipe',
    ],
    benefits: ['Vale-transporte (exemplo)', 'Alimentação no local (exemplo)'],
    publishedAt: '2026-12-20',
    lastConfirmedAt: '2026-12-20',
    status: 'approved',
    active: true,
    isDemo: true,
    whatsappClicks: 0,
  },
];

export const INITIAL_WORKERS: WorkerAccount[] = [];

export function formatWhatsAppUrl(
  phone: string,
  jobTitle: string,
  companyName: string,
  workerName?: string,
): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  const normalized = digits.startsWith('55') ? digits : `55${digits}`;
  const greeting = workerName ? `Olá! Meu nome é ${workerName}.` : 'Olá!';
  const message = `${greeting} Vi a vaga verificada de "${jobTitle}" na empresa ${companyName} pelo aplicativo VAGAS MUNDE e gostaria de me candidatar.`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function formatRelativeDate(isoDate: string): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${isoDate.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 'Recente';
  const diffDays = Math.round((today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Hoje';
  if (diffDays === 1) return 'Ontem';
  if (diffDays < 7) return `Há ${diffDays} dias`;
  return target.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export function formatConfirmationDate(isoDate?: string): string {
  if (!isoDate) return 'Não confirmada';
  const target = new Date(`${isoDate.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 'Não confirmada';
  return target.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function getCategoryLabel(categoryId: string): string {
  return CATEGORIES.find((c) => c.id === categoryId)?.label ?? categoryId;
}

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export const PROFESSION_SUGGESTIONS: string[] = [
  'Atendente',
  'Operador de Caixa',
  'Auxiliar de Estoque',
  'Recepcionista',
  'Jovem Aprendiz',
  'Serviços Gerais',
  'Suporte ao Cliente',
  'Vendedor',
  'Técnico de Informática',
  'Auxiliar de Cozinha',
  'Auxiliar de Produção',
  'Monitor Escolar',
];

export function formatPhoneDisplay(phone: string): string {
  if (!phone) return 'Não informado (exemplo)';
  const digits = phone.replace(/\D/g, '').replace(/^55/, '');
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return phone;
}

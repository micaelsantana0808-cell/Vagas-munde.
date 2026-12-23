export type CategoryId =
  | 'todas'
  | 'atendimento'
  | 'vendas'
  | 'alimentacao'
  | 'logistica'
  | 'administrativo'
  | 'saude'
  | 'servicos-gerais'
  | 'tecnologia'
  | 'construcao'
  | 'beleza'
  | 'educacao'
  | 'industria';

export interface CategoryInfo {
  id: Exclude<CategoryId, 'todas'>;
  label: string;
  description: string;
  iconName:
    | 'Headphones'
    | 'ShoppingBag'
    | 'Utensils'
    | 'Truck'
    | 'Briefcase'
    | 'HeartPulse'
    | 'Sparkles'
    | 'Laptop'
    | 'Hammer'
    | 'Scissors'
    | 'GraduationCap'
    | 'Factory';
}

export type ContractType = 'CLT' | 'Temporário' | 'Estágio' | 'Jovem Aprendiz' | 'Freelancer' | 'PJ';
export type WorkModel = 'Presencial' | 'Híbrido' | 'Remoto';

export type JobStatus = 'pending' | 'approved' | 'rejected' | 'closed';

export interface Job {
  id: string;
  companyId: string;
  title: string;
  companyName: string;
  category: Exclude<CategoryId, 'todas'>;
  city: string;
  state: string;
  neighborhood: string;
  salary: string;
  contractType: ContractType;
  workModel: WorkModel;
  schedule: string;
  noExperience: boolean;
  whatsapp: string;
  description: string;
  requirements: string[];
  benefits: string[];
  publishedAt: string;
  lastConfirmedAt: string;
  status: JobStatus;
  active: boolean;
  isDemo?: boolean;
  rejectionReason?: string;
  whatsappClicks: number;
  sponsored?: boolean;
}

export interface WorkerAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  city: string;
  state: string;
  neighborhood: string;
  desiredRole: string;
  experienceLevel: 'sem-experiencia' | 'iniciante' | 'experiente';
  bio: string;
  skills: string[];
  availability: 'Imediata' | 'Manhã' | 'Tarde' | 'Noite' | 'Integral';
  education: string;
  createdAt: string;
}

export interface CompanyAccount {
  id: string;
  ownerUid?: string;
  name: string;
  cnpj: string;
  sector: string;
  city: string;
  state: string;
  neighborhood: string;
  whatsapp: string;
  email: string;
  password: string;
  description: string;
  createdAt: string;
}

export interface AuthSession {
  role: 'worker' | 'company';
  userId: string;
}

export interface ApplicationRecord {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  appliedAt: string;
  workerId?: string;
}

export type RouteKey =
  | 'home'
  | 'categories'
  | 'no-experience'
  | 'favorites'
  | 'job-detail'
  | 'worker-auth'
  | 'worker-profile'
  | 'company-auth'
  | 'company-dashboard'
  | 'publish-job'
  | 'account-center';

import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DailyMetric, formatBRL, ManagedJob } from '../../types/admin';

interface AdminGrowthChartProps {
  metrics: DailyMetric[];
  jobs: ManagedJob[];
  compact?: boolean;
}

export const AdminGrowthChart: React.FC<AdminGrowthChartProps> = ({
  metrics,
  jobs,
  compact = false,
}) => {
  const formatted = metrics.map((m) => ({
    label: m.date.slice(5).split('-').reverse().join('/'),
    visitas: m.visits,
    cliquesWhatsApp: m.whatsappClicks,
    impressoes: m.adImpressions || 0,
    receitaReais: Number(((m.revenueCents || 0) / 100).toFixed(2)),
  }));

  const statusCounts = [
    { status: 'Aprovadas', total: jobs.filter((j) => j.status === 'approved').length, color: '#16A34A' },
    { status: 'Aguardando aprovação', total: jobs.filter((j) => j.status === 'pending').length, color: '#D97706' },
    { status: 'Rejeitadas', total: jobs.filter((j) => j.status === 'rejected').length, color: '#DC2626' },
    { status: 'Encerradas', total: jobs.filter((j) => j.status === 'closed').length, color: '#647C72' },
  ];

  const maxStatus = Math.max(1, ...statusCounts.map((s) => s.total));

  return (
    <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-12' : 'lg:grid-cols-2'} gap-5`}>
      {/* Area chart: visitas e cliques */}
      <div
        className={`bg-white rounded-2xl border border-[#DCE7E1] p-5 ${
          compact ? 'lg:col-span-8' : ''
        }`}
      >
        <div className="mb-4">
          <h3 className="font-display text-base font-bold text-[#0A291F]">
            Visitas e cliques no WhatsApp
          </h3>
          <p className="text-xs text-[#647C72]">
            Acompanhamento diário com dados reais registrados na plataforma.
          </p>
        </div>

        {formatted.length === 0 ? (
          <div className="h-[220px] flex flex-col items-center justify-center text-center px-6 bg-[#F6F9F7] rounded-xl border border-[#EDF3F0]">
            <p className="text-sm font-semibold text-[#0A291F]">
              Nenhum registro diário ainda
            </p>
            <p className="text-xs text-[#647C72] mt-1 max-w-sm">
              Adicione os números reais do dia na aba Crescimento para gerar os gráficos sem dados inventados.
            </p>
          </div>
        ) : (
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={formatted} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="fillVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0B3D2E" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0B3D2E" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="fillClicks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A34A" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#16A34A" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF3F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#647C72' }} />
                <YAxis tick={{ fontSize: 11, fill: '#647C72' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #DCE7E1',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="visitas"
                  name="Visitas"
                  stroke="#0B3D2E"
                  strokeWidth={2}
                  fill="url(#fillVisits)"
                />
                <Area
                  type="monotone"
                  dataKey="cliquesWhatsApp"
                  name="Cliques WhatsApp"
                  stroke="#16A34A"
                  strokeWidth={2}
                  fill="url(#fillClicks)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Right side: job status bars OR revenue bar chart */}
      {compact ? (
        <div className="bg-white rounded-2xl border border-[#DCE7E1] p-5 lg:col-span-4 space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#0A291F]">
              Situação das vagas
            </h3>
            <p className="text-xs text-[#647C72] tabular-nums">
              Total atual: {jobs.length} {jobs.length === 1 ? 'vaga' : 'vagas'}
            </p>
          </div>

          <div className="space-y-3 pt-1">
            {statusCounts.map((item) => (
              <div key={item.status} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#415A50]">{item.status}</span>
                  <span className="font-bold text-[#0A291F] tabular-nums">{item.total}</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#EDF3F0] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.round((item.total / maxStatus) * 100)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#DCE7E1] p-5">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-[#0A291F]">
              Receitas diárias registradas (R$)
            </h3>
            <p className="text-xs text-[#647C72]">
              Apenas valores reais lançados manualmente ou via Google AdMob.
            </p>
          </div>

          {formatted.length === 0 ? (
            <div className="h-[220px] flex flex-col items-center justify-center text-center px-6 bg-[#F6F9F7] rounded-xl border border-[#EDF3F0]">
              <p className="text-sm font-semibold text-[#0A291F] tabular-nums">
                Receita atual: {formatBRL(0)}
              </p>
              <p className="text-xs text-[#647C72] mt-1 max-w-sm">
                Nenhuma receita registrada até o momento.
              </p>
            </div>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={formatted} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EDF3F0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#647C72' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#647C72' }} />
                  <Tooltip
                    formatter={(val: unknown) => [`R$ ${Number(val).toFixed(2)}`, 'Receita']}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #DCE7E1',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="receitaReais"
                    name="Receita (R$)"
                    fill="#16A34A"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

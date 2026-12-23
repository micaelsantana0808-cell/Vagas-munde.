import React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface FooterProps {
  isVerifiedAdmin?: boolean;
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ isVerifiedAdmin = false, onOpenAdmin }) => {
  const { navigate, currentCompany, currentWorker } = useApp();
  const isRegularUserLoggedIn = Boolean(currentWorker || currentCompany);
  const showVerifiedAdminButton = isVerifiedAdmin && !isRegularUserLoggedIn && Boolean(onOpenAdmin);
  const showAdminLoginLink = !isVerifiedAdmin && !isRegularUserLoggedIn && Boolean(onOpenAdmin);

  return (
    <footer className="hidden md:block bg-white border-t border-[#DCE7E1] mt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-2.5">
            <span className="font-display text-lg font-extrabold tracking-tight text-[#0B3D2E] block">
              VAGAS MUNDE
            </span>
            <p className="text-sm text-[#415A50] max-w-xs leading-relaxed">
              Conectando trabalhadores e empresas de todo o Brasil de forma simples, rápida e direta pelo WhatsApp.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#0A291F] mb-3">Para candidatos</h3>
            <ul className="space-y-2 text-sm text-[#415A50]">
              <li>
                <button type="button" onClick={() => navigate('home')} className="hover:text-[#0B3D2E] cursor-pointer">
                  Buscar vagas
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('no-experience')}
                  className="hover:text-[#0B3D2E] cursor-pointer"
                >
                  Sem experiência
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('categories')}
                  className="hover:text-[#0B3D2E] cursor-pointer"
                >
                  Categorias de emprego
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('favorites')}
                  className="hover:text-[#0B3D2E] cursor-pointer"
                >
                  Vagas favoritas
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#0A291F] mb-3">Minha conta</h3>
            <ul className="space-y-2 text-sm text-[#415A50]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate(currentWorker ? 'worker-profile' : 'worker-auth')}
                  className="hover:text-[#0B3D2E] cursor-pointer"
                >
                  {currentWorker ? 'Meu perfil' : 'Entrar como trabalhador'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate(currentCompany ? 'company-dashboard' : 'company-auth')}
                  className="hover:text-[#0B3D2E] cursor-pointer"
                >
                  {currentCompany ? 'Painel da empresa' : 'Cadastrar empresa'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate(currentCompany ? 'publish-job' : 'company-auth')}
                  className="hover:text-[#0B3D2E] cursor-pointer"
                >
                  Publicar uma vaga
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('account-center')}
                  className="hover:text-[#0B3D2E] cursor-pointer"
                >
                  Central de Conta e Atendimento
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#0A291F] mb-3">Sobre a plataforma</h3>
            <p className="text-sm text-[#415A50] leading-relaxed">
              Feito para facilitar o encontro entre talentos locais e oportunidades reais em cada bairro do Brasil.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#DCE7E1] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#647C72]">
          <span>© 2026 VAGAS MUNDE. Todos os direitos reservados.</span>
          <div className="flex flex-wrap items-center gap-4">
            {showVerifiedAdminButton && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 font-semibold text-[#0B3D2E] hover:text-[#16A34A] cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" />
                Central do Proprietário
              </button>
            )}
            {showAdminLoginLink && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1 text-[#647C72] hover:text-[#0B3D2E] transition-colors cursor-pointer"
              >
                <Lock className="w-3 h-3" />
                Área do administrador
              </button>
            )}
            <span>Os dados desta sessão são salvos no seu navegador.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

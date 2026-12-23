import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { AlertTriangle, ArrowLeft, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { auth, googleProvider } from '../../lib/firebase';
import { verifyAdminOnServer } from '../../lib/adminService';
import { OwnerControlCenter } from './OwnerControlCenter';

interface AdminAuthGateProps {
  onExit: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({ onExit }) => {
  const [authReady, setAuthReady] = useState(false);
  const [checking, setChecking] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [verifiedAdmin, setVerifiedAdmin] = useState<{
    uid: string;
    email: string;
    name: string;
    role: 'owner' | 'admin';
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setVerifiedAdmin(null);
      setErrorMessage('');

      if (!user) {
        setAuthReady(true);
        setChecking(false);
        return;
      }

      setChecking(true);
      const verification = await verifyAdminOnServer(user);
      if (verification.authorized && verification.uid && verification.email) {
        setVerifiedAdmin({
          uid: verification.uid,
          email: verification.email,
          name: verification.name || user.displayName || 'Proprietário',
          role: verification.role || 'owner',
        });
      } else {
        setErrorMessage(
          verification.error || 'Acesso negado. Somente o proprietário autorizado pode entrar.',
        );
      }
      setChecking(false);
      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  const handleGoogleLogin = async () => {
    setErrorMessage('');
    setChecking(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setChecking(false);
      setErrorMessage('Login cancelado ou bloqueado pelo navegador. Tente novamente.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setVerifiedAdmin(null);
    setErrorMessage('');
  };

  if (!authReady || checking) {
    return (
      <div className="min-h-screen bg-[#062118] text-white flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6 text-[#4ADE80]" />
          </div>
          <p className="font-display text-lg font-bold">Verificando autorização...</p>
          <p className="text-xs text-white/70">Validando credenciais no servidor e no Firestore.</p>
        </div>
      </div>
    );
  }

  // Authorized owner renders the full Control Center
  if (verifiedAdmin && firebaseUser) {
    return (
      <OwnerControlCenter
        admin={verifiedAdmin}
        onExit={onExit}
        onSignOut={handleSignOut}
      />
    );
  }

  // Blocked / unauthorized signed-in user or signed-out login gate
  return (
    <div className="min-h-screen bg-[#062118] text-white flex flex-col justify-between p-6">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <span className="font-display text-lg font-extrabold tracking-tight text-white">
          VAGAS MUNDE
        </span>
        <button
          type="button"
          onClick={onExit}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao site
        </button>
      </div>

      <div className="max-w-md w-full mx-auto bg-white text-[#0A291F] rounded-3xl p-8 shadow-2xl space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-[#ECFDF3] text-[#0B3D2E] flex items-center justify-center">
          <Lock className="w-7 h-7" strokeWidth={2} />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#16A34A]">Área restrita</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A291F] leading-tight">
            Central do Proprietário
          </h1>
          <p className="text-sm text-[#415A50] leading-relaxed">
            Acesso exclusivo para o administrador autorizado. Trabalhadores e empresas não possuem permissão para entrar neste painel.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <div className="space-y-1">
              <p className="font-semibold">Acesso não autorizado</p>
              <p className="text-xs leading-relaxed">{errorMessage}</p>
            </div>
          </div>
        )}

        {firebaseUser && !verifiedAdmin ? (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-xs text-[#415A50]">
              Conectado como <strong className="text-[#0A291F]">{firebaseUser.email}</strong>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full min-h-[48px] bg-[#0B3D2E] hover:bg-[#11513D] text-white font-bold text-sm rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sair desta conta
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full min-h-[50px] px-5 bg-[#0B3D2E] hover:bg-[#11513D] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-3 transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-5 h-5 text-[#4ADE80]" />
            <span>Entrar com conta Google autorizada</span>
          </button>
        )}

        <p className="text-xs text-[#647C72] text-center leading-relaxed">
          Protegido por verificação de token no servidor e regras de segurança do Firebase Firestore.
        </p>
      </div>

      <p className="text-center text-xs text-white/50">
        © 2026 VAGAS MUNDE · Painel Administrativo Privado
      </p>
    </div>
  );
};

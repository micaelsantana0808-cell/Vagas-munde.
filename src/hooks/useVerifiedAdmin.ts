import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { verifyAdminOnServer } from '../lib/adminService';

/**
 * Checks whether the current Firebase Auth user is verified by the server (/api/admin/verify)
 * as the authorized VAGAS MUNDE owner. Never trusts browser storage or client-side flags.
 */
export function useVerifiedAdmin(): {
  isVerifiedAdmin: boolean;
  adminEmail: string | null;
} {
  const [isVerifiedAdmin, setIsVerifiedAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;

      if (!user) {
        setIsVerifiedAdmin(false);
        setAdminEmail(null);
        return;
      }

      const result = await verifyAdminOnServer(user);
      if (!active) return;

      if (result.authorized && result.email) {
        setIsVerifiedAdmin(true);
        setAdminEmail(result.email);
      } else {
        setIsVerifiedAdmin(false);
        setAdminEmail(null);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return { isVerifiedAdmin, adminEmail };
}

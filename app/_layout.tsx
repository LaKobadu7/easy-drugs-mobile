// ================================================
// FICHIER : app/_layout.tsx  (LAYOUT RACINE)
// ================================================
import { useEffect, useState } from 'react';
import { Slot, router } from 'expo-router';
import { useAuthStore } from '@/src/store';

export default function RootLayout() {
  const { loadStoredUser, isLoggedIn, user } = useAuthStore();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadStoredUser().then(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!isLoggedIn) {
      router.replace('/(auth)/login');
    } else if (user?.role === 'PATIENT') {
      router.replace('/(patient)');
    } else if (user?.role === 'PHARMACIE') {
      router.replace('/(pharmacie)/dashboard');
    } else if (user?.role === 'ADMIN') {
      router.replace('/(admin)/dashboard');
    }
  }, [ready]);

  return <Slot />;
}

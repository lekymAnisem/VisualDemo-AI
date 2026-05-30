import { createContext, useContext, useEffect, useState } from "react";
import { useUser, useSession } from "@clerk/react";

const API = import.meta.env.VITE_API_URL || "/api";

interface UserCredits {
  credits: number;
  refreshedAt: number;
}

const UserCreditsContext = createContext<{
  credits: number | null;
  refresh: () => void;
}>({ credits: null, refresh: () => {} });

export function UserCreditsProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn } = useUser();
  const { session } = useSession();
  const [data, setData] = useState<UserCredits | null>(null);

  const refresh = async () => {
    if (!isSignedIn || !session) return;
    try {
      const token = await session.getToken();
      const res = await fetch(`${API}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const user = await res.json();
        setData({ credits: user.credits ?? 20, refreshedAt: Date.now() });
      }
    } catch {}
  };

  useEffect(() => {
    if (isSignedIn && session) {
      refresh();
    } else {
      setData(null);
    }
  }, [isSignedIn, session]);

  return (
    <UserCreditsContext.Provider value={{ credits: data?.credits ?? null, refresh }}>
      {children}
    </UserCreditsContext.Provider>
  );
}

export const useUserCredits = () => useContext(UserCreditsContext);

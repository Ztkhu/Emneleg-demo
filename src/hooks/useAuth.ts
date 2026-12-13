import { useCallback, useEffect, useState } from 'react';
import { AuthUser } from '../types';

const AUTH_SESSION_STORAGE_KEY = 'tany_emneleg_auth_user_v1';
const AUTH_USERS_REGISTRY_KEY = 'tany_emneleg_auth_users_v1';

export const DEMO_VERIFICATION_CODE = '1234';

export interface DemoGoogleAccount {
  name: string;
  email: string;
  phone?: string;
}

export const DEMO_GOOGLE_ACCOUNTS: DemoGoogleAccount[] = [
  {
    name: 'З. Түрбат',
    email: 'zturbat133@gmail.com',
    phone: '88112233',
  },
  {
    name: 'Б. Алтанцэцэг',
    email: 'altantsetseg.b@gmail.com',
    phone: '99114567',
  },
];

export function normalizeMongolianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('976') && digits.length >= 11) {
    return digits.slice(3, 11);
  }
  return digits.slice(0, 8);
}

export function isValidMongolianPhone(raw: string): boolean {
  const normalized = normalizeMongolianPhone(raw);
  return normalized.length === 8;
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

function readStoredUsers(): AuthUser[] {
  try {
    const raw = localStorage.getItem(AUTH_USERS_REGISTRY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AuthUser[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

function writeStoredUsers(users: AuthUser[]) {
  try {
    localStorage.setItem(AUTH_USERS_REGISTRY_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage write errors
  }
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const raw = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AuthUser;
        if (parsed && parsed.id && parsed.name) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return null;
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage write errors
    }
  }, [user]);

  const findUserByPhone = useCallback((rawPhone: string): AuthUser | null => {
    const phone = normalizeMongolianPhone(rawPhone);
    if (phone.length !== 8) return null;
    const users = readStoredUsers();
    return users.find((u) => u.phone === phone) ?? null;
  }, []);

  const findUserByEmail = useCallback((rawEmail: string): AuthUser | null => {
    const email = rawEmail.trim().toLowerCase();
    if (!email) return null;
    const users = readStoredUsers();
    return users.find((u) => u.email?.toLowerCase() === email) ?? null;
  }, []);

  const authenticateWithPhone = useCallback(
    (input: { phone: string; name?: string }): AuthUser => {
      const normalizedPhone = normalizeMongolianPhone(input.phone);
      const users = readStoredUsers();
      const existing = users.find((u) => u.phone === normalizedPhone);
      const cleanName = input.name?.trim();

      if (existing) {
        const updated: AuthUser = {
          ...existing,
          name: cleanName && cleanName.length >= 2 ? cleanName : existing.name,
        };
        writeStoredUsers(
          users.map((u) => (u.id === existing.id ? updated : u))
        );
        setUser(updated);
        return updated;
      }

      const fallbackDisplay = `${normalizedPhone.slice(0, 4)}-${normalizedPhone.slice(4)}`;
      const created: AuthUser = {
        id: `usr-${Date.now()}`,
        name:
          cleanName && cleanName.length >= 2
            ? cleanName
            : `Хэрэглэгч ${fallbackDisplay}`,
        phone: normalizedPhone,
        provider: 'phone',
        createdAt: new Date().toISOString(),
      };
      writeStoredUsers([created, ...users]);
      setUser(created);
      return created;
    },
    []
  );

  const authenticateWithGmail = useCallback(
    (input: { email: string; name?: string; phone?: string }): AuthUser => {
      const cleanEmail = input.email.trim().toLowerCase();
      const users = readStoredUsers();
      const existing = users.find((u) => u.email?.toLowerCase() === cleanEmail);
      const emailPrefix = cleanEmail.split('@')[0] || 'Хэрэглэгч';
      const cleanName = input.name?.trim();

      if (existing) {
        const updated: AuthUser = {
          ...existing,
          name: cleanName && cleanName.length >= 2 ? cleanName : existing.name,
          phone: input.phone ?? existing.phone,
        };
        writeStoredUsers(
          users.map((u) => (u.id === existing.id ? updated : u))
        );
        setUser(updated);
        return updated;
      }

      const created: AuthUser = {
        id: `usr-${Date.now()}`,
        name:
          cleanName && cleanName.length >= 2 ? cleanName : emailPrefix,
        email: cleanEmail,
        phone: input.phone,
        provider: 'gmail',
        createdAt: new Date().toISOString(),
      };
      writeStoredUsers([created, ...users]);
      setUser(created);
      return created;
    },
    []
  );

  const signOut = useCallback(() => {
    setUser(null);
  }, []);

  return {
    user,
    isAuthenticated: Boolean(user),
    findUserByPhone,
    findUserByEmail,
    authenticateWithPhone,
    authenticateWithGmail,
    signOut,
  };
}

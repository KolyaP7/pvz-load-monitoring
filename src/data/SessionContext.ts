import { createContext } from 'react';
import type { DashboardData } from './dashboard.ts';

export const SessionContext = createContext<{
    data: DashboardData;
    logout: () => void;
    setNotificationRead: (id: number, read: boolean) => Promise<void>;
} | null>(null);

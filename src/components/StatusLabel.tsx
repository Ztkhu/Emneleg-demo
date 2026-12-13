import { CheckCircle2, Clock, UserCheck, XCircle } from 'lucide-react';
import { AppointmentStatus } from '../types';

interface StatusLabelProps {
  status: AppointmentStatus;
  compact?: boolean;
}

export function StatusLabel({ status, compact = false }: StatusLabelProps) {
  const config: Record<
    AppointmentStatus,
    { bg: string; text: string; Icon: typeof CheckCircle2 }
  > = {
    Баталгаажсан: {
      bg: 'bg-[#E6F7F1] border-[#BCEAD8] dark:bg-emerald-950/60 dark:border-emerald-800/70',
      text: 'text-[#0B7D5D] dark:text-emerald-300',
      Icon: CheckCircle2,
    },
    'Хүлээгдэж буй': {
      bg: 'bg-amber-50 border-amber-200 dark:bg-amber-950/60 dark:border-amber-800/70',
      text: 'text-amber-800 dark:text-amber-300',
      Icon: Clock,
    },
    Ирсэн: {
      bg: 'bg-sky-50 border-sky-200 dark:bg-sky-950/60 dark:border-sky-800/70',
      text: 'text-sky-800 dark:text-sky-300',
      Icon: UserCheck,
    },
    Цуцлагдсан: {
      bg: 'bg-rose-50 border-rose-200 dark:bg-rose-950/60 dark:border-rose-800/70',
      text: 'text-rose-700 dark:text-rose-300',
      Icon: XCircle,
    },
  };

  const { bg, text, Icon } = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 border rounded-lg font-medium whitespace-nowrap shrink-0 ${bg} ${text} ${
        compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

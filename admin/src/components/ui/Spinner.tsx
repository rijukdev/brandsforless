import { Loader2 } from 'lucide-react';

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 py-10 text-sm text-slate-500">
      <Loader2 size={16} className="animate-spin" />
      {label ?? 'Loading...'}
    </div>
  );
}

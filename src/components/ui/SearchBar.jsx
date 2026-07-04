import { Search } from 'lucide-react';
import { cn } from '../../utils/cn';

export default function SearchBar({ value, onChange, placeholder, className }) {
  return (
    <div className={cn('flex items-center gap-2 bg-surface border border-border rounded-lg px-3 py-2', className)}>
      <Search size={16} className="text-text-muted shrink-0" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="bg-transparent text-sm text-slate-200 placeholder:text-text-muted outline-none w-full"
      />
    </div>
  );
}

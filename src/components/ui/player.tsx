import { cn } from '@/lib/utils';

export function Avatar({ name, color, className }: { name: string; color: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-black', className)}
      style={{ backgroundColor: color }}
    >
      {name.charAt(0).toUpperCase() || '?'}
    </span>
  );
}

export function ColorDot({ color }: { color: string }) {
  return <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: color }} />;
}

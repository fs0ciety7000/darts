import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-raised text-ink hover:bg-line',
        primary: 'bg-primary text-on-primary hover:bg-primary/85',
        outline: 'border border-edge text-ink hover:bg-raised',
        ghost: 'text-muted hover:text-ink hover:bg-raised',
      },
      size: {
        sm: 'h-10 px-3 text-sm',
        md: 'h-11 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
        xl: 'h-14 px-8 text-lg',
        icon: 'h-11 w-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

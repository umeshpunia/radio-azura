import type { ReactNode, HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
    glow?: boolean;
    hover?: boolean;
    className?: string;
}

export function GlassCard({ children, glow = false, hover = true, className, ...props }: GlassCardProps) {
    return (
        <div
            className={cn(
                // Base glass effect
                'rounded-2xl border backdrop-blur-xl transition-all duration-300',
                // Light mode
                'bg-white/60 border-white/30 shadow-sm',
                // Dark mode
                'dark:bg-white/[0.04] dark:border-white/[0.08] dark:shadow-none',
                // Hover effects
                hover && 'hover-lift hover:border-white/50 dark:hover:border-white/[0.15]',
                // Glow effect
                glow && 'hover-glow',
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}

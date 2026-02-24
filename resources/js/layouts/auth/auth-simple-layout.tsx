import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import type { AuthLayoutProps } from '@/types';
import { home } from '@/routes';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh">
            {/* Left Panel — Branding */}
            <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative overflow-hidden">
                {/* Gradient background */}
                <div className="absolute inset-0 gradient-primary animate-gradient" />
                
                {/* Animated floating circles */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-white/10 animate-float" style={{ animationDelay: '0s' }} />
                    <div className="absolute top-1/3 right-10 h-48 w-48 rounded-full bg-white/[0.07] animate-float" style={{ animationDelay: '1s' }} />
                    <div className="absolute bottom-20 left-1/4 h-56 w-56 rounded-full bg-white/[0.05] animate-float" style={{ animationDelay: '2s' }} />
                    <div className="absolute top-10 right-1/3 h-32 w-32 rounded-full bg-white/[0.08] animate-float" style={{ animationDelay: '0.5s' }} />
                </div>

                {/* Content */}
                <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20">
                    <div className="animate-slide-up">
                        <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                            <AppLogoIcon className="size-10 text-white" />
                        </div>
                        <h2 className="text-4xl xl:text-5xl font-bold text-white tracking-tight leading-tight">
                            Radio Azura
                        </h2>
                        <p className="mt-4 text-lg text-white/70 max-w-md leading-relaxed">
                            Professional broadcast automation. Stream, automate, and grow your radio station with ease.
                        </p>
                        <div className="mt-10 flex items-center gap-6">
                            <div className="flex items-center gap-2">
                                <div className="status-dot-active" />
                                <span className="text-sm text-white/60">Auto-DJ</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="status-dot-active" style={{ animationDelay: '0.3s' }} />
                                <span className="text-sm text-white/60">Analytics</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="status-dot-active" style={{ animationDelay: '0.6s' }} />
                                <span className="text-sm text-white/60">Scheduling</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel — Form */}
            <div className="flex w-full lg:w-1/2 xl:w-[45%] flex-col items-center justify-center bg-background px-6 py-12 sm:px-8">
                <div className="w-full max-w-[420px] animate-fade-in">
                    {/* Mobile-only branding */}
                    <div className="flex flex-col items-center mb-10">
                        <Link
                            href={home()}
                            className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl gradient-primary transition-transform hover:scale-105 lg:hidden"
                        >
                            <AppLogoIcon className="size-8 text-white" />
                            <span className="sr-only">{title}</span>
                        </Link>

                        <h1 className="text-center text-[26px] sm:text-[30px] font-semibold tracking-tight text-foreground">
                            {title}
                        </h1>
                        <p className="mt-3 text-center text-[14px] leading-relaxed text-muted-foreground max-w-[320px]">
                            {description}
                        </p>
                    </div>

                    <div className="mt-6">
                        {children}
                    </div>
                    
                    <div className="mt-14 border-t border-border pt-6 text-center">
                        <p className="text-[11px] text-muted-foreground">
                            © {new Date().getFullYear()} Radio Azura. All rights reserved.
                        </p>
                        <div className="mt-2 flex justify-center gap-4 text-[11px]">
                            <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link>
                            <span className="text-border">·</span>
                            <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">Terms of Use</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

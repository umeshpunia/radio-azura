import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import type { AuthLayoutProps } from '@/types';
import { home } from '@/routes';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh w-full flex-col md:flex-row bg-background">
            {/* Left Box: Auth Form Area */}
            <div className="flex flex-1 flex-col justify-center px-6 py-12 sm:px-12 md:px-16 lg:px-24 xl:px-32 z-10 relative bg-white dark:bg-neutral-950 shadow-2xl">
                <div className="mx-auto w-full max-w-sm">
                    <div className="mb-10 flex flex-col gap-2">
                        <Link href={home()} className="flex items-center gap-2 font-medium mb-6 transition-transform hover:scale-105">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-500/20">
                                <AppLogoIcon className="size-6 text-white" />
                            </div>
                            <span className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                                Radio Azura
                            </span>
                        </Link>
                        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">
                            {title}
                        </h1>
                        <p className="text-sm text-neutral-500 dark:text-neutral-400">
                            {description}
                        </p>
                    </div>

                    <div className="w-full">
                        {children}
                    </div>
                </div>
            </div>

            {/* Right Box: Premium Hero Graphic Area */}
            <div className="relative hidden w-0 flex-1 lg:block overflow-hidden bg-neutral-900">
                {/* Decorative gradients */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-indigo-950 to-neutral-950 mix-blend-multiply opacity-90" />
                <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-indigo-500/30 blur-3xl opacity-50 animate-pulse" />
                <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl opacity-50" />
                
                {/* Overlay graphic elements */}
                <div className="absolute inset-0 flex items-center justify-center p-12">
                    <div className="relative w-full max-w-2xl text-center z-10">
                        <div className="mb-8 inline-flex items-center justify-center rounded-2xl bg-white/5 p-4 backdrop-blur-xl border border-white/10 shadow-2xl">
                            <AppLogoIcon className="size-20 text-indigo-400 drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
                        </div>
                        <h2 className="text-4xl font-extrabold tracking-tight text-white mb-4 drop-shadow-md">
                            Broadcast Automation, <br />
                            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Reimagined.</span>
                        </h2>
                        <p className="text-lg text-indigo-100/80 max-w-lg mx-auto leading-relaxed">
                            The next-generation control plane for your online radio station. Manage media, craft perfect playlists, and stream effortlessly to the world.
                        </p>
                    </div>
                </div>

                {/* Subtle Grid Pattern Overlay */}
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxwYXRoIGQ9Ik0wIDBoNDB2NDBIMHoiIGZpbGw9Im5vbmUiLz4KPHBhdGggZD0iTTAgMGg0MHY0MEgweiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIiBzdHJva2Utd2lkdGg9IjEiLz4KPC9zdmc+')] opacity-20" />
            </div>
        </div>
    );
}

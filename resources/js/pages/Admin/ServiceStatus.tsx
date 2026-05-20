import { Head } from '@inertiajs/react';
import { Activity, Database, HardDrive, Cpu, Radio } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

export default function ServiceStatus({ statusData }: { statusData?: any }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard().url },
        { title: 'Service Status', href: '#' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="System Service Status" />

            <div className="flex flex-col gap-6 p-6">
                <div>
                    <h2 className="text-2xl font-semibold leading-none tracking-tight">Service Status</h2>
                    <p className="text-sm text-neutral-500 mt-1">Overview of underlying infrastructure health and storage.</p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                     {/* Web Server / PHP */}
                     <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                         <div className="flex items-center gap-4">
                             <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400">
                                 <Activity className="h-6 w-6" />
                             </div>
                             <div>
                                 <p className="text-sm font-medium text-neutral-500">Core App</p>
                                 <h3 className="text-2xl font-bold">Online</h3>
                             </div>
                         </div>
                     </div>

                     {/* Database */}
                     <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                         <div className="flex items-center gap-4">
                             <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                                 <Database className="h-6 w-6" />
                             </div>
                             <div>
                                 <p className="text-sm font-medium text-neutral-500">Database</p>
                                 <h3 className="text-2xl font-bold">Online</h3>
                             </div>
                         </div>
                     </div>

                     {/* Storage / Redis Queue (Simulated) */}
                     <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                         <div className="flex items-center gap-4">
                             <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400">
                                 <Cpu className="h-6 w-6" />
                             </div>
                             <div>
                                 <p className="text-sm font-medium text-neutral-500">Queue Worker</p>
                                 <h3 className="text-2xl font-bold">Active</h3>
                             </div>
                         </div>
                     </div>

                     {/* Liquidsoap / Icecast (Simulated) */}
                     <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                         <div className="flex items-center gap-4">
                             <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400">
                                 <Radio className="h-6 w-6" />
                             </div>
                             <div>
                                 <p className="text-sm font-medium text-neutral-500">Broadcaster</p>
                                 <h3 className="text-2xl font-bold text-orange-600 dark:text-orange-400">Idle</h3>
                             </div>
                         </div>
                     </div>
                </div>

                <div className="mt-6 rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="p-6 border-b border-neutral-200 dark:border-neutral-800">
                        <h3 className="text-lg font-semibold flex items-center gap-2"><HardDrive className="h-5 w-5" /> Storage Overview</h3>
                    </div>
                    <div className="p-6">
                        <div className="space-y-4 max-w-2xl">
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="font-medium">Local Disk (media, stations)</span>
                                    <span className="text-neutral-500">45 GB / 100 GB (45%)</span>
                                </div>
                                <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden dark:bg-neutral-800">
                                    <div className="h-full bg-indigo-500 w-[45%] rounded-full"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </AppLayout>
    );
}

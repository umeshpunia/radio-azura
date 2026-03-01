import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Activity, Radio, Music, Users, Headphones, Signal, Clock, Server, ArrowRight } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
];

interface StationStatus {
    id: string;
    name: string;
    is_active: boolean;
    is_running: boolean;
}

interface HistoryItem {
    id: string;
    station: string;
    song: string;
    time: string;
    listeners: number;
}

interface Props {
    stats: {
        active_stations: number;
        total_stations: number;
        live_listeners: number;
        total_media: number;
    };
    recent_history: HistoryItem[];
    station_statuses: StationStatus[];
}

export default function Dashboard({ stats, recent_history, station_statuses }: Props) {
    const metrics = [
        { label: 'Active Stations', value: `${stats?.active_stations ?? 0}/${stats?.total_stations ?? 0}`, icon: Radio, change: `${stats?.total_stations ?? 0} total`, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-500/10' },
        { label: 'Live Listeners', value: (stats?.live_listeners ?? 0).toLocaleString(), icon: Headphones, change: 'Current sessions', color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-500/10' },
        { label: 'Media Library', value: (stats?.total_media ?? 0).toLocaleString(), icon: Music, change: 'Total tracks', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10' },
        { label: 'System Status', value: station_statuses?.every(s => s.is_running) ? 'Healthy' : 'Degraded', icon: Server, change: station_statuses?.filter(s => s.is_running).length + '/' + (station_statuses?.length ?? 0) + ' running', color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-500/10' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard Overview" />
            
            <div className="flex h-full flex-1 flex-col gap-8 p-6 lg:p-10 max-w-7xl mx-auto w-full">
                
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">Platform Overview</h1>
                    <p className="mt-2 text-neutral-500 dark:text-neutral-400">
                        Welcome back. Here is what's happening across your radio network.
                    </p>
                </div>

                {/* Metric Cards */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {metrics.map((metric) => (
                        <div key={metric.label} className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 transition-all hover:shadow-md">
                            <div className="flex items-center gap-4">
                                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${metric.bg} ${metric.color}`}>
                                    <metric.icon size={24} />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{metric.label}</p>
                                    <h3 className="text-2xl font-bold text-neutral-900 dark:text-white">{metric.value}</h3>
                                </div>
                            </div>
                            <div className="mt-4 flex items-center gap-2 text-sm text-neutral-500">
                                <Activity className="h-4 w-4" />
                                <span>{metric.change}</span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid gap-8 lg:grid-cols-3">
                    
                    {/* Recent Play History */}
                    <div className="lg:col-span-2 flex flex-col rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                        <div className="flex items-center justify-between border-b border-neutral-200 p-6 dark:border-neutral-800">
                            <h2 className="text-lg font-semibold flex items-center gap-2">
                                <Signal className="h-5 w-5 text-indigo-500" /> Recent Play History
                            </h2>
                        </div>
                        <div className="p-0">
                            {(recent_history ?? []).length === 0 ? (
                                <div className="p-12 text-center text-neutral-500">
                                    <Music className="h-10 w-10 mx-auto mb-3 opacity-50" />
                                    <p>No play history yet. Start a station to see activity here.</p>
                                </div>
                            ) : (
                                <table className="w-full text-left text-sm whitespace-nowrap">
                                    <thead>
                                        <tr className="border-b border-neutral-200 bg-neutral-50/50 text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/50">
                                            <th className="px-6 py-4 font-medium">Station</th>
                                            <th className="px-6 py-4 font-medium">Song / Artist</th>
                                            <th className="px-6 py-4 font-medium">Listeners</th>
                                            <th className="px-6 py-4 font-medium text-right">Time</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                        {recent_history.map((row) => (
                                            <tr key={row.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors">
                                                <td className="px-6 py-4 font-medium text-neutral-900 dark:text-white">{row.station}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-8 w-8 rounded bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
                                                            <Music className="h-4 w-4 text-neutral-400" />
                                                        </div>
                                                        <span className="font-medium">{row.song}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400">
                                                        <Users className="h-4 w-4" /> {row.listeners}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right text-neutral-500">{row.time}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>

                    {/* Station Status Panel */}
                    <div className="flex flex-col rounded-2xl border border-neutral-200 bg-white shadow-sm p-6 dark:border-neutral-800 dark:bg-neutral-900">
                        <h2 className="text-lg font-semibold flex items-center gap-2 mb-6">
                            <Server className="h-5 w-5 text-indigo-500" /> Station Status
                        </h2>
                        
                        <div className="flex flex-col gap-5">
                            {(station_statuses ?? []).length === 0 ? (
                                <p className="text-sm text-neutral-500 text-center py-8">No stations yet.</p>
                            ) : (
                                station_statuses.map((s) => (
                                    <div key={s.id} className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <span className="relative flex h-3 w-3">
                                                {s.is_running ? (
                                                    <>
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                                    </>
                                                ) : (
                                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-neutral-400"></span>
                                                )}
                                            </span>
                                            <div>
                                                <p className="font-medium text-sm text-neutral-900 dark:text-white">{s.name}</p>
                                                <p className="text-xs text-neutral-500">{s.is_active ? 'Enabled' : 'Disabled'}</p>
                                            </div>
                                        </div>
                                        <span className={`text-xs font-semibold px-2 py-1 rounded ${s.is_running
                                            ? 'text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400'
                                            : 'text-neutral-500 bg-neutral-100 dark:bg-neutral-800 dark:text-neutral-400'
                                        }`}>
                                            {s.is_running ? 'Online' : 'Offline'}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                        
                        <div className="mt-8 pt-6 border-t border-neutral-100 dark:border-neutral-800">
                            <p className="text-xs text-neutral-500 flex items-center gap-2">
                                <Clock className="h-3 w-3" /> Updated: Just now
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

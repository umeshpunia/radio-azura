import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { Activity, Radio, Music, Users, Headphones, Signal, Clock, Server, ArrowRight } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard().url },
];

export default function Dashboard({ stats }: { stats?: any }) {
    // Mock analytics for the visual layout
    const metrics = [
        { label: 'Active Stations', value: '3', icon: Radio, change: '+1 this month', color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-500/10' },
        { label: 'Live Listeners', value: '1,248', icon: Headphones, change: '+12% from yesterday', color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-500/10' },
        { label: 'Total Media Tracks', value: '45,231', icon: Music, change: '1.2 TB storage used', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10' },
        { label: 'Network Uptime', value: '99.9%', icon: Server, change: 'System Healthy', color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-500/10' },
    ];

    const recentHistory = [
        { id: 1, station: 'Azura Hits 1', song: 'Blinding Lights - The Weeknd', time: 'Just now', listeners: 450 },
        { id: 2, station: 'Classic Rock', song: 'Hotel California - Eagles', time: '2 mins ago', listeners: 320 },
        { id: 3, station: 'Azura Hits 1', song: 'Levitating - Dua Lipa', time: '4 mins ago', listeners: 445 },
        { id: 4, station: 'Lo-Fi Chill', song: 'Snowflakes - Kupla', time: '5 mins ago', listeners: 156 },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard Overview" />
            
            <div className="flex h-full flex-1 flex-col gap-8 p-6 lg:p-10 max-w-7xl mx-auto w-full">
                
                {/* Header Section */}
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">Platform Overview</h1>
                    <p className="mt-2 text-neutral-500 dark:text-neutral-400">
                        Welcome back. Here is what's happening across your radio network today.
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
                                <Signal className="h-5 w-5 text-indigo-500" /> Live Stream History
                            </h2>
                            <Link href="#" className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 flex items-center gap-1">
                                View all <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                        <div className="p-0">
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
                                    {recentHistory.map((row) => (
                                        <tr key={row.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-neutral-900 dark:text-white">
                                                {row.station}
                                            </td>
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
                                            <td className="px-6 py-4 text-right text-neutral-500">
                                                {row.time}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* System Status Panel */}
                    <div className="flex flex-col rounded-2xl border border-neutral-200 bg-white shadow-sm p-6 dark:border-neutral-800 dark:bg-neutral-900">
                        <h2 className="text-lg font-semibold flex items-center gap-2 mb-6">
                            <Server className="h-5 w-5 text-indigo-500" /> Infrastructure Status
                        </h2>
                        
                        <div className="flex flex-col gap-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="relative flex h-3 w-3">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                    </span>
                                    <div>
                                        <p className="font-medium text-sm text-neutral-900 dark:text-white">Liquidsoap Engine</p>
                                        <p className="text-xs text-neutral-500">Running smoothly</p>
                                    </div>
                                </div>
                                <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded dark:bg-green-500/10 dark:text-green-400">Online</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="relative flex h-3 w-3">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                    </span>
                                    <div>
                                        <p className="font-medium text-sm text-neutral-900 dark:text-white">Icecast Relays</p>
                                        <p className="text-xs text-neutral-500">3/3 active mounts</p>
                                    </div>
                                </div>
                                <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded dark:bg-green-500/10 dark:text-green-400">Online</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="h-3 w-3 rounded-full bg-indigo-500"></div>
                                    <div>
                                        <p className="font-medium text-sm text-neutral-900 dark:text-white">Auto-DJ Queue</p>
                                        <p className="text-xs text-neutral-500">Processing tracks</p>
                                    </div>
                                </div>
                                <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded dark:bg-indigo-500/10 dark:text-indigo-400">Active</span>
                            </div>
                        </div>
                        
                        <div className="mt-8 pt-6 border-t border-neutral-100 dark:border-neutral-800">
                            <p className="text-xs text-neutral-500 flex items-center gap-2">
                                <Clock className="h-3 w-3" /> Last synchronization: Just now
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

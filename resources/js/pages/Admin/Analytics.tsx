import { Head } from '@inertiajs/react';
import axios from 'axios';
import { BarChart3, Users, Clock, Music } from 'lucide-react';
import { useState, useEffect } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import AppLayout from '@/layouts/app-layout';

export default function Analytics() {
    const [stats, setStats] = useState({ total_listeners: 0, unique_listeners: 0, avg_duration: '0m', total_plays: 0, stations: [] as any[] });

    useEffect(() => {
        axios.get('/api/admin/analytics').then(res => setStats(res.data)).catch(() => {});
    }, []);

    const cards = [
        { label: 'Total Listener Sessions', value: stats.total_listeners.toLocaleString(), icon: Users, color: 'text-blue-400' },
        { label: 'Unique Listeners', value: stats.unique_listeners.toLocaleString(), icon: Users, color: 'text-green-400' },
        { label: 'Avg Session Duration', value: stats.avg_duration, icon: Clock, color: 'text-amber-400' },
        { label: 'Total Plays', value: stats.total_plays.toLocaleString(), icon: Music, color: 'text-purple-400' },
    ];

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin', href: '/admin' }, { title: 'Listener Analytics', href: '#' }]}>
            <Head title="Listener Analytics" />
            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold flex items-center gap-3"><BarChart3 className="h-8 w-8 text-primary" /> Listener Analytics</h1>
                    <p className="mt-2 text-muted-foreground">Platform-wide listener statistics across all stations.</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                    {cards.map(c => (
                        <GlassCard key={c.label} className="p-5">
                            <div className="flex items-center gap-3">
                                <div className={`h-10 w-10 rounded-lg bg-muted/30 flex items-center justify-center`}>
                                    <c.icon className={`h-5 w-5 ${c.color}`} />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold">{c.value}</p>
                                    <p className="text-xs text-muted-foreground">{c.label}</p>
                                </div>
                            </div>
                        </GlassCard>
                    ))}
                </div>

                <GlassCard className="p-6">
                    <h3 className="font-semibold mb-4">Per-Station Breakdown</h3>
                    {stats.stations.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No listener data available yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead><tr className="border-b border-border/50 text-muted-foreground">
                                    <th className="text-left py-2 font-medium">Station</th>
                                    <th className="text-right py-2 font-medium">Sessions</th>
                                    <th className="text-right py-2 font-medium">Unique</th>
                                    <th className="text-right py-2 font-medium">Plays</th>
                                </tr></thead>
                                <tbody>
                                    {stats.stations.map((s: any) => (
                                        <tr key={s.id} className="border-b border-border/20">
                                            <td className="py-3 font-medium">{s.name}</td>
                                            <td className="py-3 text-right">{s.sessions?.toLocaleString()}</td>
                                            <td className="py-3 text-right">{s.unique?.toLocaleString()}</td>
                                            <td className="py-3 text-right">{s.plays?.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </GlassCard>
            </div>
        </AppLayout>
    );
}

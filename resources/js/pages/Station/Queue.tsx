import { Head, usePage } from '@inertiajs/react';
import axios from 'axios';
import { ListOrdered, Music, Clock, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import AppLayout from '@/layouts/app-layout';

interface QueueItem { id: string; media?: { title: string; artist: string; duration: number }; playlist?: { name: string }; cued_at: string; played_at: string | null; is_played: boolean; }

export default function Queue() {
    const { station } = usePage<{ station: { id: string; name: string } }>().props;
    const [queue, setQueue] = useState<QueueItem[]>([]);

    useEffect(() => {
        fetchQueue();
        const interval = setInterval(fetchQueue, 15000);
        return () => clearInterval(interval);
    }, []);

    const fetchQueue = () => axios.get(`/api/stations/${station.id}/queue`).then(r => setQueue(r.data.data || []));

    const upcoming = queue.filter(q => !q.is_played);
    const played = queue.filter(q => q.is_played);

    const formatDuration = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

    return (
        <AppLayout breadcrumbs={[{ title: station.name, href: `/station/${station.id}` }, { title: 'Queue', href: '#' }]}>
            <Head title="Play Queue" />
            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold flex items-center gap-3 mb-2"><ListOrdered className="h-8 w-8 text-primary" /> Play Queue</h1>
                <p className="text-muted-foreground mb-8">Upcoming and recently played tracks. Updates every 15 seconds.</p>

                <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><Clock className="h-5 w-5 text-amber-400" /> Upcoming ({upcoming.length})</h2>
                <div className="space-y-2 mb-8">
                    {upcoming.length === 0 ? (
                        <GlassCard className="p-8 text-center border-dashed"><p className="text-sm text-muted-foreground">Queue is empty.</p></GlassCard>
                    ) : upcoming.map((q, i) => (
                        <GlassCard key={q.id} className="p-3 flex items-center gap-3">
                            <span className="text-lg font-bold text-muted-foreground w-8 text-center">{i + 1}</span>
                            <div className="h-9 w-9 rounded bg-indigo-500/10 flex items-center justify-center shrink-0"><Music className="h-4 w-4 text-indigo-400" /></div>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium truncate">{q.media?.title || 'Unknown'}</p>
                                <p className="text-xs text-muted-foreground truncate">{q.media?.artist || 'Unknown'} · {q.playlist?.name || ''}</p>
                            </div>
                            <span className="text-xs text-muted-foreground">{formatDuration(q.media?.duration || 0)}</span>
                        </GlassCard>
                    ))}
                </div>

                <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><CheckCircle className="h-5 w-5 text-green-400" /> Recently Played ({played.length})</h2>
                <div className="space-y-2">
                    {played.slice(0, 15).map(q => (
                        <GlassCard key={q.id} className="p-3 flex items-center gap-3 opacity-60">
                            <div className="h-9 w-9 rounded bg-green-500/10 flex items-center justify-center shrink-0"><CheckCircle className="h-4 w-4 text-green-400" /></div>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium truncate">{q.media?.title || 'Unknown'}</p>
                                <p className="text-xs text-muted-foreground truncate">{q.media?.artist || 'Unknown'}</p>
                            </div>
                            <span className="text-xs text-muted-foreground">{q.played_at ? new Date(q.played_at).toLocaleTimeString() : ''}</span>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

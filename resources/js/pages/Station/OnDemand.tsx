import { Head, usePage } from '@inertiajs/react';
import axios from 'axios';
import { Download, Music, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';

interface MediaItem { id: string; title: string; artist: string; album: string; duration: number; file_path: string; }

export default function OnDemand() {
    const { station } = usePage<{ station: { id: string; name: string } }>().props;
    const [media, setMedia] = useState<MediaItem[]>([]);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    useEffect(() => { fetchMedia(); }, [page, search]);

    const fetchMedia = async () => {
        const res = await axios.get(`/api/stations/${station.id}/on-demand`, { params: { search, page } });
        setMedia(res.data.data || []);
        setLastPage(res.data.last_page || 1);
    };

    const formatDuration = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

    return (
        <AppLayout breadcrumbs={[{ title: station.name, href: `/station/${station.id}` }, { title: 'On-Demand', href: '#' }]}>
            <Head title="On-Demand Media" />
            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-3"><Music className="h-8 w-8 text-primary" /> On-Demand Media</h1>
                        <p className="mt-2 text-muted-foreground">Browse and download available tracks.</p>
                    </div>
                </div>

                <div className="relative mb-6">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input className="pl-10" placeholder="Search by title, artist, or album..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
                </div>

                <div className="space-y-2">
                    {media.length === 0 ? (
                        <GlassCard className="p-12 text-center border-dashed">
                            <Music className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                            <p className="text-sm text-muted-foreground">No tracks available.</p>
                        </GlassCard>
                    ) : media.map(m => (
                        <GlassCard key={m.id} className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0">
                                    <Music className="h-5 w-5 text-indigo-400" />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-medium text-sm truncate">{m.title || 'Untitled'}</h3>
                                    <p className="text-xs text-muted-foreground truncate">{m.artist || 'Unknown Artist'} · {m.album || ''} · {formatDuration(m.duration || 0)}</p>
                                </div>
                            </div>
                            <Button variant="outline" size="sm" onClick={() => window.location.href = `/api/stations/${station.id}/on-demand/${m.id}/download`}>
                                <Download className="h-4 w-4" />
                            </Button>
                        </GlassCard>
                    ))}
                </div>

                {lastPage > 1 && (
                    <div className="flex justify-center gap-2 mt-6">
                        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
                        <span className="text-sm text-muted-foreground flex items-center">Page {page} of {lastPage}</span>
                        <Button variant="outline" size="sm" disabled={page >= lastPage} onClick={() => setPage(p => p + 1)}>Next</Button>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

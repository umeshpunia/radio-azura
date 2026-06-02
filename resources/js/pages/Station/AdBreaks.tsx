import { Head } from '@inertiajs/react';
import axios from 'axios';
import { Megaphone, Plus, Trash2, Play, Pause } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { GlassCard } from '@/components/ui/glass-card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { confirmAction } from '@/lib/alerts';

interface Ad { id: string; name: string; type: string; audio_path: string; duration_seconds: number; priority: number; is_active: boolean; }

export default function AdBreaks({ station }: { station: any }) {
    const [ads, setAds] = useState<Ad[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [form, setForm] = useState({ name: '', type: 'mid_roll', priority: '5' });
    const [audioFile, setAudioFile] = useState<File | null>(null);

    useEffect(() => { fetchAds(); }, []);
    const fetchAds = async () => { const res = await axios.get(`/api/stations/${station.id}/ad-breaks`); setAds(res.data.data || []); };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!audioFile) return;
        const fd = new FormData();
        fd.append('name', form.name);
        fd.append('type', form.type);
        fd.append('priority', form.priority);
        fd.append('audio', audioFile);
        await axios.post(`/api/stations/${station.id}/ad-breaks`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setIsOpen(false);
        setForm({ name: '', type: 'mid_roll', priority: '5' });
        setAudioFile(null);
        fetchAds();
    };

    const handleToggle = async (ad: Ad) => { await axios.put(`/api/stations/${station.id}/ad-breaks/${ad.id}`, { is_active: !ad.is_active }); fetchAds(); };
    const handleDelete = async (id: string) => { if (!(await confirmAction("Confirm Action", 'Delete?'))) return; await axios.delete(`/api/stations/${station.id}/ad-breaks/${id}`); fetchAds(); };

    return (
        <AppLayout breadcrumbs={[{ title: 'Stations', href: '/station/manage' }, { title: station.name, href: `/station/${station.id}` }, { title: 'Ad Breaks', href: '#' }]}>
            <Head title={`Ad Breaks — ${station.name}`} />
            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-3"><Megaphone className="h-8 w-8 text-primary" /> Ad Breaks</h1>
                        <p className="mt-2 text-muted-foreground">Manage pre-roll and mid-roll ad insertion for {station.name}.</p>
                    </div>
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Add Ad</Button></DialogTrigger>
                        <DialogContent>
                            <DialogHeader><DialogTitle>Add Ad Break</DialogTitle><DialogDescription>Upload audio and schedule an ad break.</DialogDescription></DialogHeader>
                            <form onSubmit={handleCreate} className="grid gap-4 py-4">
                                <div className="grid gap-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required placeholder="Sponsor Ad #1" /></div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2"><Label>Type</Label>
                                        <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
                                            <option value="pre_roll">Pre-Roll</option><option value="mid_roll">Mid-Roll</option>
                                        </select>
                                    </div>
                                    <div className="grid gap-2"><Label>Priority (1-10)</Label><Input type="number" min="1" max="10" value={form.priority} onChange={e => setForm({...form, priority: e.target.value})} /></div>
                                </div>
                                <div className="grid gap-2"><Label>Audio File</Label><Input type="file" accept="audio/*" onChange={e => setAudioFile(e.target.files?.[0] || null)} required /></div>
                                <div className="flex justify-end gap-2 mt-2"><Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button><Button type="submit">Upload</Button></div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="space-y-3">
                    {ads.length === 0 ? (
                        <GlassCard className="p-12 text-center border-dashed"><Megaphone className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No ad breaks configured.</p></GlassCard>
                    ) : ads.map(ad => (
                        <GlassCard key={ad.id} className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${ad.type === 'pre_roll' ? 'bg-amber-500/10' : 'bg-blue-500/10'}`}>
                                    <Megaphone className={`h-5 w-5 ${ad.type === 'pre_roll' ? 'text-amber-400' : 'text-blue-400'}`} />
                                </div>
                                <div>
                                    <h3 className="font-medium text-sm">{ad.name}</h3>
                                    <div className="flex gap-2 text-xs text-muted-foreground mt-0.5">
                                        <span className={`px-1.5 py-0.5 rounded border ${ad.type === 'pre_roll' ? 'border-amber-500/20 text-amber-400' : 'border-blue-500/20 text-blue-400'}`}>{ad.type === 'pre_roll' ? 'Pre-Roll' : 'Mid-Roll'}</span>
                                        <span>Priority: {ad.priority}</span>
                                        <span>{ad.duration_seconds}s</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => handleToggle(ad)}>{ad.is_active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</Button>
                                <Button variant="destructive" size="sm" onClick={() => handleDelete(ad.id)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

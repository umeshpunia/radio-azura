import { confirmAction } from '@/lib/alerts';
import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { Radio, Plus, Trash2, Pencil, Wifi, WifiOff } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import axios from 'axios';

interface Relay { id: string; name: string; url: string; port: number; mount: string; type: string; is_active: boolean; station?: { id: string; name: string; }; }

export default function Relays() {
    const [relays, setRelays] = useState<Relay[]>([]);
    const [stations, setStations] = useState<any[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [form, setForm] = useState({ station_id: '', name: '', url: '', port: '8000', mount: '/stream', password: '', type: 'icecast' });

    useEffect(() => { fetchRelays(); fetchStations(); }, []);
    const fetchRelays = async () => { const res = await axios.get('/api/admin/relays'); setRelays(res.data.data || []); };
    const fetchStations = async () => { const res = await axios.get('/api/admin/stations'); setStations(res.data.data || []); };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        await axios.post('/api/admin/relays', { ...form, port: parseInt(form.port) });
        setIsOpen(false);
        setForm({ station_id: '', name: '', url: '', port: '8000', mount: '/stream', password: '', type: 'icecast' });
        fetchRelays();
    };

    const handleToggle = async (r: Relay) => { await axios.put(`/api/admin/relays/${r.id}`, { is_active: !r.is_active }); fetchRelays(); };
    const handleDelete = async (id: string) => { if (!(await confirmAction("Confirm Action", 'Delete this relay?'))) return; await axios.delete(`/api/admin/relays/${id}`); fetchRelays(); };

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin', href: '/admin' }, { title: 'Remote Relays', href: '#' }]}>
            <Head title="Remote Relays" />
            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-3"><Radio className="h-8 w-8 text-primary" /> Remote Relays</h1>
                        <p className="mt-2 text-muted-foreground">Manage remote Icecast/Shoutcast relay connections.</p>
                    </div>
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Add Relay</Button></DialogTrigger>
                        <DialogContent>
                            <DialogHeader><DialogTitle>Add Remote Relay</DialogTitle><DialogDescription>Connect to a remote streaming server.</DialogDescription></DialogHeader>
                            <form onSubmit={handleCreate} className="grid gap-4 py-4">
                                <div className="grid gap-2"><Label>Station</Label>
                                    <select value={form.station_id} onChange={e => setForm({...form, station_id: e.target.value})} className="rounded-md border border-border bg-background px-3 py-2 text-sm" required>
                                        <option value="">Select station...</option>
                                        {stations.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                                <div className="grid gap-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required placeholder="CDN Relay #1" /></div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2"><Label>URL</Label><Input value={form.url} onChange={e => setForm({...form, url: e.target.value})} required placeholder="relay.example.com" /></div>
                                    <div className="grid gap-2"><Label>Port</Label><Input type="number" value={form.port} onChange={e => setForm({...form, port: e.target.value})} /></div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2"><Label>Mount Point</Label><Input value={form.mount} onChange={e => setForm({...form, mount: e.target.value})} /></div>
                                    <div className="grid gap-2"><Label>Type</Label>
                                        <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
                                            <option value="icecast">Icecast</option><option value="shoutcast">Shoutcast</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="grid gap-2"><Label>Password</Label><Input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} /></div>
                                <div className="flex justify-end gap-2 mt-2"><Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button><Button type="submit">Create</Button></div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="space-y-3">
                    {relays.length === 0 ? (
                        <GlassCard className="p-12 text-center border-dashed"><Radio className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No remote relays configured.</p></GlassCard>
                    ) : relays.map(r => (
                        <GlassCard key={r.id} className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                {r.is_active ? <Wifi className="h-5 w-5 text-green-400" /> : <WifiOff className="h-5 w-5 text-neutral-500" />}
                                <div>
                                    <h3 className="font-medium text-sm">{r.name}</h3>
                                    <p className="text-xs text-muted-foreground">{r.url}:{r.port}{r.mount} · {r.type} · {r.station?.name}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => handleToggle(r)}>{r.is_active ? 'Disable' : 'Enable'}</Button>
                                <Button variant="destructive" size="sm" onClick={() => handleDelete(r.id)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

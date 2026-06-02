import { Head } from '@inertiajs/react';
import axios from 'axios';
import { Mic, Plus, Trash2, RefreshCw, Copy, Check, UserX, UserCheck } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { GlassCard } from '@/components/ui/glass-card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { confirmAction } from '@/lib/alerts';

interface DjAccount {
    id: string; display_name: string; username: string; is_active: boolean; created_at: string;
}

export default function DjAccounts({ station }: { station: any }) {
    const [djs, setDjs] = useState<DjAccount[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => { fetchDjs(); }, []);

    const fetchDjs = async () => {
        const res = await axios.get(`/api/stations/${station.id}/dj-accounts`);
        setDjs(res.data.data || []);
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        const res = await axios.post(`/api/stations/${station.id}/dj-accounts`, { display_name: name, username });
        setGeneratedPassword(res.data.plain_password);
        fetchDjs();
    };

    const handleResetPassword = async (id: string) => {
        if (!(await confirmAction("Confirm Action", 'Reset this DJ\'s password?'))) return;
        const res = await axios.post(`/api/stations/${station.id}/dj-accounts/${id}/reset-password`);
        setGeneratedPassword(res.data.plain_password);
        setIsOpen(true);
    };

    const handleToggle = async (dj: DjAccount) => {
        await axios.put(`/api/stations/${station.id}/dj-accounts/${dj.id}`, { is_active: !dj.is_active });
        fetchDjs();
    };

    const handleDelete = async (id: string) => {
        if (!(await confirmAction("Confirm Action", 'Delete this DJ account?'))) return;
        await axios.delete(`/api/stations/${station.id}/dj-accounts/${id}`);
        fetchDjs();
    };

    const copyPassword = () => {
        if (generatedPassword) { navigator.clipboard.writeText(generatedPassword); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Stations', href: '/station/manage' }, { title: station.name, href: `/station/${station.id}` }, { title: 'DJ Accounts', href: '#' }]}>
            <Head title={`DJ Accounts — ${station.name}`} />
            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                            <Mic className="h-8 w-8 text-primary" /> DJ Accounts
                        </h1>
                        <p className="mt-2 text-muted-foreground">Manage live DJ streamer accounts for {station.name}.</p>
                    </div>
                    <Dialog open={isOpen} onOpenChange={(o) => { setIsOpen(o); if (!o) { setGeneratedPassword(null); setName(''); setUsername(''); setCopied(false); } }}>
                        <DialogTrigger asChild><Button onClick={() => setGeneratedPassword(null)}><Plus className="mr-2 h-4 w-4" /> Add DJ</Button></DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{generatedPassword ? 'DJ Credentials' : 'Create DJ Account'}</DialogTitle>
                                <DialogDescription>{generatedPassword ? 'Copy these credentials now.' : 'Create a new live DJ account.'}</DialogDescription>
                            </DialogHeader>
                            {generatedPassword ? (
                                <div className="space-y-4 py-4">
                                    <div className="bg-muted p-4 rounded-lg font-mono text-sm break-all">{generatedPassword}</div>
                                    <Button onClick={copyPassword} className="w-full">{copied ? <><Check className="mr-2 h-4 w-4" /> Copied!</> : <><Copy className="mr-2 h-4 w-4" /> Copy Password</>}</Button>
                                    <Button variant="outline" className="w-full" onClick={() => setIsOpen(false)}>Done</Button>
                                </div>
                            ) : (
                                <form onSubmit={handleCreate} className="grid gap-4 py-4">
                                    <div className="grid gap-2"><Label>Display Name</Label><Input value={name} onChange={e => setName(e.target.value)} required placeholder="DJ Cool" /></div>
                                    <div className="grid gap-2"><Label>Username</Label><Input value={username} onChange={e => setUsername(e.target.value)} required placeholder="dj_cool" /></div>
                                    <div className="flex justify-end gap-2 mt-2">
                                        <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                                        <Button type="submit">Create</Button>
                                    </div>
                                </form>
                            )}
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Connection Info for 3rd-party streaming software */}
                <GlassCard className="p-6 mb-6">
                    <h3 className="font-semibold text-lg mb-1">🎧 Connection Info for Streaming Software</h3>
                    <p className="text-sm text-muted-foreground mb-4">Use these settings in BUTT, Mixxx, RadioBoss, SAM Broadcaster, or any Icecast-compatible client.</p>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {[
                            { label: 'Server / Host', value: window.location.hostname },
                            { label: 'Port', value: '8000' },
                            { label: 'Mount Point', value: station.mount_points?.[0]?.path || `/live_${station.id}` },
                            { label: 'Protocol', value: 'Icecast2' },
                            { label: 'Encoding', value: 'MP3 / OGG Vorbis / FLAC' },
                            { label: 'Default Username', value: 'source (for Admin)' },
                            { label: 'Station Password', value: station.mount_points?.[0]?.source_password || station.source_password || 'Not generated' },
                        ].map(item => (
                            <div key={item.label} className="flex items-center justify-between bg-muted/30 rounded-lg px-3 py-2.5 border border-border/30">
                                <div>
                                    <span className="block text-xs text-muted-foreground">{item.label}</span>
                                    <span className="text-sm font-mono font-medium">{item.value}</span>
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => { navigator.clipboard.writeText(item.value); }}>
                                    <Copy className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 p-3 rounded-lg bg-blue-500/5 border border-blue-500/10">
                        <p className="text-xs text-blue-400">
                            <strong>BUTT:</strong> Settings → Server → Type: Icecast · Address: {window.location.hostname} · Port: 8000 · Mount: {station.mount_points?.[0]?.path || `/live_${station.id}`}<br />
                            <strong>Mixxx:</strong> Preferences → Live Broadcasting → Type: Icecast2 → Host: {window.location.hostname}<br />
                            <strong>RadioBoss:</strong> Options → Encoders → Add → Icecast → Server: {window.location.hostname}:8000
                        </p>
                    </div>
                </GlassCard>

                <div className="grid gap-4">
                    {djs.length === 0 ? (
                        <GlassCard className="p-12 text-center flex flex-col items-center border-dashed">
                            <Mic className="h-12 w-12 text-muted-foreground/50 mb-4" />
                            <h3 className="text-lg font-medium">No DJ accounts</h3>
                            <p className="text-sm text-muted-foreground mt-1">Create your first DJ account to enable live broadcasting.</p>
                        </GlassCard>
                    ) : djs.map(dj => (
                        <GlassCard key={dj.id} className="p-5 flex items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="font-semibold">{dj.display_name}</h3>
                                    <span className={`text-xs px-2 py-0.5 rounded-full border ${dj.is_active ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                        {dj.is_active ? 'Active' : 'Disabled'}
                                    </span>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1 font-mono">@{dj.username}</p>
                            </div>
                            <div className="flex gap-2 shrink-0">
                                <Button variant="outline" size="sm" onClick={() => handleToggle(dj)}>
                                    {dj.is_active ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                                </Button>
                                <Button variant="outline" size="sm" onClick={() => handleResetPassword(dj.id)}><RefreshCw className="h-4 w-4" /></Button>
                                <Button variant="destructive" size="sm" onClick={() => handleDelete(dj.id)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

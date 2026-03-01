import { confirmAction } from '@/lib/alerts';
import { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { Server, Plus, Trash2, Pencil } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import axios from 'axios';
import { router } from '@inertiajs/react';

interface MountPointItem {
    id: string; path: string; port: number; max_listeners: number | null; status: string;
    station_id: string | null; station?: { id: string; name: string };
}

export default function MountPoints({ mountPoints: initial }: { mountPoints: MountPointItem[] }) {
    const [mounts, setMounts] = useState(initial || []);
    const [isOpen, setIsOpen] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [form, setForm] = useState({ path: '', port: '8000', max_listeners: '', status: 'available' });

    const resetForm = () => { setForm({ path: '', port: '8000', max_listeners: '', status: 'available' }); setEditId(null); };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const payload = { path: form.path, port: parseInt(form.port), max_listeners: form.max_listeners ? parseInt(form.max_listeners) : null, status: form.status };
        if (editId) {
            await axios.put(`/admin/mount-points/${editId}`, payload);
        } else {
            await axios.post('/admin/mount-points', payload);
        }
        setIsOpen(false);
        resetForm();
        router.reload();
    };

    const handleEdit = (m: MountPointItem) => {
        setForm({ path: m.path, port: String(m.port), max_listeners: m.max_listeners ? String(m.max_listeners) : '', status: m.status });
        setEditId(m.id);
        setIsOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!(await confirmAction("Confirm Action", 'Delete this mount point?'))) return;
        await axios.delete(`/admin/mount-points/${id}`);
        router.reload();
    };

    const statusColor = (s: string) => {
        if (s === 'available') return 'bg-green-500/10 text-green-400 border-green-500/20';
        if (s === 'assigned') return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
        return 'bg-neutral-500/10 text-neutral-400 border-neutral-500/20';
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin', href: '/admin/users' }, { title: 'Mount Points', href: '/admin/mount-points' }]}>
            <Head title="Mount Points" />
            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                            <Server className="h-8 w-8 text-primary" /> Mount Points
                        </h1>
                        <p className="mt-2 text-muted-foreground">Manage Icecast mount points for stations.</p>
                    </div>
                    <Dialog open={isOpen} onOpenChange={(o) => { setIsOpen(o); if (!o) resetForm(); }}>
                        <DialogTrigger asChild><Button onClick={resetForm}><Plus className="mr-2 h-4 w-4" /> Add Mount Point</Button></DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{editId ? 'Edit Mount Point' : 'Create Mount Point'}</DialogTitle>
                                <DialogDescription>Configure mount point settings.</DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                                <div className="grid gap-2"><Label>Path</Label><Input value={form.path} onChange={e => setForm({...form, path: e.target.value})} required placeholder="/radio" /></div>
                                <div className="grid gap-2"><Label>Port</Label><Input type="number" value={form.port} onChange={e => setForm({...form, port: e.target.value})} required /></div>
                                <div className="grid gap-2"><Label>Max Listeners (optional)</Label><Input type="number" value={form.max_listeners} onChange={e => setForm({...form, max_listeners: e.target.value})} placeholder="Unlimited" /></div>
                                <div className="grid gap-2">
                                    <Label>Status</Label>
                                    <select className="rounded-md border px-3 py-2 text-sm bg-background" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                                        <option value="available">Available</option>
                                        <option value="assigned">Assigned</option>
                                        <option value="disabled">Disabled</option>
                                    </select>
                                </div>
                                <div className="flex justify-end gap-2 mt-2">
                                    <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                                    <Button type="submit">{editId ? 'Update' : 'Create'}</Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
                <div className="grid gap-4">
                    {(initial || []).length === 0 ? (
                        <GlassCard className="p-12 text-center flex flex-col items-center border-dashed">
                            <Server className="h-12 w-12 text-muted-foreground/50 mb-4" />
                            <h3 className="text-lg font-medium">No mount points</h3>
                            <p className="text-sm text-muted-foreground mt-1">Create mount points for your stations.</p>
                        </GlassCard>
                    ) : initial.map(m => (
                        <GlassCard key={m.id} className="p-5 flex items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="font-semibold font-mono">{m.path}</h3>
                                    <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColor(m.status)}`}>{m.status}</span>
                                </div>
                                <div className="mt-1 flex gap-3 text-xs text-muted-foreground">
                                    <span>Port: {m.port}</span>
                                    <span>Listeners: {m.max_listeners ?? '∞'}</span>
                                    {m.station && <span>Station: {m.station.name}</span>}
                                </div>
                            </div>
                            <div className="flex gap-2 shrink-0">
                                <Button variant="outline" size="sm" onClick={() => handleEdit(m)}><Pencil className="h-4 w-4" /></Button>
                                {!m.station_id && <Button variant="destructive" size="sm" onClick={() => handleDelete(m.id)}><Trash2 className="h-4 w-4" /></Button>}
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

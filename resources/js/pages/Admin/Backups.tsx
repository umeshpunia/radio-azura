import { confirmAction } from '@/lib/alerts';
import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { Database, Download, Trash2, Plus, Loader2 } from 'lucide-react';
import axios from 'axios';

interface Backup { name: string; path: string; size_human: string; created_at: string; }

export default function Backups() {
    const [backups, setBackups] = useState<Backup[]>([]);
    const [creating, setCreating] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => { fetchBackups(); }, []);
    const fetchBackups = async () => { const res = await axios.get('/api/admin/backups'); setBackups(res.data.data || []); };

    const handleCreate = async () => {
        setCreating(true);
        try {
            const res = await axios.post('/api/admin/backups');
            setMessage(res.data.message);
            fetchBackups();
        } catch (e: any) {
            setMessage(e.response?.data?.message || 'Backup failed.');
        }
        setCreating(false);
        setTimeout(() => setMessage(''), 4000);
    };

    const handleDownload = (path: string) => { window.location.href = `/api/admin/backups/download?file=${encodeURIComponent(path)}`; };

    const handleDelete = async (path: string) => {
        if (!(await confirmAction("Confirm Action", 'Delete this backup?'))) return;
        await axios.delete('/api/admin/backups', { data: { file: path } });
        fetchBackups();
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin', href: '/admin' }, { title: 'Backups', href: '#' }]}>
            <Head title="Backups" />
            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-3"><Database className="h-8 w-8 text-primary" /> Backups</h1>
                        <p className="mt-2 text-muted-foreground">Create and manage database backups.</p>
                    </div>
                    <Button onClick={handleCreate} disabled={creating}>
                        {creating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...</> : <><Plus className="mr-2 h-4 w-4" /> Create Backup</>}
                    </Button>
                </div>

                {message && <div className="mb-6 px-4 py-3 rounded-lg bg-green-500/10 text-green-400 text-sm border border-green-500/20">{message}</div>}

                <div className="space-y-3">
                    {backups.length === 0 ? (
                        <GlassCard className="p-12 text-center border-dashed">
                            <Database className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                            <p className="text-sm text-muted-foreground">No backups yet. Create one to get started.</p>
                        </GlassCard>
                    ) : backups.map(b => (
                        <GlassCard key={b.name} className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                                    <Database className="h-5 w-5 text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="font-medium text-sm">{b.name}</h3>
                                    <p className="text-xs text-muted-foreground">{b.size_human} · {b.created_at}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => handleDownload(b.path)}><Download className="h-4 w-4" /></Button>
                                <Button variant="destructive" size="sm" onClick={() => handleDelete(b.path)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

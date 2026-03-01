import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { ClipboardList, Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import axios from 'axios';

interface LogEntry { id: number; user_id: string; user?: { name: string; email: string }; action: string; entity_type: string; entity_id: string; changes: any; created_at: string; }

export default function AuditLogs() {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [filterAction, setFilterAction] = useState('');

    useEffect(() => { fetchLogs(); }, [page, filterAction]);

    const fetchLogs = async () => {
        const params: any = { page };
        if (filterAction) params.action = filterAction;
        const res = await axios.get('/api/admin/audit-logs', { params });
        setLogs(res.data.data || []);
        setLastPage(res.data.last_page || 1);
    };

    const actionColor = (a: string) => {
        if (a === 'create') return 'bg-green-500/10 text-green-400';
        if (a === 'update') return 'bg-blue-500/10 text-blue-400';
        if (a === 'delete') return 'bg-red-500/10 text-red-400';
        return 'bg-gray-500/10 text-gray-400';
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin', href: '/admin' }, { title: 'Audit Logs', href: '#' }]}>
            <Head title="Audit Logs" />
            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold flex items-center gap-3 mb-2"><ClipboardList className="h-8 w-8 text-primary" /> Audit Logs</h1>
                <p className="text-muted-foreground mb-6">Track all changes made across the system.</p>

                <div className="flex gap-2 mb-6">
                    {['', 'create', 'update', 'delete'].map(a => (
                        <Button key={a} variant={filterAction === a ? 'default' : 'outline'} size="sm" onClick={() => { setFilterAction(a); setPage(1); }}>
                            {a || 'All'}
                        </Button>
                    ))}
                </div>

                <div className="space-y-2">
                    {logs.length === 0 ? (
                        <GlassCard className="p-12 text-center border-dashed">
                            <ClipboardList className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                            <p className="text-sm text-muted-foreground">No audit log entries found.</p>
                        </GlassCard>
                    ) : logs.map(l => (
                        <GlassCard key={l.id} className="p-4">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${actionColor(l.action)}`}>{l.action}</span>
                                    <div>
                                        <p className="text-sm font-medium">{l.entity_type} <span className="text-muted-foreground font-mono text-xs">#{l.entity_id?.slice(0, 8)}</span></p>
                                        <p className="text-xs text-muted-foreground">by {l.user?.name || 'System'} · {new Date(l.created_at).toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>
                            {l.changes && (
                                <pre className="mt-2 text-xs bg-black/20 rounded p-2 overflow-x-auto max-h-32">{JSON.stringify(l.changes, null, 2)}</pre>
                            )}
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

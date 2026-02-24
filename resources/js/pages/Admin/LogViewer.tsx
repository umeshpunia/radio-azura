import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { FileText, RefreshCw, Filter } from 'lucide-react';
import axios from 'axios';

interface LogFile {
    name: string;
    size: number;
    modified: string;
    channel: string;
}

const LEVELS = ['ALL', 'DEBUG', 'INFO', 'WARNING', 'ERROR', 'CRITICAL'];
const CHANNEL_COLORS: Record<string, string> = {
    application: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    streaming: 'bg-green-500/10 text-green-400 border-green-500/20',
    security: 'bg-red-500/10 text-red-400 border-red-500/20',
    audit: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    other: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
};

export default function LogViewer() {
    const [files, setFiles] = useState<LogFile[]>([]);
    const [selectedFile, setSelectedFile] = useState<string | null>(null);
    const [entries, setEntries] = useState<string[]>([]);
    const [level, setLevel] = useState('ALL');
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState({ total: 0, last_page: 1 });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchFiles();
    }, []);

    useEffect(() => {
        if (selectedFile) {
            fetchEntries();
        }
    }, [selectedFile, level, page]);

    const fetchFiles = async () => {
        const res = await axios.get('/api/admin/logs');
        setFiles(res.data.data || []);
    };

    const fetchEntries = async () => {
        setLoading(true);
        try {
            const params: Record<string, string | number> = { file: selectedFile!, page };
            if (level !== 'ALL') params.level = level;
            const res = await axios.get('/api/admin/logs/show', { params });
            setEntries(res.data.data || []);
            setMeta(res.data.meta || { total: 0, last_page: 1 });
        } catch {
            setEntries([]);
        }
        setLoading(false);
    };

    const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / 1048576).toFixed(1)} MB`;
    };

    const getLineClass = (line: string) => {
        const upper = line.toUpperCase();
        if (upper.includes('.ERROR:') || upper.includes('[ERROR]')) return 'text-red-400';
        if (upper.includes('.WARNING:') || upper.includes('[WARNING]')) return 'text-amber-400';
        if (upper.includes('.CRITICAL:') || upper.includes('[CRITICAL]')) return 'text-red-500 font-bold';
        if (upper.includes('.INFO:') || upper.includes('[INFO]')) return 'text-blue-300';
        return 'text-muted-foreground';
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin', href: '/admin/users' }, { title: 'Log Viewer', href: '/admin/logs' }]}>
            <Head title="Log Viewer" />

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                            <FileText className="h-8 w-8 text-primary" />
                            Log Viewer
                        </h1>
                        <p className="mt-2 text-muted-foreground">Browse application, streaming, security, and audit logs.</p>
                    </div>
                    <Button variant="outline" onClick={fetchFiles}>
                        <RefreshCw className="h-4 w-4 mr-2" /> Refresh
                    </Button>
                </div>

                {/* File List */}
                {!selectedFile && (
                    <div className="grid gap-3">
                        {files.length === 0 ? (
                            <GlassCard className="p-8 text-center">
                                <p className="text-muted-foreground">No log files found.</p>
                            </GlassCard>
                        ) : (
                            files.map((f) => (
                                <GlassCard
                                    key={f.name}
                                    className="p-4 flex items-center justify-between cursor-pointer hover:bg-muted/50 transition-colors"
                                    onClick={() => { setSelectedFile(f.name); setPage(1); }}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className={`text-xs px-2 py-0.5 rounded-full border ${CHANNEL_COLORS[f.channel] || CHANNEL_COLORS.other}`}>
                                            {f.channel}
                                        </span>
                                        <span className="font-medium">{f.name}</span>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                        <span>{formatSize(f.size)}</span>
                                        <span>{f.modified}</span>
                                    </div>
                                </GlassCard>
                            ))
                        )}
                    </div>
                )}

                {/* Log Entries */}
                {selectedFile && (
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <Button variant="outline" size="sm" onClick={() => { setSelectedFile(null); setEntries([]); }}>
                                ← Back
                            </Button>
                            <span className="font-semibold">{selectedFile}</span>
                            <div className="ml-auto flex items-center gap-2">
                                <Filter className="h-4 w-4 text-muted-foreground" />
                                {LEVELS.map((l) => (
                                    <Button key={l} size="sm" variant={level === l ? 'default' : 'outline'} onClick={() => { setLevel(l); setPage(1); }}>
                                        {l}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <GlassCard className="p-4 font-mono text-xs max-h-[600px] overflow-y-auto">
                            {loading ? (
                                <p className="text-muted-foreground">Loading...</p>
                            ) : entries.length === 0 ? (
                                <p className="text-muted-foreground">No entries found.</p>
                            ) : (
                                entries.map((line, i) => (
                                    <div key={i} className={`py-0.5 whitespace-pre-wrap break-all ${getLineClass(line)}`}>{line}</div>
                                ))
                            )}
                        </GlassCard>

                        {meta.last_page > 1 && (
                            <div className="flex justify-center gap-2 mt-4">
                                <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
                                <span className="text-sm text-muted-foreground flex items-center">{page} / {meta.last_page}</span>
                                <Button size="sm" variant="outline" disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)}>Next</Button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

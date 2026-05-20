import { Head } from '@inertiajs/react';
import axios from 'axios';
import { HardDrive, Download, Trash2, Disc, Settings2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { confirmAction } from '@/lib/alerts';

interface Recording {
    id: string; filename: string; format: string; formatted_size: string; formatted_duration: string;
    started_at: string; ended_at: string | null; status: string; dj_account?: { display_name: string };
}

export default function LiveRecordings({ station }: { station: any }) {
    const [recordings, setRecordings] = useState<Recording[]>([]);
    const [autoRecord, setAutoRecord] = useState(station.auto_record_live ?? false);
    const [recFormat, setRecFormat] = useState(station.recording_format ?? 'mp3');
    const [saving, setSaving] = useState(false);

    useEffect(() => { fetchRecordings(); }, []);

    const fetchRecordings = async () => {
        try {
            const res = await axios.get(`/api/stations/${station.id}/recordings`);
            setRecordings(res.data.data || []);
        } catch {}
    };

    const handleSaveSettings = async () => {
        setSaving(true);
        await axios.put(`/api/stations/${station.id}/recordings/settings`, { auto_record_live: autoRecord, recording_format: recFormat });
        setSaving(false);
    };

    const handleDelete = async (id: string) => {
        if (!(await confirmAction("Confirm Action", 'Delete this recording?'))) return;
        await axios.delete(`/api/stations/${station.id}/recordings/${id}`);
        fetchRecordings();
    };

    const statusColor = (s: string) => {
        if (s === 'recording') return 'bg-red-500/10 text-red-400 border-red-500/20';
        if (s === 'completed') return 'bg-green-500/10 text-green-400 border-green-500/20';
        return 'bg-neutral-500/10 text-neutral-400 border-neutral-500/20';
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Stations', href: '/station/manage' }, { title: station.name, href: `/station/${station.id}` }, { title: 'Recordings', href: '#' }]}>
            <Head title={`Live Recordings — ${station.name}`} />
            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                            <Disc className="h-8 w-8 text-primary" /> Live Recordings
                        </h1>
                        <p className="mt-2 text-muted-foreground">Auto-recorded live DJ broadcasts for {station.name}.</p>
                    </div>
                </div>

                {/* Settings */}
                <GlassCard className="p-6 mb-6">
                    <h3 className="font-semibold flex items-center gap-2 mb-4"><Settings2 className="h-5 w-5" /> Recording Settings</h3>
                    <div className="flex flex-wrap items-end gap-6">
                        <div className="flex items-center gap-3">
                            <Label className="text-sm">Auto-Record Live</Label>
                            <button onClick={() => setAutoRecord(!autoRecord)} className={`w-12 h-7 rounded-full transition-colors relative ${autoRecord ? 'bg-primary' : 'bg-muted'}`}>
                                <div className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-transform ${autoRecord ? 'translate-x-6' : 'translate-x-1'}`} />
                            </button>
                        </div>
                        <div className="flex items-center gap-2">
                            <Label className="text-sm">Format</Label>
                            <select className="rounded-md border px-3 py-1.5 text-sm bg-background" value={recFormat} onChange={e => setRecFormat(e.target.value)}>
                                <option value="mp3">MP3</option>
                                <option value="ogg">OGG</option>
                                <option value="flac">FLAC</option>
                            </select>
                        </div>
                        <Button size="sm" onClick={handleSaveSettings} disabled={saving}>{saving ? 'Saving...' : 'Save Settings'}</Button>
                    </div>
                </GlassCard>

                {/* Recordings List */}
                <div className="grid gap-3">
                    {recordings.length === 0 ? (
                        <GlassCard className="p-12 text-center flex flex-col items-center border-dashed">
                            <HardDrive className="h-12 w-12 text-muted-foreground/50 mb-4" />
                            <h3 className="text-lg font-medium">No recordings yet</h3>
                            <p className="text-sm text-muted-foreground mt-1">Enable auto-record and start a live broadcast to capture recordings.</p>
                        </GlassCard>
                    ) : recordings.map(rec => (
                        <GlassCard key={rec.id} className="p-4 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4 min-w-0">
                                <Disc className="h-8 w-8 text-muted-foreground shrink-0" />
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-medium text-sm truncate">{rec.filename}</h3>
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${statusColor(rec.status)}`}>{rec.status}</span>
                                    </div>
                                    <div className="flex gap-3 text-xs text-muted-foreground mt-1">
                                        {rec.dj_account && <span>{rec.dj_account.display_name}</span>}
                                        <span>{rec.formatted_duration}</span>
                                        <span>{rec.formatted_size}</span>
                                        <span>{rec.format.toUpperCase()}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2 shrink-0">
                                {rec.status === 'completed' && (
                                    <a href={`/api/stations/${station.id}/recordings/${rec.id}/download`}>
                                        <Button variant="outline" size="sm"><Download className="h-4 w-4" /></Button>
                                    </a>
                                )}
                                <Button variant="destructive" size="sm" onClick={() => handleDelete(rec.id)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

import { Head } from '@inertiajs/react';
import axios from 'axios';
import { Sliders, Upload, Trash2, Power, PowerOff } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { confirmAction } from '@/lib/alerts';

interface Profile { id: string; name: string; binary_path: string | null; profile_path: string | null; is_active: boolean; }

export default function StereoTool({ station }: { station: any }) {
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [name, setName] = useState('');
    const [binaryFile, setBinaryFile] = useState<File | null>(null);

    useEffect(() => { fetchProfiles(); }, []);
    const fetchProfiles = async () => { const res = await axios.get(`/api/stations/${station.id}/stereo-tool`); setProfiles(res.data.data || []); };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!binaryFile || !name) return;
        const fd = new FormData();
        fd.append('binary', binaryFile);
        fd.append('name', name);
        await axios.post(`/api/stations/${station.id}/stereo-tool/binary`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setName(''); setBinaryFile(null);
        fetchProfiles();
    };

    const handleProfileUpload = async (profileId: string, file: File) => {
        const fd = new FormData();
        fd.append('profile', file);
        await axios.post(`/api/stations/${station.id}/stereo-tool/${profileId}/profile`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        fetchProfiles();
    };

    const handleActivate = async (id: string) => { await axios.post(`/api/stations/${station.id}/stereo-tool/${id}/activate`); fetchProfiles(); };
    const handleDeactivate = async (id: string) => { await axios.post(`/api/stations/${station.id}/stereo-tool/${id}/deactivate`); fetchProfiles(); };
    const handleDelete = async (id: string) => { if (!(await confirmAction("Confirm Action", 'Delete?'))) return; await axios.delete(`/api/stations/${station.id}/stereo-tool/${id}`); fetchProfiles(); };

    return (
        <AppLayout breadcrumbs={[{ title: 'Stations', href: '/station/manage' }, { title: station.name, href: `/station/${station.id}` }, { title: 'Stereo Tool', href: '#' }]}>
            <Head title={`Stereo Tool — ${station.name}`} />
            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold flex items-center gap-3"><Sliders className="h-8 w-8 text-primary" /> Stereo Tool</h1>
                    <p className="mt-2 text-muted-foreground">Upload audio processing binaries and .sts profiles for {station.name}.</p>
                </div>

                <GlassCard className="p-6 mb-6">
                    <h3 className="font-semibold mb-4">Upload Binary + Profile</h3>
                    <form onSubmit={handleUpload} className="grid gap-4 sm:grid-cols-3">
                        <div className="grid gap-2"><Label>Name</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="My Profile" required /></div>
                        <div className="grid gap-2"><Label>Binary File</Label><Input type="file" onChange={e => setBinaryFile(e.target.files?.[0] || null)} required /></div>
                        <div className="flex items-end"><Button type="submit"><Upload className="mr-2 h-4 w-4" /> Upload</Button></div>
                    </form>
                </GlassCard>

                <div className="space-y-3">
                    {profiles.length === 0 ? (
                        <GlassCard className="p-12 text-center border-dashed"><Sliders className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No Stereo Tool profiles configured.</p></GlassCard>
                    ) : profiles.map(p => (
                        <GlassCard key={p.id} className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                {p.is_active ? <Power className="h-5 w-5 text-green-400" /> : <PowerOff className="h-5 w-5 text-neutral-500" />}
                                <div>
                                    <h3 className="font-medium text-sm">{p.name}</h3>
                                    <p className="text-xs text-muted-foreground">{p.profile_path ? '.sts profile loaded' : 'No .sts profile — upload one'}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <label className="cursor-pointer"><Input type="file" className="hidden" accept=".sts" onChange={e => { if (e.target.files?.[0]) handleProfileUpload(p.id, e.target.files[0]); }} /><Button variant="outline" size="sm" asChild><span><Upload className="h-4 w-4" /></span></Button></label>
                                {p.is_active ? <Button variant="outline" size="sm" onClick={() => handleDeactivate(p.id)}>Deactivate</Button> : <Button size="sm" onClick={() => handleActivate(p.id)}>Activate</Button>}
                                <Button variant="destructive" size="sm" onClick={() => handleDelete(p.id)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

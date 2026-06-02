import { Head } from '@inertiajs/react';
import axios from 'axios';
import { HardDrive, Plus, Trash2, Cloud, FolderOpen, Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { GlassCard } from '@/components/ui/glass-card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { confirmAction } from '@/lib/alerts';

interface Location { id: string; name: string; adapter: string; s3_bucket?: string; s3_region?: string; s3_endpoint?: string; local_path?: string; is_default: boolean; }

export default function StorageLocations() {
    const [locations, setLocations] = useState<Location[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [form, setForm] = useState({ name: '', adapter: 'local', s3_bucket: '', s3_region: '', s3_key: '', s3_secret: '', s3_endpoint: '', local_path: '' });

    useEffect(() => { fetchLocations(); }, []);
    const fetchLocations = async () => { const res = await axios.get('/api/admin/storage-locations'); setLocations(res.data.data || []); };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        await axios.post('/api/admin/storage-locations', form);
        setIsOpen(false);
        setForm({ name: '', adapter: 'local', s3_bucket: '', s3_region: '', s3_key: '', s3_secret: '', s3_endpoint: '', local_path: '' });
        fetchLocations();
    };

    const handleSetDefault = async (id: string) => { await axios.put(`/api/admin/storage-locations/${id}`, { is_default: true }); fetchLocations(); };
    const handleDelete = async (id: string) => { if (!(await confirmAction("Confirm Action", 'Delete this storage location?'))) return; await axios.delete(`/api/admin/storage-locations/${id}`); fetchLocations(); };

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin', href: '/admin' }, { title: 'Storage Locations', href: '#' }]}>
            <Head title="Storage Locations" />
            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-3"><HardDrive className="h-8 w-8 text-primary" /> Storage Locations</h1>
                        <p className="mt-2 text-muted-foreground">Manage local and S3 storage configurations.</p>
                    </div>
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Add Location</Button></DialogTrigger>
                        <DialogContent>
                            <DialogHeader><DialogTitle>Add Storage Location</DialogTitle><DialogDescription>Configure a new storage backend.</DialogDescription></DialogHeader>
                            <form onSubmit={handleCreate} className="grid gap-4 py-4">
                                <div className="grid gap-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
                                <div className="grid gap-2"><Label>Type</Label>
                                    <select value={form.adapter} onChange={e => setForm({...form, adapter: e.target.value})} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
                                        <option value="local">Local Filesystem</option><option value="s3">Amazon S3 / S3-Compatible</option>
                                    </select>
                                </div>
                                {form.adapter === 'local' && <div className="grid gap-2"><Label>Path</Label><Input value={form.local_path} onChange={e => setForm({...form, local_path: e.target.value})} placeholder="/var/radio/storage" /></div>}
                                {form.adapter === 's3' && <>
                                    <div className="grid grid-cols-2 gap-4"><div className="grid gap-2"><Label>Bucket</Label><Input value={form.s3_bucket} onChange={e => setForm({...form, s3_bucket: e.target.value})} /></div><div className="grid gap-2"><Label>Region</Label><Input value={form.s3_region} onChange={e => setForm({...form, s3_region: e.target.value})} /></div></div>
                                    <div className="grid grid-cols-2 gap-4"><div className="grid gap-2"><Label>Access Key</Label><Input value={form.s3_key} onChange={e => setForm({...form, s3_key: e.target.value})} /></div><div className="grid gap-2"><Label>Secret Key</Label><Input type="password" value={form.s3_secret} onChange={e => setForm({...form, s3_secret: e.target.value})} /></div></div>
                                    <div className="grid gap-2"><Label>Custom Endpoint (optional)</Label><Input value={form.s3_endpoint} onChange={e => setForm({...form, s3_endpoint: e.target.value})} placeholder="https://..." /></div>
                                </>}
                                <div className="flex justify-end gap-2 mt-2"><Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button><Button type="submit">Create</Button></div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="space-y-3">
                    {locations.length === 0 ? (
                        <GlassCard className="p-12 text-center border-dashed"><HardDrive className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No storage locations configured.</p></GlassCard>
                    ) : locations.map(loc => (
                        <GlassCard key={loc.id} className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                {loc.adapter === 's3' ? <Cloud className="h-5 w-5 text-blue-400" /> : <FolderOpen className="h-5 w-5 text-amber-400" />}
                                <div>
                                    <div className="flex items-center gap-2"><h3 className="font-medium text-sm">{loc.name}</h3>{loc.is_default && <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />}</div>
                                    <p className="text-xs text-muted-foreground">{loc.adapter === 's3' ? `s3://${loc.s3_bucket} (${loc.s3_region})` : loc.local_path}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                {!loc.is_default && <Button variant="outline" size="sm" onClick={() => handleSetDefault(loc.id)}>Set Default</Button>}
                                <Button variant="destructive" size="sm" onClick={() => handleDelete(loc.id)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

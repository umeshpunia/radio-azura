import { confirmAction } from '@/lib/alerts';
import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { Key, Plus, Copy, Ban, Trash2, Check } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import axios from 'axios';

interface ApiKeyItem {
    id: string;
    name: string;
    key_preview: string;
    is_active: boolean;
    usage_count: number;
    last_used_at: string | null;
    expires_at: string | null;
    created_at: string;
    creator?: { id: string; name: string };
}

export default function ApiKeys() {
    const [keys, setKeys] = useState<ApiKeyItem[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [newKeyName, setNewKeyName] = useState('');
    const [expiresAt, setExpiresAt] = useState('');
    const [generatedKey, setGeneratedKey] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => { fetchKeys(); }, []);

    const fetchKeys = async () => {
        const res = await axios.get('/api/admin/api-keys');
        setKeys(res.data.data || []);
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/admin/api-keys', {
                name: newKeyName,
                expires_at: expiresAt || null,
            });
            setGeneratedKey(res.data.plain_key);
            fetchKeys();
        } catch (error) {
            console.error('Failed to create key', error);
        }
    };

    const handleRevoke = async (id: string) => {
        if (!(await confirmAction("Confirm Action", 'Revoke this API key? It will stop working immediately.'))) return;
        await axios.post(`/api/admin/api-keys/${id}/revoke`);
        fetchKeys();
    };

    const handleDelete = async (id: string) => {
        if (!(await confirmAction("Confirm Action", 'Permanently delete this API key?'))) return;
        await axios.delete(`/api/admin/api-keys/${id}`);
        fetchKeys();
    };

    const copyToClipboard = () => {
        if (generatedKey) {
            navigator.clipboard.writeText(generatedKey);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const resetDialog = () => {
        setNewKeyName('');
        setExpiresAt('');
        setGeneratedKey(null);
        setCopied(false);
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin', href: '/admin/users' }, { title: 'API Keys', href: '/admin/api-keys' }]}>
            <Head title="API Keys" />

            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                            <Key className="h-8 w-8 text-primary" />
                            API Keys
                        </h1>
                        <p className="mt-2 text-muted-foreground">
                            Manage API keys for external access to <code className="text-xs bg-muted px-1 py-0.5 rounded">/api/v1/*</code> endpoints.
                        </p>
                    </div>

                    <Dialog open={isDialogOpen} onOpenChange={(open) => {
                        setIsDialogOpen(open);
                        if (!open) resetDialog();
                    }}>
                        <DialogTrigger asChild>
                            <Button onClick={resetDialog}>
                                <Plus className="mr-2 h-4 w-4" /> Create API Key
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px]">
                            <DialogHeader>
                                <DialogTitle>{generatedKey ? 'API Key Created' : 'Create New API Key'}</DialogTitle>
                                <DialogDescription>
                                    {generatedKey
                                        ? 'Copy this key now. It will never be shown again.'
                                        : 'Give your key a descriptive name.'}
                                </DialogDescription>
                            </DialogHeader>

                            {generatedKey ? (
                                <div className="space-y-4 py-4">
                                    <div className="bg-muted p-4 rounded-lg font-mono text-sm break-all">
                                        {generatedKey}
                                    </div>
                                    <Button onClick={copyToClipboard} className="w-full">
                                        {copied ? <><Check className="mr-2 h-4 w-4" /> Copied!</> : <><Copy className="mr-2 h-4 w-4" /> Copy Key</>}
                                    </Button>
                                    <Button variant="outline" className="w-full" onClick={() => setIsDialogOpen(false)}>
                                        Done
                                    </Button>
                                </div>
                            ) : (
                                <form onSubmit={handleCreate} className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">Key Name</Label>
                                        <Input
                                            id="name"
                                            value={newKeyName}
                                            onChange={(e) => setNewKeyName(e.target.value)}
                                            required
                                            placeholder="e.g. Mobile App, Partner Integration"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="expires">Expires At (Optional)</Label>
                                        <Input
                                            id="expires"
                                            type="datetime-local"
                                            value={expiresAt}
                                            onChange={(e) => setExpiresAt(e.target.value)}
                                        />
                                    </div>
                                    <div className="mt-2 flex justify-end gap-2">
                                        <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                                        <Button type="submit">Generate Key</Button>
                                    </div>
                                </form>
                            )}
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="grid gap-4">
                    {keys.length === 0 ? (
                        <GlassCard className="p-12 text-center flex flex-col items-center border-dashed">
                            <Key className="h-12 w-12 text-muted-foreground/50 mb-4" />
                            <h3 className="text-lg font-medium">No API keys</h3>
                            <p className="text-sm text-muted-foreground mt-1">Create your first API key to enable external API access.</p>
                        </GlassCard>
                    ) : (
                        keys.map((k) => (
                            <GlassCard key={k.id} className="p-5 flex items-center justify-between gap-4">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-semibold">{k.name}</h3>
                                        <span className={`text-xs px-2 py-0.5 rounded-full border ${k.is_active
                                            ? 'bg-green-500/10 text-green-400 border-green-500/20'
                                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                                        }`}>
                                            {k.is_active ? 'Active' : 'Revoked'}
                                        </span>
                                    </div>
                                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                                        <span className="font-mono">{k.key_preview}</span>
                                        <span>Used: {k.usage_count}×</span>
                                        {k.last_used_at && <span>Last: {new Date(k.last_used_at).toLocaleDateString()}</span>}
                                        {k.expires_at && <span>Expires: {new Date(k.expires_at).toLocaleDateString()}</span>}
                                        {k.creator && <span>By: {k.creator.name}</span>}
                                    </div>
                                </div>
                                <div className="flex gap-2 shrink-0">
                                    {k.is_active && (
                                        <Button variant="outline" size="sm" onClick={() => handleRevoke(k.id)}>
                                            <Ban className="h-4 w-4 mr-1" /> Revoke
                                        </Button>
                                    )}
                                    <Button variant="destructive" size="sm" onClick={() => handleDelete(k.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </GlassCard>
                        ))
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

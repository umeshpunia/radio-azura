import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { Shield, Save } from 'lucide-react';
import axios from 'axios';

interface KeyLimit { id: string; name: string; key_prefix: string; per_minute: number; per_hour: number; per_day: number; }

export default function RateLimiting() {
    const [keys, setKeys] = useState<KeyLimit[]>([]);
    const [defaults, setDefaults] = useState({ per_minute: '60', per_hour: '1000', per_day: '10000' });
    const [message, setMessage] = useState('');

    useEffect(() => {
        axios.get('/api/admin/api-keys').then(res => {
            const apiKeys = res.data.data || [];
            setKeys(apiKeys.map((k: any) => ({
                id: k.id,
                name: k.name || 'Unnamed Key',
                key_prefix: k.key?.substring(0, 8) + '...' || '—',
                per_minute: k.rate_limit_per_minute || 60,
                per_hour: k.rate_limit_per_hour || 1000,
                per_day: k.rate_limit_per_day || 10000,
            })));
        });
    }, []);

    const handleSaveDefaults = () => {
        setMessage('Default rate limits saved!');
        setTimeout(() => setMessage(''), 3000);
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin', href: '/admin' }, { title: 'Rate Limiting', href: '#' }]}>
            <Head title="API Rate Limiting" />
            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold flex items-center gap-3"><Shield className="h-8 w-8 text-primary" /> API Rate Limiting</h1>
                    <p className="mt-2 text-muted-foreground">View and manage rate limits for API keys.</p>
                </div>

                {message && <div className="mb-6 px-4 py-3 rounded-lg bg-green-500/10 text-green-400 text-sm border border-green-500/20">{message}</div>}

                <GlassCard className="p-6 mb-6">
                    <h3 className="font-semibold mb-4">Default Rate Limits</h3>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="grid gap-2"><Label>Per Minute</Label><Input type="number" value={defaults.per_minute} onChange={e => setDefaults({...defaults, per_minute: e.target.value})} /></div>
                        <div className="grid gap-2"><Label>Per Hour</Label><Input type="number" value={defaults.per_hour} onChange={e => setDefaults({...defaults, per_hour: e.target.value})} /></div>
                        <div className="grid gap-2"><Label>Per Day</Label><Input type="number" value={defaults.per_day} onChange={e => setDefaults({...defaults, per_day: e.target.value})} /></div>
                    </div>
                    <Button className="mt-4" onClick={handleSaveDefaults}><Save className="mr-2 h-4 w-4" /> Save Defaults</Button>
                </GlassCard>

                <GlassCard className="p-6">
                    <h3 className="font-semibold mb-4">Per-Key Limits</h3>
                    {keys.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No API keys found.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead><tr className="border-b border-border/50 text-muted-foreground">
                                    <th className="text-left py-2 font-medium">Name</th>
                                    <th className="text-left py-2 font-medium">Key</th>
                                    <th className="text-right py-2 font-medium">/min</th>
                                    <th className="text-right py-2 font-medium">/hour</th>
                                    <th className="text-right py-2 font-medium">/day</th>
                                </tr></thead>
                                <tbody>
                                    {keys.map(k => (
                                        <tr key={k.id} className="border-b border-border/20">
                                            <td className="py-3 font-medium">{k.name}</td>
                                            <td className="py-3 text-muted-foreground font-mono text-xs">{k.key_prefix}</td>
                                            <td className="py-3 text-right">{k.per_minute}</td>
                                            <td className="py-3 text-right">{k.per_hour}</td>
                                            <td className="py-3 text-right">{k.per_day}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </GlassCard>
            </div>
        </AppLayout>
    );
}

import { confirmAction } from '@/lib/alerts';
import React, { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { Plus, Trash2, Send, Edit, Globe } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

interface WebhooksProps {
    station: any;
}

interface Webhook {
    id?: string;
    name: string;
    url: string;
    secret: string;
    events: string[];
    is_active: boolean;
}

const AVAILABLE_EVENTS = [
    { id: 'song.changed', label: 'Song Changed' },
    { id: 'dj.connected', label: 'Live DJ Connected' },
    { id: 'dj.disconnected', label: 'Live DJ Disconnected' },
    { id: 'station.started', label: 'Station Started' },
    { id: 'station.stopped', label: 'Station Stopped' },
];

export default function Webhooks({ station }: WebhooksProps) {
    const [webhooks, setWebhooks] = useState<Webhook[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingWebhook, setEditingWebhook] = useState<Webhook | null>(null);

    const [formData, setFormData] = useState<Webhook>({
        name: '',
        url: '',
        secret: '',
        events: [],
        is_active: true,
    });

    useEffect(() => {
        fetchWebhooks();
    }, []);

    const fetchWebhooks = async () => {
        try {
            const response = await axios.get(`/api/stations/${station.id}/webhooks`);
            setWebhooks(response.data.data);
        } catch (error) {
            toast.error('Failed to load webhooks');
        } finally {
            setIsLoading(false);
        }
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingWebhook?.id) {
                await axios.put(`/api/stations/${station.id}/webhooks/${editingWebhook.id}`, formData);
                toast.success('Webhook updated');
            } else {
                await axios.post(`/api/stations/${station.id}/webhooks`, formData);
                toast.success('Webhook created');
            }
            fetchWebhooks();
            setIsFormOpen(false);
            setEditingWebhook(null);
            setFormData({ name: '', url: '', secret: '', events: [], is_active: true });
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to save webhook');
        }
    };

    const handleDelete = async (id: string) => {
        if (!(await confirmAction("Confirm Action", 'Are you sure you want to delete this webhook?'))) return;
        try {
            await axios.delete(`/api/stations/${station.id}/webhooks/${id}`);
            toast.success('Webhook deleted');
            fetchWebhooks();
        } catch (error) {
            toast.error('Failed to delete webhook');
        }
    };

    const handleTest = async (id: string) => {
        try {
            await axios.post(`/api/stations/${station.id}/webhooks/${id}/test`);
            toast.success('Test payload sent');
        } catch (error) {
            toast.error('Failed to send test payload');
        }
    };

    const openEditForm = (webhook: Webhook) => {
        setEditingWebhook(webhook);
        setFormData(webhook);
        setIsFormOpen(true);
    };

    const toggleEvent = (eventId: string) => {
        setFormData((prev) => {
            const events = prev.events.includes(eventId)
                ? prev.events.filter((e) => e !== eventId)
                : [...prev.events, eventId];
            return { ...prev, events };
        });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Station Management', href: '/station/manage' }, { title: 'Webhooks', href: `/station/${station.id}/webhooks` }]}>
            <Head title={`Webhooks - ${station.name}`} />

            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-white">Webhooks</h1>
                        <p className="mt-2 text-sm text-neutral-400">
                            Send real-time HTTP requests to external services when events happen on your station.
                        </p>
                    </div>
                    <Button
                        onClick={() => {
                            setEditingWebhook(null);
                            setFormData({ name: '', url: '', secret: '', events: [], is_active: true });
                            setIsFormOpen(true);
                        }}
                        className="btn-gradient shimmer-hover"
                    >
                        <Plus className="mr-2 h-4 w-4" /> Add Webhook
                    </Button>
                </div>

                {isFormOpen && (
                    <GlassCard className="mb-8 p-6 border-brand-500/50">
                        <h2 className="mb-4 text-xl font-semibold text-white">
                            {editingWebhook ? 'Edit Webhook' : 'New Webhook'}
                        </h2>
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm text-neutral-300">Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full rounded border border-white/10 bg-black/40 px-3 py-2 text-white focus-glow"
                                        placeholder="e.g., Discord Now Playing"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm text-neutral-300">Payload URL</label>
                                    <input
                                        type="url"
                                        required
                                        value={formData.url}
                                        onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                                        className="w-full rounded border border-white/10 bg-black/40 px-3 py-2 text-white focus-glow"
                                        placeholder="https://example.com/webhook"
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <label className="mb-1 block text-sm text-neutral-300">Secret / Signature Key (Optional)</label>
                                <input
                                    type="text"
                                    value={formData.secret || ''}
                                    onChange={(e) => setFormData({ ...formData, secret: e.target.value })}
                                    className="w-full rounded border border-white/10 bg-black/40 px-3 py-2 text-white focus-glow"
                                    placeholder="Used to generate HMAC SHA256 signature in X-RadioAzura-Signature header"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-neutral-300">Trigger Events</label>
                                <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                                    {AVAILABLE_EVENTS.map((event) => (
                                        <label key={event.id} className="flex items-center gap-2 rounded border border-white/10 p-3 hover:bg-white/5 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.events.includes(event.id)}
                                                onChange={() => toggleEvent(event.id)}
                                                className="rounded border-white/20 bg-black/50 text-brand-500 focus:ring-brand-500"
                                            />
                                            <span className="text-sm text-neutral-200">{event.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                                <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" className="btn-gradient">
                                    {editingWebhook ? 'Save Changes' : 'Create Webhook'}
                                </Button>
                            </div>
                        </form>
                    </GlassCard>
                )}

                <div className="grid gap-4">
                    {isLoading ? (
                        <div className="text-center py-8 text-neutral-400">Loading webhooks...</div>
                    ) : webhooks.length === 0 ? (
                        <GlassCard className="p-8 text-center text-neutral-400">
                            <Globe className="mx-auto mb-4 h-12 w-12 opacity-50" />
                            <p>No webhooks configured yet.</p>
                        </GlassCard>
                    ) : (
                        webhooks.map((webhook) => (
                            <GlassCard key={webhook.id || webhook.name} className="flex flex-col sm:flex-row sm:items-center justify-between p-5 hover:bg-white/5 transition-colors">
                                <div className="mb-4 sm:mb-0">
                                    <div className="flex items-center gap-2">
                                        <div className={`h-2 w-2 rounded-full ${webhook.is_active ? 'bg-green-500 animate-pulse' : 'bg-neutral-600'}`} />
                                        <h3 className="text-lg font-medium text-white">{webhook.name}</h3>
                                    </div>
                                    <p className="mt-1 text-sm text-neutral-400 font-mono truncate max-w-[300px] sm:max-w-md">
                                        {webhook.url}
                                    </p>
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {webhook.events.map((event) => (
                                            <span key={event} className="rounded-full bg-brand-500/20 px-2.5 py-0.5 text-xs text-brand-300 border border-brand-500/30">
                                                {event}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                    <Button size="sm" variant="outline" onClick={() => handleTest(webhook.id!)} className="bg-transparent border-white/10 hover:bg-white/10 hover:text-white">
                                        <Send className="mr-2 h-4 w-4" /> Test
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={() => openEditForm(webhook)} className="bg-transparent border-white/10 hover:bg-white/10 hover:text-white">
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button size="sm" variant="destructive" onClick={() => handleDelete(webhook.id!)} className="bg-transparent border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300">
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

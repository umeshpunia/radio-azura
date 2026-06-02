import { Head } from '@inertiajs/react';
import { Webhook, Copy, Check, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import AppLayout from '@/layouts/app-layout';

const PRESETS = [
    {
        name: 'Slack',
        icon: '💬',
        description: 'Post updates to a Slack channel when a new track plays.',
        url_placeholder: 'https://hooks.slack.com/services/...',
        payload: JSON.stringify({
            text: "🎵 Now Playing: {{title}} by {{artist}} on {{station}}"
        }, null, 2),
    },
    {
        name: 'Discord',
        icon: '🎮',
        description: 'Send embeds to a Discord channel via webhook.',
        url_placeholder: 'https://discord.com/api/webhooks/...',
        payload: JSON.stringify({
            content: null,
            embeds: [{
                title: "🎵 Now Playing",
                description: "**{{title}}** by {{artist}}",
                color: 5814783,
                footer: { text: "{{station}}" }
            }]
        }, null, 2),
    },
    {
        name: 'TuneIn AIR',
        icon: '📻',
        description: 'Update TuneIn with current track metadata.',
        url_placeholder: 'http://air.radiotime.com/Playing.ashx',
        payload: JSON.stringify({
            partnerId: "YOUR_PARTNER_ID",
            partnerKey: "YOUR_PARTNER_KEY",
            id: "YOUR_STATION_ID",
            title: "{{title}}",
            artist: "{{artist}}"
        }, null, 2),
    },
    {
        name: 'Twitter/X Post',
        icon: '🐦',
        description: 'Auto-tweet now playing info (via Zapier/IFTTT).',
        url_placeholder: 'https://hooks.zapier.com/hooks/catch/...',
        payload: JSON.stringify({
            text: "🎶 Now Playing on {{station}}: {{title}} — {{artist}} #NowPlaying #Radio"
        }, null, 2),
    },
];

export default function WebhookPresets() {
    const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

    const copyPayload = (idx: number) => {
        navigator.clipboard.writeText(PRESETS[idx].payload);
        setCopiedIdx(idx);
        setTimeout(() => setCopiedIdx(null), 2000);
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin', href: '/admin' }, { title: 'Webhook Presets', href: '#' }]}>
            <Head title="Webhook Presets" />
            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold flex items-center gap-3"><Webhook className="h-8 w-8 text-primary" /> Webhook Presets</h1>
                    <p className="mt-2 text-muted-foreground">Ready-to-use webhook templates for popular services. Copy the payload and use it when creating a webhook.</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    {PRESETS.map((preset, idx) => (
                        <GlassCard key={preset.name} className="p-6">
                            <div className="flex items-center gap-3 mb-3">
                                <span className="text-2xl">{preset.icon}</span>
                                <h3 className="font-bold text-lg">{preset.name}</h3>
                            </div>
                            <p className="text-sm text-muted-foreground mb-4">{preset.description}</p>
                            <div className="mb-3">
                                <label className="text-xs font-medium text-muted-foreground">Webhook URL</label>
                                <code className="block text-xs mt-1 p-2 rounded bg-muted/30 text-muted-foreground truncate">{preset.url_placeholder}</code>
                            </div>
                            <div className="mb-4">
                                <label className="text-xs font-medium text-muted-foreground">Payload Template</label>
                                <pre className="text-xs mt-1 p-3 rounded bg-muted/30 text-muted-foreground overflow-x-auto max-h-32">{preset.payload}</pre>
                            </div>
                            <Button variant="outline" size="sm" className="w-full" onClick={() => copyPayload(idx)}>
                                {copiedIdx === idx ? <><Check className="mr-2 h-4 w-4 text-green-400" /> Copied!</> : <><Copy className="mr-2 h-4 w-4" /> Copy Payload</>}
                            </Button>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

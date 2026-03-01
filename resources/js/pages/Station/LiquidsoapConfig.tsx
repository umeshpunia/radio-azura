import { useState, useEffect } from 'react';
import { Head, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { FileCode, Download, Copy, Check } from 'lucide-react';
import axios from 'axios';

export default function LiquidsoapConfig() {
    const { station } = usePage<{ station: { id: string; name: string } }>().props;
    const [config, setConfig] = useState('');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        axios.get(`/api/stations/${station.id}/liquidsoap-config`).then(r => setConfig(r.data.config || ''));
    }, []);

    const handleCopy = () => {
        navigator.clipboard.writeText(config);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleExport = () => {
        window.location.href = `/api/stations/${station.id}/liquidsoap-config/export`;
    };

    return (
        <AppLayout breadcrumbs={[{ title: station.name, href: `/station/${station.id}` }, { title: 'Liquidsoap Config', href: '#' }]}>
            <Head title="Liquidsoap Configuration" />
            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-3"><FileCode className="h-8 w-8 text-primary" /> Liquidsoap Configuration</h1>
                        <p className="mt-2 text-muted-foreground">View the generated Liquidsoap configuration for this station.</p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={handleCopy}>
                            {copied ? <><Check className="mr-2 h-4 w-4" /> Copied</> : <><Copy className="mr-2 h-4 w-4" /> Copy</>}
                        </Button>
                        <Button onClick={handleExport}><Download className="mr-2 h-4 w-4" /> Export .liq</Button>
                    </div>
                </div>

                <GlassCard className="p-0 overflow-hidden">
                    <pre className="p-6 text-sm font-mono leading-relaxed overflow-x-auto max-h-[70vh] whitespace-pre text-green-400 bg-black/30">
                        {config || '# Loading configuration...'}
                    </pre>
                </GlassCard>
            </div>
        </AppLayout>
    );
}

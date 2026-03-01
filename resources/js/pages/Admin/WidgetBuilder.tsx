import { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { Code, Copy, Check, Palette } from 'lucide-react';

export default function WidgetBuilder() {
    const [config, setConfig] = useState({ station_id: '', theme: 'dark', width: '300', height: '150', show_artwork: true, show_volume: true, autoplay: false, primary_color: '#6366f1' });
    const [copied, setCopied] = useState(false);

    const embedCode = `<iframe src="${window.location.origin}/listen/${config.station_id}/embed?theme=${config.theme}&primary=${encodeURIComponent(config.primary_color)}&artwork=${config.show_artwork}&volume=${config.show_volume}&autoplay=${config.autoplay}" width="${config.width}" height="${config.height}" frameborder="0" allow="autoplay; encrypted-media" style="border-radius:12px;border:none;" loading="lazy"></iframe>`;

    const handleCopy = () => {
        navigator.clipboard.writeText(embedCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin', href: '/admin' }, { title: 'Widget Builder', href: '#' }]}>
            <Head title="Widget Builder" />
            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold flex items-center gap-3"><Code className="h-8 w-8 text-primary" /> Embeddable Player Widget</h1>
                    <p className="mt-2 text-muted-foreground">Generate an embed code to place a player on any website.</p>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <GlassCard className="p-6">
                        <h3 className="font-semibold flex items-center gap-2 mb-4"><Palette className="h-5 w-5 text-primary" /> Configuration</h3>
                        <div className="grid gap-4">
                            <div className="grid gap-2"><Label>Station ID</Label><Input value={config.station_id} onChange={e => setConfig({...config, station_id: e.target.value})} placeholder="Enter station UUID" /></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2"><Label>Width (px)</Label><Input type="number" value={config.width} onChange={e => setConfig({...config, width: e.target.value})} /></div>
                                <div className="grid gap-2"><Label>Height (px)</Label><Input type="number" value={config.height} onChange={e => setConfig({...config, height: e.target.value})} /></div>
                            </div>
                            <div className="grid gap-2"><Label>Theme</Label>
                                <select value={config.theme} onChange={e => setConfig({...config, theme: e.target.value})} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
                                    <option value="dark">Dark</option><option value="light">Light</option>
                                </select>
                            </div>
                            <div className="grid gap-2"><Label>Primary Color</Label>
                                <div className="flex gap-2"><input type="color" value={config.primary_color} onChange={e => setConfig({...config, primary_color: e.target.value})} className="h-10 w-14 rounded border border-border cursor-pointer" /><Input value={config.primary_color} onChange={e => setConfig({...config, primary_color: e.target.value})} /></div>
                            </div>
                            <div className="space-y-2">
                                <label className="flex items-center gap-2"><input type="checkbox" checked={config.show_artwork} onChange={e => setConfig({...config, show_artwork: e.target.checked})} className="h-4 w-4 rounded" /><span className="text-sm">Show artwork</span></label>
                                <label className="flex items-center gap-2"><input type="checkbox" checked={config.show_volume} onChange={e => setConfig({...config, show_volume: e.target.checked})} className="h-4 w-4 rounded" /><span className="text-sm">Show volume control</span></label>
                                <label className="flex items-center gap-2"><input type="checkbox" checked={config.autoplay} onChange={e => setConfig({...config, autoplay: e.target.checked})} className="h-4 w-4 rounded" /><span className="text-sm">Autoplay</span></label>
                            </div>
                        </div>
                    </GlassCard>

                    <div className="space-y-6">
                        <GlassCard className="p-6">
                            <h3 className="font-semibold mb-4">Preview</h3>
                            <div className="rounded-xl border border-border overflow-hidden bg-muted/10 flex items-center justify-center" style={{ minHeight: `${config.height}px` }}>
                                {config.station_id ? (
                                    <iframe src={`/listen/${config.station_id}/embed`} width={config.width} height={config.height} frameBorder="0" style={{ borderRadius: '12px', border: 'none' }} />
                                ) : (
                                    <p className="text-sm text-muted-foreground">Enter a Station ID to preview</p>
                                )}
                            </div>
                        </GlassCard>

                        <GlassCard className="p-6">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="font-semibold">Embed Code</h3>
                                <Button variant="outline" size="sm" onClick={handleCopy}>
                                    {copied ? <><Check className="mr-2 h-4 w-4 text-green-400" /> Copied!</> : <><Copy className="mr-2 h-4 w-4" /> Copy</>}
                                </Button>
                            </div>
                            <pre className="text-xs p-3 rounded-lg bg-muted/30 overflow-x-auto whitespace-pre-wrap break-all">{embedCode}</pre>
                        </GlassCard>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

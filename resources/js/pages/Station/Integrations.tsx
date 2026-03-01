import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { manage, integrations as integrationsRoute } from '@/routes/station';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RadioReceiver, AlertCircle } from 'lucide-react';

export default function Integrations({ station }: { station: any }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard().url },
        { title: 'Manage Stations', href: manage.url() },
        { title: station.name, href: `/station/${station.id}` },
        { title: 'Integrations', href: integrationsRoute.url(station.id) },
    ];

    // Find custom TuneIn config if exists
    const tuneinConfig = station.external_apis?.find((api: any) => api.type === 'tunein');

    const { data, setData, post, processing, errors } = useForm({
        tunein_enabled: tuneinConfig?.is_enabled ?? false,
        tunein_station_id: tuneinConfig?.credentials?.station_id ?? '',
        tunein_partner_id: tuneinConfig?.credentials?.partner_id ?? '',
        tunein_partner_key: tuneinConfig?.credentials?.partner_key ?? '',
    });

    const submitTuneIn = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/api/stations/${station.id}/integrations`, {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`API Integrations - ${station.name}`} />

            <div className="flex flex-col gap-6 p-6 max-w-4xl mx-auto w-full">
                <div>
                    <h2 className="text-2xl font-semibold leading-none tracking-tight">External Platform Integrations</h2>
                    <p className="mt-1 text-sm text-muted-foreground text-balance">
                        Connect your station to external radio directories like TuneIn to automatically push live Now Playing metadata.
                    </p>
                </div>

                <form onSubmit={submitTuneIn}>
                    <GlassCard className="p-6">
                        <div className="flex items-start gap-4 mb-6 pb-6 border-b border-border/50">
                            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-blue-600 dark:text-blue-400 shrink-0">
                                <RadioReceiver className="w-8 h-8" />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xl font-bold">TuneIn AIR API</h3>
                                    <Switch 
                                        checked={data.tunein_enabled} 
                                        onCheckedChange={(checked: boolean) => setData('tunein_enabled', checked)} 
                                    />
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Send real-time artist and title information directly to your TuneIn directory listing whenever a new track plays.
                                </p>
                            </div>
                        </div>

                        {data.tunein_enabled && (
                            <div className="grid gap-5 animate-in slide-in-from-top-2 duration-300 mb-6">
                                <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/30 p-4 rounded-lg flex items-start gap-3 text-amber-800 dark:text-amber-200 text-sm">
                                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="font-semibold mb-1">TuneIn Broadcaster Credentials Required</p>
                                        <p>You must contact TuneIn broadcaster support to obtain a specific Partner ID and Partner Key for the AIR API. Your Station ID is usually found at the end of your TuneIn URL (e.g., s123456).</p>
                                    </div>
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="tunein_station_id">TuneIn Station ID</Label>
                                    <Input 
                                        id="tunein_station_id" 
                                        name="tunein_station_id"
                                        value={data.tunein_station_id} 
                                        onChange={e => setData('tunein_station_id', e.target.value)} 
                                        placeholder="e.g. s123456" 
                                    />
                                    {errors.tunein_station_id && <p className="text-red-500 text-xs">{errors.tunein_station_id}</p>}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="tunein_partner_id">Partner ID</Label>
                                        <Input 
                                            id="tunein_partner_id" 
                                            name="tunein_partner_id"
                                            value={data.tunein_partner_id} 
                                            onChange={e => setData('tunein_partner_id', e.target.value)} 
                                            placeholder="Enter your TuneIn Partner ID" 
                                        />
                                        {errors.tunein_partner_id && <p className="text-red-500 text-xs">{errors.tunein_partner_id}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="tunein_partner_key">Partner Key</Label>
                                        <Input 
                                            id="tunein_partner_key" 
                                            name="tunein_partner_key"
                                            type="password"
                                            value={data.tunein_partner_key} 
                                            onChange={e => setData('tunein_partner_key', e.target.value)} 
                                            placeholder="Enter your TuneIn Partner Key" 
                                        />
                                        {errors.tunein_partner_key && <p className="text-red-500 text-xs">{errors.tunein_partner_key}</p>}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end pt-4 border-t border-border/50">
                            <Button type="submit" disabled={processing} className="bg-blue-600 hover:bg-blue-700 text-white">
                                {processing ? 'Saving...' : 'Save Integrations'}
                            </Button>
                        </div>
                    </GlassCard>
                </form>

            </div>
        </AppLayout>
    );
}

import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Activity, Settings, Save, Trash2, Check, ChevronsUpDown, Copy } from 'lucide-react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { manage, update, destroy as destroyRoute, media, playlists, schedules } from '@/routes/station';

export default function StationShow({ station, timezones, initial_listeners = 0 }: { station: any, timezones: { id: string, label: string }[], initial_listeners?: number }) {
    const [open, setOpen] = useState(false);
    const [listeners, setListeners] = useState(initial_listeners);
    const [embedCopied, setEmbedCopied] = useState(false);

    const embedCode = `<iframe src="${typeof window !== 'undefined' ? window.location.origin : ''}/listen/${station.id}/embed" width="100%" height="160" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe>`;

    const copyEmbed = () => {
        navigator.clipboard.writeText(embedCode);
        setEmbedCopied(true);
        setTimeout(() => setEmbedCopied(false), 2000);
    };

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard().url },
        { title: 'Manage Stations', href: manage.url() },
        { title: station.name, href: '#' },
    ];

    const { data, setData, put, processing, errors } = useForm({
        name: station.name || '',
        description: station.description || '',
        timezone: station.timezone || 'UTC',
    });

    const { delete: destroy } = useForm();

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(update.url(station.id));
    };

    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this station? All media and data will be lost.')) {
            destroy(destroyRoute.url(station.id));
        }
    };

    // Live listener polling
    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const res = await fetch(`/api/public/stations/${station.id}/now-playing`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.listeners) {
                        setListeners(data.listeners.current);
                    }
                }
            } catch (err) {
                // Silently fail, it's just telemetry
            }
        }, 15000); // Check every 15s

        return () => clearInterval(interval);
    }, [station.id]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Station: ${station.name}`} />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-semibold leading-none tracking-tight">{station.name}</h2>
                        <p className="text-sm text-neutral-500">Manage station settings, profile, and active streams.</p>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-[1fr_300px]">
                    <div className="flex flex-col gap-6">
                        {/* Status Card */}
                        <div className="rounded-xl border border-neutral-200 bg-white shadow-sm p-6 dark:border-neutral-800 dark:bg-neutral-900">
                            <h3 className="mb-4 text-lg font-semibold flex items-center gap-2">
                                <Activity className="h-5 w-5" /> Live Status
                            </h3>
                            <div className="flex items-center gap-4">
                                <div className={`h-4 w-4 rounded-full ${station.is_active ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                                <span className="font-medium">{station.is_active ? 'Online and Broadcasting' : 'Offline'}</span>
                            </div>
                            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                <div className="rounded-lg bg-neutral-50 p-4 dark:bg-neutral-800/50">
                                    <p className="text-sm text-neutral-500">Current Listeners</p>
                                    <p className="text-2xl font-bold">{listeners}</p>
                                </div>
                                <div className="rounded-lg bg-neutral-50 p-4 dark:bg-neutral-800/50">
                                    <p className="text-sm text-neutral-500">Mount Point</p>
                                    <p className="font-mono text-sm mt-1">{station.mount_point?.path || 'Not Assigned'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Settings Form */}
                        <div className="rounded-xl border border-neutral-200 bg-white shadow-sm p-6 dark:border-neutral-800 dark:bg-neutral-900">
                            <h3 className="mb-4 text-lg font-semibold flex items-center gap-2">
                                <Settings className="h-5 w-5" /> General Settings
                            </h3>
                            <form onSubmit={submit} className="space-y-4 max-w-xl">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Station Name</Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        required
                                    />
                                    {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Input
                                        id="description"
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2 flex flex-col">
                                    <Label htmlFor="timezone">Timezone</Label>
                                    <Popover open={open} onOpenChange={setOpen}>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                aria-expanded={open}
                                                className="w-full justify-between font-normal"
                                            >
                                                {data.timezone
                                                    ? timezones.find((tz) => tz.id === data.timezone)?.label
                                                    : "Select timezone..."}
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[300px] p-0">
                                            <Command>
                                                <CommandInput placeholder="Search timezone..." />
                                                <CommandList>
                                                    <CommandEmpty>No timezone found.</CommandEmpty>
                                                    <CommandGroup>
                                                        {timezones.map((tz) => (
                                                            <CommandItem
                                                                key={tz.id}
                                                                value={tz.label}
                                                                onSelect={() => {
                                                                    setData('timezone', tz.id);
                                                                    setOpen(false);
                                                                }}
                                                            >
                                                                <Check
                                                                    className={cn(
                                                                        "mr-2 h-4 w-4",
                                                                        data.timezone === tz.id ? "opacity-100" : "opacity-0"
                                                                    )}
                                                                />
                                                                {tz.label}
                                                            </CommandItem>
                                                        ))}
                                                    </CommandGroup>
                                                </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                </div>

                                <div className="pt-4 flex items-center gap-4">
                                    <Button type="submit" disabled={processing} className="cursor-pointer">
                                        <Save className="mr-2 h-4 w-4" /> Save Changes
                                    </Button>
                                    
                                    <Button type="button" variant="destructive" onClick={handleDelete} className="ml-auto cursor-pointer">
                                        <Trash2 className="mr-2 h-4 w-4" /> Delete Station
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>

                    <div className="flex flex-col gap-6">
                         {/* Quick Actions (Sidebar) */}
                         <div className="rounded-xl border border-neutral-200 bg-white shadow-sm p-6 dark:border-neutral-800 dark:bg-neutral-900">
                             <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-neutral-500">Quick Actions</h3>
                             <div className="flex flex-col gap-2">
                                 <Link href={media.url(station.id)} className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">Media Library</Link>
                                 <Link href={playlists.url(station.id)} className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">Playlists</Link>
                                 <Link href={schedules.url(station.id)} className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">Scheduling Calendar</Link>
                                 <a href={`/listen/${station.id}`} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">View Public Page</a>
                                 
                                 <Dialog>
                                     <DialogTrigger asChild>
                                         <button className="text-sm font-medium text-left text-indigo-600 hover:underline dark:text-indigo-400">Get Embed Code</button>
                                     </DialogTrigger>
                                     <DialogContent className="sm:max-w-[600px]">
                                         <DialogHeader>
                                             <DialogTitle>Embed Player</DialogTitle>
                                             <DialogDescription>
                                                 Copy this code and paste it into the HTML of your website.
                                             </DialogDescription>
                                         </DialogHeader>
                                         <div className="mt-2 relative font-mono text-xs text-neutral-600 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-900 p-4 pr-12 rounded-lg break-all border border-neutral-200 dark:border-neutral-800">
                                             {embedCode}
                                             <Button size="icon" variant="ghost" className="absolute top-2 right-2 h-8 w-8 text-neutral-500 hover:text-indigo-600" onClick={copyEmbed}>
                                                 {embedCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                                             </Button>
                                         </div>
                                         <p className="text-sm font-medium mt-4">Live Preview:</p>
                                         <div className="mt-2 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden shadow-sm bg-neutral-50 dark:bg-black p-4 flex items-center justify-center">
                                              <iframe src={`/listen/${station.id}/embed`} width="100%" height="160" frameBorder={0} allowTransparency={true} allow="encrypted-media"></iframe>
                                         </div>
                                     </DialogContent>
                                 </Dialog>
                             </div>
                         </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

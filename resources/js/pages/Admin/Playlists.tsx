import { confirmAction } from '@/lib/alerts';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ListMusic, Plus, Trash2, Calendar, Clock, Radio, Info, Music } from 'lucide-react';

export default function AdminPlaylists({ playlists, stations }: { playlists: any; stations: any[] }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard()?.url || '#' },
        { title: 'Playlists', href: '#' },
    ];

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const { data, setData, post, processing, reset, errors } = useForm({
        station_id: stations[0]?.id || '',
        name: '',
        type: 'default',
        weight: 3,
        is_enabled: true,
        has_schedule: false,
        start_time: '09:00',
        end_time: '10:00',
        days_of_week: [] as number[],
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.playlists.store'), {
            onSuccess: () => {
                reset();
                setIsCreateModalOpen(false);
            },
        });
    };

    const handleDelete = async (id: string) => {
        if (await confirmAction("Confirm Action", 'Are you sure you want to delete this playlist?')) {
            router.delete(route('admin.playlists.destroy', id));
        }
    };

    const toggleDay = (day: number) => {
        const current = [...data.days_of_week];
        if (current.includes(day)) {
            setData('days_of_week', current.filter(d => d !== day));
        } else {
            setData('days_of_week', [...current, day].sort());
        }
    };

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Playlist Management" />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight">Playlists & Scheduling</h2>
                        <p className="text-neutral-500 text-sm">Organize station media into rotation rules and scheduled shows.</p>
                    </div>
                    <Button onClick={() => setIsCreateModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700">
                        <Plus className="mr-2 h-4 w-4" /> New Playlist
                    </Button>
                </div>

                <div className="grid gap-4">
                    {playlists.data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-neutral-900 border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl">
                            <ListMusic className="h-12 w-12 text-neutral-300 mb-4" />
                            <h3 className="text-lg font-medium">No playlists created yet</h3>
                            <p className="text-neutral-500 text-sm">Click "New Playlist" to get started.</p>
                        </div>
                    ) : (
                        playlists.data.map((playlist: any) => (
                            <div key={playlist.id} className="group relative flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-neutral-900 p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-sm hover:border-indigo-500/50 transition-all">
                                <div className="flex items-start gap-4">
                                    <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400">
                                        <ListMusic size={20} />
                                    </div>
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-lg">{playlist.name}</h3>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${playlist.is_enabled ? 'bg-green-100 text-green-700' : 'bg-neutral-100 text-neutral-500'}`}>
                                                {playlist.is_enabled ? 'Active' : 'Disabled'}
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-neutral-500">
                                            <div className="flex items-center gap-1">
                                                <Radio size={14} className="text-indigo-500" />
                                                <span className="font-medium">{playlist.station?.name}</span>
                                            </div>
                                            <span className="capitalize">{playlist.type} Rotation</span>
                                            <span>Weight: {playlist.weight}</span>
                                        </div>

                                        {playlist.schedules && playlist.schedules.length > 0 && (
                                            <div className="mt-3 flex items-center gap-2 text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-md w-fit">
                                                <Clock size={12} />
                                                {playlist.schedules[0].start_time.substring(0, 5)} - {playlist.schedules[0].end_time.substring(0, 5)}
                                                {playlist.schedules[0].days_of_week && (
                                                    <span className="ml-1 opacity-70">
                                                        ({playlist.schedules[0].days_of_week.map((d: number) => days[d]).join(', ')})
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                        <div className="mt-4">
                                            <Button 
                                                variant="outline" 
                                                size="sm" 
                                                className="bg-white hover:bg-neutral-50 dark:bg-neutral-900 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400 hover:text-indigo-800"
                                                onClick={() => router.visit(route('station.playlists.show', { station: playlist.station_id, playlist: playlist.id }))}
                                            >
                                                <ListMusic className="mr-2 h-4 w-4" /> Manage Tracks
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-2 self-end md:self-center">
                                    <Button variant="ghost" size="icon" className="text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50" onClick={() => handleDelete(playlist.id)}>
                                        <Trash2 size={18} />
                                    </Button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Create Modal (Simple version using state conditional) */}
                {isCreateModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
                            <div className="p-6 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                                <h3 className="text-xl font-bold">Create New Playlist</h3>
                                <button onClick={() => setIsCreateModalOpen(false)} className="text-neutral-500 hover:text-neutral-700">&times;</button>
                            </div>

                            <form onSubmit={submit} className="p-6 flex flex-col gap-5 overflow-auto max-h-[80vh]">
                                <div className="grid gap-2">
                                    <Label htmlFor="station_id">Target Station</Label>
                                    <Select value={data.station_id} onValueChange={(val) => setData('station_id', val)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Station" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {stations.map(s => (
                                                <SelectItem key={s.id} value={s.id}>{s.name} ({s.timezone})</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.station_id && <p className="text-red-500 text-xs">{errors.station_id}</p>}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="name">Playlist Name</Label>
                                    <Input id="name" value={data.name} onChange={e => setData('name', e.target.value)} placeholder="e.g. Afternoon Smooth Jazz" required />
                                    {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="type">Rotation Type</Label>
                                        <Select value={data.type} onValueChange={(val) => setData('type', val)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="default">Standard</SelectItem>
                                                <SelectItem value="scheduled">Scheduled</SelectItem>
                                                <SelectItem value="jingle">Jingle</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="weight">Weight (Priority)</Label>
                                        <div className="flex items-center gap-3">
                                            <Input type="number" min="1" max="5" value={data.weight} onChange={e => setData('weight', parseInt(e.target.value))} className="w-20" />
                                            <span className="text-xs text-neutral-500">(1-5)</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg border border-neutral-100 dark:border-neutral-800">
                                    <div className="flex flex-col gap-0.5">
                                        <Label className="text-sm font-bold">Enabled</Label>
                                        <span className="text-[10px] text-neutral-500 uppercase font-medium">Allow this playlist to be picked by AutoDJ</span>
                                    </div>
                                    <Checkbox checked={data.is_enabled} onCheckedChange={(val: boolean) => setData('is_enabled', val)} />
                                </div>

                                <div className="border-t border-neutral-100 dark:border-neutral-800 pt-5">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-2">
                                            <Calendar size={18} className="text-indigo-500" />
                                            <Label className="text-base font-bold">Schedule this Playlist</Label>
                                        </div>
                                        <Checkbox checked={data.has_schedule} onCheckedChange={(val: boolean) => setData('has_schedule', val)} />
                                    </div>

                                    {data.has_schedule && (
                                        <div className="flex flex-col gap-4 animate-in slide-in-from-top-2 duration-300">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="start_time" className="text-xs">Start Time</Label>
                                                    <Input id="start_time" type="time" value={data.start_time} onChange={e => setData('start_time', e.target.value)} />
                                                </div>
                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="end_time" className="text-xs">End Time</Label>
                                                    <Input id="end_time" type="time" value={data.end_time} onChange={e => setData('end_time', e.target.value)} />
                                                </div>
                                            </div>

                                            <div className="grid gap-2">
                                                <Label className="text-xs">Active Days</Label>
                                                <div className="flex flex-wrap gap-2">
                                                    {days.map((day, idx) => (
                                                        <button 
                                                            key={day}
                                                            type="button" 
                                                            onClick={() => toggleDay(idx)}
                                                            className={`h-9 w-9 text-xs font-bold rounded-md border transition-all ${data.days_of_week.includes(idx) ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-transparent border-neutral-200 hover:border-indigo-400 text-neutral-600'}`}
                                                        >
                                                            {day[0]}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-center gap-2 text-[10px] text-amber-600 bg-amber-50 dark:bg-amber-900/10 p-2 rounded border border-amber-100 dark:border-amber-900/20">
                                                <Info size={12} />
                                                <span>Note: Times are based on the individual station's selected timezone.</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800 mt-2">
                                    <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)} className="flex-1">Cancel</Button>
                                    <Button type="submit" disabled={processing} className="flex-1 bg-indigo-600 hover:bg-indigo-700">
                                        {processing ? 'Creating...' : 'Create Playlist'}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

// Helper for route if needed (Ziggy)
declare function route(name: string, params?: any): string;

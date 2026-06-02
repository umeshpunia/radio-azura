import { Head } from '@inertiajs/react';
import { Calendar, Plus, Clock, Trash2, ListMusic } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { confirmAction } from '@/lib/alerts';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';



export default function StationSchedules({ station }: { station: any }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard().url },
        { title: 'Manage Stations', href: '/stations' },
        { title: station.name, href: `/station/${station.id}` },
        { title: 'Scheduling', href: '#' },
    ];

    const [schedules, setSchedules] = useState<any[]>([]);
    const [playlists, setPlaylists] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [newSchedule, setNewSchedule] = useState({
        name: '',
        type: 'recurring',
        start_time: '08:00',
        end_time: '12:00',
        days_of_week: [1, 2, 3, 4, 5], // Mon-Fri
        start_date: '',
        end_date: '',
        playlist_id: '',
        weight: 1
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [schedRes, playRes] = await Promise.all([
                fetch(`/api/stations/${station.id}/schedules`),
                fetch(`/api/stations/${station.id}/playlists`)
            ]);

            if (schedRes.ok) setSchedules(await schedRes.json());
            if (playRes.ok) setPlaylists(await playRes.json());
        } catch (error) {
            console.error('Failed to load scheduling data', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateSchedule = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newSchedule.name || !newSchedule.playlist_id) return;
        setIsLoading(true);
        
        try {
            // First check for conflicts
            const conflictRes = await fetch(`/api/stations/${station.id}/schedules/conflicts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify(newSchedule),
            });
            
            if (conflictRes.ok) {
                const conflictData = await conflictRes.json();
                if (conflictData.has_conflicts) {
                    const confirmOverride = window.confirm(
                        `Warning: This schedule overlaps with ${conflictData.conflicting_schedules.length} existing active schedule(s).\n\nAre you sure you want to create it anyway? Overlapping schedules are prioritized by their weight.`
                    );
                    if (!confirmOverride) return;
                }
            }

            const payload = {
                ...newSchedule,
                playlists: newSchedule.playlist_id ? [{ id: newSchedule.playlist_id, weight: 1 }] : []
            };

            const res = await fetch(`/api/stations/${station.id}/schedules`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                setNewSchedule({ ...newSchedule, name: '' });
                fetchData();
            }
        } catch (error) {
            console.error('Failed to create schedule', error);
        }
    };

    const handleDeleteSchedule = async (scheduleId: string) => {
        if (!(await confirmAction("Confirm Action", 'Are you sure you want to delete this schedule?'))) return;

        try {
            const res = await fetch(`/api/stations/${station.id}/schedules/${scheduleId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            if (res.ok) fetchData();
        } catch (error) {
            console.error('Failed to delete schedule', error);
        }
    };

    const toggleDay = (dayIndex: number) => {
        const days = newSchedule.days_of_week.includes(dayIndex)
            ? newSchedule.days_of_week.filter(d => d !== dayIndex)
            : [...newSchedule.days_of_week, dayIndex].sort();
        setNewSchedule({ ...newSchedule, days_of_week: days });
    };

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Scheduling - ${station.name}`} />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-semibold leading-none tracking-tight">Scheduling Calendar</h2>
                        <p className="text-sm text-neutral-500">Plan your programming by scheduling playlists for specific time blocks.</p>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-[350px_1fr]">
                    {/* Create Form Sidebar */}
                    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm p-6 dark:border-neutral-800 dark:bg-neutral-900 h-fit">
                        <h3 className="mb-4 text-lg font-semibold flex items-center gap-2">
                            <Plus className="h-5 w-5" /> New Schedule
                        </h3>
                        <form onSubmit={handleCreateSchedule} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Event Name</Label>
                                <Input
                                    id="name"
                                    value={newSchedule.name}
                                    onChange={(e) => setNewSchedule({ ...newSchedule, name: e.target.value })}
                                    placeholder="e.g. Afternoon Drive"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="playlist">Target Playlist</Label>
                                <select
                                    id="playlist"
                                    value={newSchedule.playlist_id}
                                    onChange={(e) => setNewSchedule({ ...newSchedule, playlist_id: e.target.value })}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-neutral-900"
                                    required
                                >
                                    <option value="" disabled>Select a playlist...</option>
                                    {playlists.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="start_time">Start Time</Label>
                                    <Input
                                        id="start_time"
                                        type="time"
                                        value={newSchedule.start_time}
                                        onChange={(e) => setNewSchedule({ ...newSchedule, start_time: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="end_time">End Time</Label>
                                    <Input
                                        id="end_time"
                                        type="time"
                                        value={newSchedule.end_time}
                                        onChange={(e) => setNewSchedule({ ...newSchedule, end_time: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Repeat Days</Label>
                                <div className="flex flex-wrap gap-2">
                                    {days.map((day, idx) => (
                                        <button
                                            key={day}
                                            type="button"
                                            onClick={() => toggleDay(idx)}
                                            className={`h-8 w-10 text-xs font-semibold rounded-md border transition-colors ${
                                                newSchedule.days_of_week.includes(idx) 
                                                ? 'bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500' 
                                                : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-100 dark:bg-neutral-900 dark:text-neutral-400 dark:border-neutral-700 dark:hover:bg-neutral-800'
                                            }`}
                                        >
                                            {day}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <Button type="submit" className="w-full" disabled={isLoading || !newSchedule.name || !newSchedule.playlist_id}>
                                Save Schedule
                            </Button>
                        </form>
                    </div>

                    {/* Schedules List */}
                    <div className="flex flex-col gap-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            <Calendar className="h-5 w-5" /> Active Schedule Blocks
                        </h3>
                        {isLoading ? (
                            <div className="flex h-40 items-center justify-center rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                                <p className="text-sm text-neutral-500">Loading schedules...</p>
                            </div>
                        ) : schedules.length === 0 ? (
                            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 p-8 text-center dark:border-neutral-700">
                                <Clock className="mx-auto mb-4 h-8 w-8 text-neutral-400" />
                                <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">No scheduled events</h3>
                                <p className="mt-1 text-sm text-neutral-500 max-w-sm">Create a schedule to override the default rotation for specific times.</p>
                            </div>
                        ) : (
                            schedules.map(schedule => (
                                <div key={schedule.id} className="group relative flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-5 shadow-sm transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700">
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                                            <Calendar size={24} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-lg font-semibold">{schedule.name}</h3>
                                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${schedule.is_active ? 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400' : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'}`}>
                                                    {schedule.is_active ? 'Active' : 'Disabled'}
                                                </span>
                                            </div>
                                            <div className="mt-1 flex items-center gap-4 flex-wrap text-sm text-neutral-500">
                                                <span className="flex items-center gap-1 font-medium text-neutral-700 dark:text-neutral-300">
                                                    <Clock className="h-3 w-3" /> {schedule.start_time.substring(0, 5)} - {schedule.end_time.substring(0, 5)}
                                                </span>
                                                <span>•</span>
                                                <span>
                                                    {schedule.days_of_week?.map((d: number) => days[d]).join(', ') || 'All week'}
                                                </span>
                                                {schedule.playlists?.length > 0 && (
                                                    <>
                                                        <span>•</span>
                                                        <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                                                            <ListMusic className="h-3 w-3" /> {schedule.playlists[0].name}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                                        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDeleteSchedule(schedule.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

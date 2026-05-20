import { Head, usePage } from '@inertiajs/react';
import axios from 'axios';
import { Calendar, Radio, Mic } from 'lucide-react';
import { useState, useEffect } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import AppLayout from '@/layouts/app-layout';

interface ScheduleEntry { id: string; type: 'playlist' | 'dj'; title: string; day_of_week: number; start_time: string; end_time: string; color: string; }

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function PublicSchedule() {
    const { station } = usePage<{ station: { id: string; name: string } }>().props;
    const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);

    useEffect(() => {
        axios.get(`/api/public/stations/${station.id}/schedule`).then(r => setSchedule(r.data.schedule || []));
    }, []);

    const grouped = DAYS.map((day, i) => ({ day, entries: schedule.filter(s => s.day_of_week === i) }));

    return (
        <AppLayout breadcrumbs={[{ title: station.name, href: `/station/${station.id}` }, { title: 'Schedule', href: '#' }]}>
            <Head title="Station Schedule" />
            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold flex items-center gap-3 mb-2"><Calendar className="h-8 w-8 text-primary" /> Station Schedule</h1>
                <p className="text-muted-foreground mb-8">Weekly programming schedule for {station.name}.</p>

                <div className="flex gap-4 mb-6">
                    <div className="flex items-center gap-2 text-sm"><div className="h-3 w-3 rounded-full bg-indigo-500" /> Playlists</div>
                    <div className="flex items-center gap-2 text-sm"><div className="h-3 w-3 rounded-full bg-amber-500" /> DJ Shows</div>
                </div>

                <div className="space-y-4">
                    {grouped.map(({ day, entries }) => (
                        <GlassCard key={day} className="p-4">
                            <h3 className="font-semibold text-lg mb-3">{day}</h3>
                            {entries.length === 0 ? (
                                <p className="text-sm text-muted-foreground italic">No scheduled programs</p>
                            ) : (
                                <div className="space-y-2">
                                    {entries.map(e => (
                                        <div key={e.id} className="flex items-center gap-3 px-3 py-2 rounded-lg" style={{ backgroundColor: `${e.color}15`, borderLeft: `3px solid ${e.color}` }}>
                                            {e.type === 'playlist' ? <Radio className="h-4 w-4" style={{ color: e.color }} /> : <Mic className="h-4 w-4" style={{ color: e.color }} />}
                                            <span className="font-medium text-sm">{e.title}</span>
                                            <span className="text-xs text-muted-foreground ml-auto">{e.start_time} — {e.end_time}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </GlassCard>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

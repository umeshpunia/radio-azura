import { confirmAction } from '@/lib/alerts';
import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { Calendar, Plus, Trash2, Pencil, Clock } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import axios from 'axios';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_COLORS = ['bg-red-500/10 text-red-400', 'bg-blue-500/10 text-blue-400', 'bg-green-500/10 text-green-400', 'bg-yellow-500/10 text-yellow-400', 'bg-purple-500/10 text-purple-400', 'bg-pink-500/10 text-pink-400', 'bg-indigo-500/10 text-indigo-400'];

interface DjAccount { id: string; display_name: string; username: string; }
interface Slot { id: string; dj_account_id: string; dj_account?: DjAccount; day_of_week: number; day_name: string; start_time: string; end_time: string; title: string | null; is_active: boolean; auto_enable_source: boolean; }

export default function DjSchedule({ station }: { station: any }) {
    const [slots, setSlots] = useState<Slot[]>([]);
    const [djs, setDjs] = useState<DjAccount[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [editSlot, setEditSlot] = useState<Slot | null>(null);
    const [error, setError] = useState('');
    const [form, setForm] = useState({ dj_account_id: '', day_of_week: '1', start_time: '09:00', end_time: '12:00', title: '' });

    useEffect(() => { fetchSlots(); fetchDjs(); }, []);

    const fetchSlots = async () => {
        const res = await axios.get(`/api/stations/${station.id}/dj-schedule`);
        setSlots(res.data.data || []);
    };

    const fetchDjs = async () => {
        const res = await axios.get(`/api/stations/${station.id}/dj-accounts`);
        setDjs(res.data.data || []);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const payload = { ...form, day_of_week: parseInt(form.day_of_week) };
            if (editSlot) {
                await axios.put(`/api/stations/${station.id}/dj-schedule/${editSlot.id}`, payload);
            } else {
                await axios.post(`/api/stations/${station.id}/dj-schedule`, payload);
            }
            setIsOpen(false);
            resetForm();
            fetchSlots();
        } catch (err: any) {
            setError(err.response?.data?.error || 'An error occurred.');
        }
    };

    const handleEdit = (slot: Slot) => {
        setForm({ dj_account_id: slot.dj_account_id, day_of_week: String(slot.day_of_week), start_time: slot.start_time.slice(0,5), end_time: slot.end_time.slice(0,5), title: slot.title || '' });
        setEditSlot(slot);
        setIsOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!(await confirmAction("Confirm Action", 'Delete this schedule slot?'))) return;
        await axios.delete(`/api/stations/${station.id}/dj-schedule/${id}`);
        fetchSlots();
    };

    const resetForm = () => { setForm({ dj_account_id: '', day_of_week: '1', start_time: '09:00', end_time: '12:00', title: '' }); setEditSlot(null); setError(''); };

    // Group slots by day
    const slotsByDay = DAYS.map((day, i) => ({ day, index: i, slots: slots.filter(s => s.day_of_week === i) }));

    return (
        <AppLayout breadcrumbs={[{ title: 'Stations', href: '/station/manage' }, { title: station.name, href: `/station/${station.id}` }, { title: 'DJ Schedule', href: '#' }]}>
            <Head title={`DJ Schedule — ${station.name}`} />
            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                            <Calendar className="h-8 w-8 text-primary" /> DJ Schedule
                        </h1>
                        <p className="mt-2 text-muted-foreground">Assign time slots to DJs for {station.name}.</p>
                    </div>
                    <Dialog open={isOpen} onOpenChange={(o) => { setIsOpen(o); if (!o) resetForm(); }}>
                        <DialogTrigger asChild><Button onClick={resetForm}><Plus className="mr-2 h-4 w-4" /> Add Slot</Button></DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{editSlot ? 'Edit Schedule Slot' : 'Add Schedule Slot'}</DialogTitle>
                                <DialogDescription>Assign a DJ to a recurring weekly time slot.</DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                                {error && <div className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded">{error}</div>}
                                <div className="grid gap-2">
                                    <Label>DJ</Label>
                                    <select className="rounded-md border px-3 py-2 text-sm bg-background" value={form.dj_account_id} onChange={e => setForm({...form, dj_account_id: e.target.value})} required>
                                        <option value="">Select DJ...</option>
                                        {djs.map(dj => <option key={dj.id} value={dj.id}>{dj.display_name} (@{dj.username})</option>)}
                                    </select>
                                </div>
                                <div className="grid gap-2">
                                    <Label>Day</Label>
                                    <select className="rounded-md border px-3 py-2 text-sm bg-background" value={form.day_of_week} onChange={e => setForm({...form, day_of_week: e.target.value})}>
                                        {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2"><Label>Start Time</Label><Input type="time" value={form.start_time} onChange={e => setForm({...form, start_time: e.target.value})} required /></div>
                                    <div className="grid gap-2"><Label>End Time</Label><Input type="time" value={form.end_time} onChange={e => setForm({...form, end_time: e.target.value})} required /></div>
                                </div>
                                <div className="grid gap-2"><Label>Show Title (optional)</Label><Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Morning Show" /></div>
                                <div className="flex justify-end gap-2 mt-2">
                                    <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                                    <Button type="submit">{editSlot ? 'Update' : 'Create'}</Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Weekly Calendar View */}
                <div className="grid gap-4">
                    {slotsByDay.map(({ day, index, slots: daySlots }) => (
                        <GlassCard key={index} className="p-4">
                            <div className="flex items-center gap-3 mb-3">
                                <span className={`text-xs font-bold px-2 py-1 rounded ${DAY_COLORS[index]}`}>{day}</span>
                                <span className="text-xs text-muted-foreground">{daySlots.length} slot{daySlots.length !== 1 ? 's' : ''}</span>
                            </div>
                            {daySlots.length === 0 ? (
                                <p className="text-sm text-muted-foreground/50 pl-2">No scheduled slots</p>
                            ) : (
                                <div className="space-y-2">
                                    {daySlots.map(slot => (
                                        <div key={slot.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 group">
                                            <div className="flex items-center gap-3">
                                                <Clock className="h-4 w-4 text-muted-foreground" />
                                                <span className="text-sm font-mono">{slot.start_time.slice(0,5)} – {slot.end_time.slice(0,5)}</span>
                                                <span className="text-sm font-medium">{slot.dj_account?.display_name ?? 'Unknown DJ'}</span>
                                                {slot.title && <span className="text-xs text-muted-foreground">· {slot.title}</span>}
                                            </div>
                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button variant="ghost" size="sm" onClick={() => handleEdit(slot)}><Pencil className="h-3.5 w-3.5" /></Button>
                                                <Button variant="ghost" size="sm" onClick={() => handleDelete(slot.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                                            </div>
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

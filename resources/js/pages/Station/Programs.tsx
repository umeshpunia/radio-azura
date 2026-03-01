import { confirmAction } from '@/lib/alerts';
import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { Plus, Mic, Pencil, Trash2 } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import axios from 'axios';

interface Station {
    id: string;
    name: string;
    timezone: string;
}

interface Program {
    id: string;
    title: string;
    description: string | null;
    start_time: string;
    end_time: string;
    days_of_week: number[] | null;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Programs({ station }: { station: Station }) {
    const [programs, setPrograms] = useState<Program[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingProgram, setEditingProgram] = useState<Program | null>(null);

    const [form, setForm] = useState({
        title: '',
        description: '',
        start_time: '12:00',
        end_time: '14:00',
        days_of_week: [] as number[],
    });

    useEffect(() => {
        fetchPrograms();
    }, []);

    const fetchPrograms = async () => {
        try {
            const res = await axios.get(`/api/stations/${station.id}/programs`);
            setPrograms(res.data.data || []);
        } catch (error) {
            console.error('Failed to fetch programs', error);
        }
    };

    const handleCreateOrUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingProgram) {
                await axios.put(`/api/stations/${station.id}/programs/${editingProgram.id}`, form);
            } else {
                await axios.post(`/api/stations/${station.id}/programs`, form);
            }
            setIsDialogOpen(false);
            fetchPrograms();
        } catch (error) {
            console.error('Failed to save program', error);
        }
    };

    const handleEdit = (program: Program) => {
        setEditingProgram(program);
        setForm({
            title: program.title,
            description: program.description || '',
            start_time: program.start_time.substring(0, 5),
            end_time: program.end_time.substring(0, 5),
            days_of_week: program.days_of_week || [],
        });
        setIsDialogOpen(true);
    };

    const handleDelete = async (programId: string) => {
        if (!(await confirmAction("Confirm Action", 'Are you sure you want to delete this program?'))) return;
        try {
            await axios.delete(`/api/stations/${station.id}/programs/${programId}`);
            fetchPrograms();
        } catch (error) {
            console.error('Failed to delete program', error);
        }
    };

    const toggleDay = (dayIndex: number) => {
        setForm(prev => {
            const days = prev.days_of_week.includes(dayIndex)
                ? prev.days_of_week.filter(d => d !== dayIndex)
                : [...prev.days_of_week, dayIndex];
            return { ...prev, days_of_week: days };
        });
    };

    const resetForm = () => {
        setEditingProgram(null);
        setForm({
            title: '',
            description: '',
            start_time: '12:00',
            end_time: '14:00',
            days_of_week: [],
        });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Station Management', href: '/station/manage' }, { title: 'Programs', href: `/station/${station.id}/programs` }]}>
            <Head title={`Programs - ${station.name}`} />

            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                            <Mic className="h-8 w-8 text-primary" />
                            Programs (Shows)
                        </h1>
                        <p className="mt-2 text-muted-foreground">
                            Manage scheduled shows for your station. All times are evaluated in your station's active timezone: <strong>{station.timezone || 'UTC'}</strong>.
                        </p>
                    </div>

                    <Dialog open={isDialogOpen} onOpenChange={(open) => {
                        setIsDialogOpen(open);
                        if (!open) resetForm();
                    }}>
                        <DialogTrigger asChild>
                            <Button onClick={resetForm}>
                                <Plus className="mr-2 h-4 w-4" />
                                New Program
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px]">
                            <DialogHeader>
                                <DialogTitle>{editingProgram ? 'Edit Program' : 'Create Program'}</DialogTitle>
                                <DialogDescription>
                                    Set the schedule for this show. Times apply to the station timezone ({station.timezone || 'UTC'}).
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleCreateOrUpdate} className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="title">Program Title</Label>
                                    <Input
                                        id="title"
                                        value={form.title}
                                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                                        required
                                        placeholder="Morning Show with John"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="description">Description (Optional)</Label>
                                    <Input
                                        id="description"
                                        value={form.description}
                                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    />
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="start_time">Start Time</Label>
                                        <Input
                                            id="start_time"
                                            type="time"
                                            value={form.start_time}
                                            onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="end_time">End Time</Label>
                                        <Input
                                            id="end_time"
                                            type="time"
                                            value={form.end_time}
                                            onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-2 mt-2">
                                    <Label>Air Days (Repeats Weekly)</Label>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {DAYS.map((day, index) => (
                                            <Button
                                                key={day}
                                                type="button"
                                                variant={form.days_of_week.includes(index) ? "default" : "outline"}
                                                size="sm"
                                                onClick={() => toggleDay(index)}
                                            >
                                                {day}
                                            </Button>
                                        ))}
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">Leave all unselected for a one-off or everyday default event if your rules allow it.</p>
                                </div>

                                <div className="mt-4 flex justify-end gap-2">
                                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                                    <Button type="submit">Save Program</Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="grid gap-6">
                    {programs.length === 0 ? (
                        <GlassCard className="p-12 text-center flex flex-col items-center justify-center border-dashed">
                            <Mic className="h-12 w-12 text-muted-foreground/50 mb-4" />
                            <h3 className="text-lg font-medium">No programs found</h3>
                            <p className="text-sm text-muted-foreground mt-1 max-w-md">
                                You haven't added any scheduled shows yet. Create your first program to start scheduling.
                            </p>
                        </GlassCard>
                    ) : (
                        programs.map((program) => (
                            <GlassCard key={program.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h3 className="font-semibold text-lg">{program.title}</h3>
                                    {program.description && (
                                        <p className="text-sm text-muted-foreground mt-1">{program.description}</p>
                                    )}
                                    <div className="flex flex-wrap gap-2 mt-3 items-center text-sm font-medium">
                                        <span className="bg-primary/10 text-primary px-2.5 py-0.5 rounded-full border border-primary/20">
                                            {program.start_time.substring(0, 5)} - {program.end_time.substring(0, 5)}
                                        </span>
                                        {program.days_of_week && program.days_of_week.length > 0 ? (
                                            <span className="text-muted-foreground flex gap-1">
                                                {program.days_of_week.map(d => DAYS[d]).join(', ')}
                                            </span>
                                        ) : (
                                            <span className="text-muted-foreground italic">Every day</span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-2 shrink-0">
                                    <Button variant="outline" size="sm" onClick={() => handleEdit(program)}>
                                        <Pencil className="h-4 w-4 mr-2" />
                                        Edit
                                    </Button>
                                    <Button variant="destructive" size="sm" onClick={() => handleDelete(program.id)}>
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

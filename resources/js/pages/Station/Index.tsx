import { Head, Link, useForm } from '@inertiajs/react';
import { Plus, Radio, Check, ChevronsUpDown } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { store, show } from '@/routes/station';
import type { BreadcrumbItem } from '@/types';

export default function StationIndex({ stations, timezones }: { stations: any[], timezones: { id: string, label: string }[] }) {
    const [open, setOpen] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard().url },
        { title: 'Manage Stations', href: '#' },
    ];

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        description: '',
        timezone: 'UTC',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(store.url(), {
            onSuccess: () => {
                reset();
                setIsDialogOpen(false);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Stations" />

            <div className="flex flex-col gap-6 p-6 animate-fade-in">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold leading-none tracking-tight">Your Stations</h2>
                        <p className="text-sm text-muted-foreground mt-1">Manage your broadcast stations and settings.</p>
                    </div>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="cursor-pointer btn-gradient shimmer-hover rounded-xl">
                                <Plus className="mr-2 h-4 w-4" /> Add Station
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px] glass">
                            <DialogHeader>
                                <DialogTitle>Create New Station</DialogTitle>
                                <DialogDescription>
                                    Add a new radio station to your network. Fill out the details below.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={submit} className="space-y-4 pt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Station Name</Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="My Awesome Radio" required
                                        className="focus-glow transition-all"
                                    />
                                    {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Input
                                        id="description"
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        placeholder="Optional description"
                                        className="focus-glow transition-all"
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
                                        <PopoverContent className="w-full p-0">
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

                                <div className="pt-4">
                                    <Button type="submit" disabled={processing} className="w-full btn-gradient shimmer-hover rounded-xl h-11">
                                        <Plus className="mr-2 h-4 w-4" /> Create Station
                                    </Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="grid gap-6">
                    {/* Stations List */}
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {stations.length === 0 ? (
                            <div className="col-span-full card-premium p-10 text-center">
                                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary animate-float">
                                    <Radio className="h-8 w-8 text-white" />
                                </div>
                                <h3 className="text-base font-semibold">No stations yet</h3>
                                <p className="text-sm text-muted-foreground mt-1">Create your first station to get started broadcasting.</p>
                            </div>
                        ) : (
                            stations.map((station, i) => (
                                <Link
                                    key={station.id}
                                    href={show.url(station.id)}
                                    className={`group card-premium p-6 animate-slide-up stagger-${Math.min(i + 1, 6)}`}
                                >
                                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl gradient-primary shadow-sm">
                                        <Radio size={22} className="text-white" />
                                    </div>
                                    <h3 className="truncate text-lg font-semibold group-hover:text-primary transition-colors">{station.name}</h3>
                                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                                        {station.description || 'No description provided.'}
                                    </p>
                                    <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                                        <span>{station.timezone}</span>
                                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium text-[11px] ${station.is_active ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'}`}>
                                            <span className={station.is_active ? 'status-dot-active' : 'status-dot-inactive'} />
                                            {station.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

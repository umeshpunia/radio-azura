import React, { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { Check, Download, Calendar as CalendarIcon, FileBarChart } from 'lucide-react';

interface ReportsProps {
    station: any;
}

export default function Reports({ station }: ReportsProps) {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const handleDownload = () => {
        if (!startDate || !endDate) {
            alert('Please select both start and end dates.');
            return;
        }

        const url = `/api/stations/${station.id}/reports/compliance?start_date=${startDate}&end_date=${endDate}`;
        window.open(url, '_blank');
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Station Management', href: '/station/manage' }, { title: 'Reports', href: `/station/${station.id}/reports` }]}>
            <Head title={`Reports - ${station.name}`} />

            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-white">Compliance Reports</h1>
                        <p className="mt-2 text-sm text-neutral-400">
                            Download historical playback logs for PRO reporting and auditing.
                        </p>
                    </div>
                    <FileBarChart className="h-10 w-10 text-brand-400 opacity-80" />
                </div>

                <GlassCard className="p-6">
                    <h2 className="mb-4 text-xl font-semibold text-white">Export Track History</h2>
                    <p className="mb-6 text-sm text-neutral-400">
                        Tracks are automatically pruned after 90 days. Select a date range to generate a CSV export containing the played timestamp, artist, title, ISRC, and duration.
                    </p>

                    <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
                        <div className="flex-1">
                            <label className="mb-2 block text-sm font-medium text-neutral-300">Start Date</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full rounded-md border border-white/10 bg-black/40 px-4 py-2 text-white focus-glow"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="mb-2 block text-sm font-medium text-neutral-300">End Date</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                min={startDate}
                                className="w-full rounded-md border border-white/10 bg-black/40 px-4 py-2 text-white focus-glow"
                            />
                        </div>
                        <div className="flex-none pb-1">
                            <Button onClick={handleDownload} className="btn-gradient shimmer-hover flex items-center gap-2">
                                <Download className="h-4 w-4" />
                                Download CSV
                            </Button>
                        </div>
                    </div>
                </GlassCard>
            </div>
        </AppLayout>
    );
}

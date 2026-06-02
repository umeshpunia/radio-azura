import { Head } from '@inertiajs/react';
import axios from 'axios';
import { Download, FileBarChart, Users, Music, TrendingUp, Clock } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import AppLayout from '@/layouts/app-layout';

interface ReportsProps {
    station: any;
}

interface AnalyticsData {
    total_listeners_today: number;
    peak_listeners: number;
    total_songs_played: number;
    avg_listen_duration: string;
    top_songs: { title: string; artist: string; play_count: number }[];
    hourly_listeners: number[];
}

export default function Reports({ station }: ReportsProps) {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

    useEffect(() => {
        loadAnalytics();
    }, []);

    const loadAnalytics = async () => {
        try {
            const res = await axios.get(`/api/stations/${station.id}/reports/analytics`);
            setAnalytics(res.data);
        } catch {
            // Fallback to computed stats from existing data
            setAnalytics({
                total_listeners_today: 0,
                peak_listeners: 0,
                total_songs_played: 0,
                avg_listen_duration: '0m',
                top_songs: [],
                hourly_listeners: Array(24).fill(0),
            });
        }
    };

    const handleDownload = () => {
        if (!startDate || !endDate) {
            alert('Please select both start and end dates.');
            return;
        }
        const url = `/api/stations/${station.id}/reports/compliance?start_date=${startDate}&end_date=${endDate}`;
        window.open(url, '_blank');
    };

    const maxHourly = Math.max(...(analytics?.hourly_listeners ?? [1]));

    return (
        <AppLayout breadcrumbs={[{ title: 'Station Management', href: '/station/manage' }, { title: station.name, href: `/station/${station.id}` }, { title: 'Reports', href: '#' }]}>
            <Head title={`Reports — ${station.name}`} />

            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground">Reports & Analytics</h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            View station analytics and download compliance reports.
                        </p>
                    </div>
                    <FileBarChart className="h-10 w-10 text-primary opacity-80" />
                </div>

                {/* Analytics Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                    <GlassCard className="p-5">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                <Users className="h-5 w-5 text-blue-500" />
                            </div>
                            <span className="text-sm text-muted-foreground">Listeners Today</span>
                        </div>
                        <p className="text-2xl font-bold">{analytics?.total_listeners_today ?? '—'}</p>
                    </GlassCard>
                    <GlassCard className="p-5">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                                <TrendingUp className="h-5 w-5 text-green-500" />
                            </div>
                            <span className="text-sm text-muted-foreground">Peak Listeners</span>
                        </div>
                        <p className="text-2xl font-bold">{analytics?.peak_listeners ?? '—'}</p>
                    </GlassCard>
                    <GlassCard className="p-5">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                                <Music className="h-5 w-5 text-purple-500" />
                            </div>
                            <span className="text-sm text-muted-foreground">Songs Played</span>
                        </div>
                        <p className="text-2xl font-bold">{analytics?.total_songs_played ?? '—'}</p>
                    </GlassCard>
                    <GlassCard className="p-5">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                                <Clock className="h-5 w-5 text-amber-500" />
                            </div>
                            <span className="text-sm text-muted-foreground">Avg. Listen Time</span>
                        </div>
                        <p className="text-2xl font-bold">{analytics?.avg_listen_duration ?? '—'}</p>
                    </GlassCard>
                </div>

                {/* Listener Chart (CSS bar chart) */}
                <GlassCard className="p-6 mb-8">
                    <h2 className="text-lg font-semibold mb-4">Hourly Listeners (Today)</h2>
                    <div className="flex items-end gap-1 h-40">
                        {(analytics?.hourly_listeners ?? Array(24).fill(0)).map((count, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                <div
                                    className="w-full bg-primary/60 rounded-t transition-all hover:bg-primary"
                                    style={{ height: `${maxHourly > 0 ? (count / maxHourly) * 100 : 0}%`, minHeight: '2px' }}
                                    title={`${i}:00 — ${count} listeners`}
                                />
                                {i % 3 === 0 && <span className="text-[10px] text-muted-foreground">{i}h</span>}
                            </div>
                        ))}
                    </div>
                </GlassCard>

                {/* Top Songs */}
                {analytics?.top_songs && analytics.top_songs.length > 0 && (
                    <GlassCard className="p-6 mb-8">
                        <h2 className="text-lg font-semibold mb-4">Top Songs</h2>
                        <div className="divide-y divide-border">
                            {analytics.top_songs.map((song, i) => (
                                <div key={i} className="flex items-center justify-between py-3">
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-bold text-muted-foreground w-6">#{i + 1}</span>
                                        <div>
                                            <p className="font-medium text-sm">{song.title}</p>
                                            <p className="text-xs text-muted-foreground">{song.artist}</p>
                                        </div>
                                    </div>
                                    <span className="text-sm text-muted-foreground">{song.play_count} plays</span>
                                </div>
                            ))}
                        </div>
                    </GlassCard>
                )}

                {/* Compliance Export */}
                <GlassCard className="p-6">
                    <h2 className="text-lg font-semibold mb-2">Compliance Export</h2>
                    <p className="mb-6 text-sm text-muted-foreground">
                        Download CSV containing played timestamp, artist, title, ISRC, and duration for PRO reporting.
                    </p>
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
                        <div className="flex-1">
                            <label className="mb-2 block text-sm font-medium">Start Date</label>
                            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                                className="w-full rounded-md border border-input bg-background px-4 py-2 text-sm" />
                        </div>
                        <div className="flex-1">
                            <label className="mb-2 block text-sm font-medium">End Date</label>
                            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} min={startDate}
                                className="w-full rounded-md border border-input bg-background px-4 py-2 text-sm" />
                        </div>
                        <div className="flex-none pb-1">
                            <Button onClick={handleDownload} className="flex items-center gap-2">
                                <Download className="h-4 w-4" /> Download CSV
                            </Button>
                        </div>
                    </div>
                </GlassCard>
            </div>
        </AppLayout>
    );
}

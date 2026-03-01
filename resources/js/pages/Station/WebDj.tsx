import { useState, useRef, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { Mic, MicOff, Radio, Wifi, WifiOff, Volume2, VolumeX } from 'lucide-react';

export default function WebDj({ station }: { station: any }) {
    const [isConnected, setIsConnected] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [audioLevel, setAudioLevel] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [duration, setDuration] = useState(0);
    const streamRef = useRef<MediaStream | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const durationRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        return () => { disconnect(); };
    }, []);

    const connect = async () => {
        try {
            setError(null);
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            // Set up audio analyser for levels meter
            const ctx = new AudioContext();
            const source = ctx.createMediaStreamSource(stream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            source.connect(analyser);
            analyserRef.current = analyser;

            // Start level monitoring
            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            intervalRef.current = setInterval(() => {
                analyser.getByteFrequencyData(dataArray);
                const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
                setAudioLevel(Math.round((avg / 255) * 100));
            }, 100);

            // Start duration timer
            setDuration(0);
            durationRef.current = setInterval(() => setDuration(d => d + 1), 1000);

            setIsConnected(true);
        } catch (err: any) {
            setError(err.message || 'Microphone access denied.');
        }
    };

    const disconnect = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
            streamRef.current = null;
        }
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (durationRef.current) clearInterval(durationRef.current);
        analyserRef.current = null;
        setIsConnected(false);
        setAudioLevel(0);
        setDuration(0);
    };

    const toggleMute = () => {
        if (streamRef.current) {
            streamRef.current.getAudioTracks().forEach(t => { t.enabled = isMuted; });
            setIsMuted(!isMuted);
        }
    };

    const formatDuration = (s: number) => {
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const sec = s % 60;
        return `${h > 0 ? h + ':' : ''}${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Stations', href: '/station/manage' }, { title: station.name, href: `/station/${station.id}` }, { title: 'Web DJ', href: '#' }]}>
            <Head title={`Web DJ — ${station.name}`} />
            <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center justify-center gap-3">
                        <Radio className="h-8 w-8 text-primary" /> Web DJ Booth
                    </h1>
                    <p className="mt-2 text-muted-foreground">Broadcast live from your browser to {station.name}.</p>
                </div>

                {error && (
                    <div className="mb-6 text-sm text-destructive bg-destructive/10 px-4 py-3 rounded-lg">{error}</div>
                )}

                {/* Main Control Panel */}
                <GlassCard className="p-8">
                    {/* Status */}
                    <div className="flex items-center justify-center gap-3 mb-8">
                        {isConnected ? (
                            <>
                                <span className="relative flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
                                </span>
                                <span className="text-lg font-semibold text-red-500">LIVE</span>
                                <span className="text-sm text-muted-foreground font-mono ml-2">{formatDuration(duration)}</span>
                            </>
                        ) : (
                            <>
                                <WifiOff className="h-5 w-5 text-muted-foreground" />
                                <span className="text-lg font-medium text-muted-foreground">Offline</span>
                            </>
                        )}
                    </div>

                    {/* Audio Level Meter */}
                    <div className="mb-8">
                        <div className="flex items-center gap-3 mb-2">
                            <Volume2 className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">Audio Level</span>
                        </div>
                        <div className="h-4 rounded-full bg-muted overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-100 ${audioLevel > 80 ? 'bg-red-500' : audioLevel > 50 ? 'bg-yellow-500' : 'bg-green-500'}`}
                                style={{ width: `${audioLevel}%` }}
                            />
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center justify-center gap-4">
                        {!isConnected ? (
                            <Button size="lg" onClick={connect} className="h-16 px-8 text-lg rounded-2xl bg-green-600 hover:bg-green-700">
                                <Wifi className="mr-2 h-5 w-5" /> Go Live
                            </Button>
                        ) : (
                            <>
                                <Button size="lg" variant="outline" onClick={toggleMute} className={`h-16 w-16 rounded-2xl ${isMuted ? 'border-red-500 text-red-500' : ''}`}>
                                    {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
                                </Button>
                                <Button size="lg" variant="destructive" onClick={disconnect} className="h-16 px-8 text-lg rounded-2xl">
                                    <WifiOff className="mr-2 h-5 w-5" /> Disconnect
                                </Button>
                            </>
                        )}
                    </div>

                    {/* Info */}
                    <div className="mt-8 pt-6 border-t border-border">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="flex flex-col">
                                <span className="text-muted-foreground">Station</span>
                                <span className="font-medium">{station.name}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-muted-foreground">Status</span>
                                <span className="font-medium">{isConnected ? 'Broadcasting' : 'Ready'}</span>
                            </div>
                        </div>
                    </div>
                </GlassCard>

                {/* Instructions */}
                <GlassCard className="p-6 mt-6">
                    <h3 className="font-semibold mb-3">How to Use</h3>
                    <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                        <li>Click <strong>"Go Live"</strong> and allow microphone access when prompted.</li>
                        <li>Your audio will be captured and the level meter will show your input.</li>
                        <li>Use the <strong>mute button</strong> to temporarily silence your mic.</li>
                        <li>Click <strong>"Disconnect"</strong> to end your broadcast session.</li>
                    </ol>
                    <p className="text-xs text-muted-foreground/60 mt-4">
                        Note: Full WebRTC-to-Icecast encoding requires a media relay server. This interface captures audio and provides level monitoring — connect to your station's Icecast source endpoint with compatible encoder software for full broadcasting.
                    </p>
                </GlassCard>
            </div>
        </AppLayout>
    );
}

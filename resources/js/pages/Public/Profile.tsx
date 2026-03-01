import { Head } from '@inertiajs/react';
import { Radio, Play, Pause, Volume2, Share2, Heart, Music2, Headphones, Activity, Search, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

export default function PublicProfile({ station }: { station: any }) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState([80]);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // State for live metadata
    const [nowPlaying, setNowPlaying] = useState<{
        title: string;
        artist: string;
        coverArt: string | null;
        listeners: number;
    }>({
        title: 'Loading Stream...',
        artist: 'Please wait',
        coverArt: station.cover_art_url || null,
        listeners: 0
    });

    const [history, setHistory] = useState<any[]>([]);

    const [sessionId, setSessionId] = useState<string | null>(null);
    
    // Request Modal State
    const [requestSearchObj, setRequestSearchObj] = useState('');
    const [requestResults, setRequestResults] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [requestStatus, setRequestStatus] = useState<{type: 'idle'|'loading'|'success'|'error', msg: string}>({type: 'idle', msg: ''});

    useEffect(() => {
        // Initialize Audio context
        if (!audioRef.current!) {
            audioRef.current = new Audio(station.stream_url);
        }

        audioRef.current.volume = volume[0] / 100;

        const handleUnload = () => {
            if (sessionId) {
                // Send synchronous disconnect on page exit
                navigator.sendBeacon(`/api/public/stations/${station.id}/heartbeat`, JSON.stringify({
                    action: 'disconnect',
                    session_id: sessionId,
                }));
            }
        };
        window.addEventListener('beforeunload', handleUnload);

        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.src = '';
            }
            window.removeEventListener('beforeunload', handleUnload);
        };
    }, [sessionId]);

    const handleShare = async () => {
        const shareData = {
            title: `${station.name} - Listen Live on RadioAzura`,
            text: station.description || `Tune into ${station.name} live!`,
            url: window.location.href,
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(window.location.href);
                alert('Link copied to clipboard!');
            }
        } catch (err) {
            console.error('Error sharing:', err);
        }
    };

    const sendHeartbeat = async (action: 'connect' | 'ping' | 'disconnect') => {
        try {
            const csrfToken = document.head.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const res = await fetch(`/api/public/stations/${station.id}/heartbeat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken || '',
                },
                body: JSON.stringify({ action, session_id: sessionId })
            });
            if (res.ok && action === 'connect') {
                const data = await res.json();
                setSessionId(data.session_id);
            }
        } catch (error) {
            console.error('Heartbeat failed', error);
        }
    };

    // Keepalive ping interval
    useEffect(() => {
        if (!isPlaying || !sessionId) return;
        const pingInterval = setInterval(() => {
            sendHeartbeat('ping');
        }, 15000); // ping every 15s

        return () => {
            clearInterval(pingInterval);
        };
    }, [isPlaying, sessionId]);

    const togglePlay = () => {
        if (!audioRef.current) return;

        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
            if (sessionId) sendHeartbeat('disconnect');
        } else {
            // Because it's a livestream, we should reload the source so we don't play from buffer history
            audioRef.current.load();
            const playPromise = audioRef.current.play();
            if (playPromise !== undefined) {
                playPromise
                    .then(() => {
                        setIsPlaying(true);
                        sendHeartbeat('connect');
                    })
                    .catch((err) => {
                        console.error("Autoplay prevented:", err);
                        setIsPlaying(false);
                    });
            }
        }
    };

    const handleVolumeChange = (value: number[]) => {
        setVolume(value);
        if (audioRef.current) {
            audioRef.current.volume = value[0] / 100;
        }
    };

    // Live metadata polling
    useEffect(() => {
        const fetchMetadata = async () => {
            try {
                const res = await fetch(`/api/public/stations/${station.id}/now-playing`);
                if (res.ok) {
                    const data = await res.json();
                    
                    if (data.now_playing) {
                        setNowPlaying({
                            title: data.now_playing.title,
                            artist: data.now_playing.artist || station.name,
                            coverArt: data.now_playing.cover_art_url || station.cover_art_url,
                            listeners: data.listeners.current
                        });
                    } else {
                         setNowPlaying({
                            title: 'Broadcast Live',
                            artist: station.name,
                            coverArt: station.cover_art_url,
                            listeners: data.listeners.current
                        });
                    }

                    if (data.history) {
                        setHistory(data.history);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch now playing data", error);
            }
        };

        // Fetch immediately
        fetchMetadata();

        // Then poll every 10 seconds
        const pollInterval = setInterval(fetchMetadata, 10000);

        return () => clearInterval(pollInterval);
    }, [station.id]);

    // Handle Request Search
    useEffect(() => {
        const timer = setTimeout(async () => {
             if (requestSearchObj.length >= 2) {
                 setIsSearching(true);
                 try {
                     const res = await fetch(`/api/public/stations/${station.id}/requests/search?q=${encodeURIComponent(requestSearchObj)}`);
                     if (res.ok) {
                         const json = await res.json();
                         setRequestResults(json.data || []);
                     }
                 } catch (e) {
                     console.error("Search failed");
                 } finally {
                     setIsSearching(false);
                 }
             } else {
                 setRequestResults([]);
             }
        }, 500); // 500ms debounce
        
        return () => clearTimeout(timer);
    }, [requestSearchObj, station.id]);

    const submitRequest = async (mediaId: string) => {
        setRequestStatus({ type: 'loading', msg: '' });
        try {
             const csrfToken = document.head.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
             const res = await fetch(`/api/public/stations/${station.id}/requests`, {
                 method: 'POST',
                 headers: {
                     'Content-Type': 'application/json',
                     'X-CSRF-TOKEN': csrfToken || '',
                 },
                 body: JSON.stringify({ media_id: mediaId })
             });
             
             const data = await res.json();
             if (res.ok) {
                 setRequestStatus({ type: 'success', msg: data.message });
                 setRequestSearchObj('');
             } else {
                 setRequestStatus({ type: 'error', msg: data.error || 'Failed to submit request.' });
             }
        } catch (e) {
             setRequestStatus({ type: 'error', msg: 'Network error submitting request.' });
        }
    };

    return (
        <div className="min-h-screen bg-neutral-50 dark:bg-black text-neutral-900 dark:text-neutral-100 font-sans selection:bg-indigo-500/30">
            <Head title={`${station.name} - Listen Live`} />

            {/* Top Navigation */}
            <header className="sticky top-0 z-50 border-b border-neutral-200/50 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-black/80 flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                        <Radio size={18} />
                    </div>
                    <span className="font-semibold tracking-tight">RadioAzura</span>
                </div>
                <div>
                    <Button variant="ghost" size="sm" className="rounded-full" onClick={handleShare}>
                        <Share2 className="h-4 w-4 mr-2" /> Share Station
                    </Button>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-6 py-12 md:py-20 flex flex-col items-center">
                
                {/* Station Hero / Cover Art */}
                <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl shadow-indigo-500/10 border border-neutral-200 dark:border-white/10 group bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center">
                    {nowPlaying.coverArt ? (
                        <img 
                            src={nowPlaying.coverArt} 
                            alt="Album Art" 
                            className={`w-full h-full object-cover transition-transform duration-700 ${isPlaying ? 'scale-105' : 'scale-100'}`}
                        />
                    ) : (
                        <Music2 className="w-24 h-24 text-neutral-300 dark:text-neutral-700" />
                    )}
                    
                    {/* Live Indicator Badge */}
                    <div className="absolute top-4 left-4 flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-xs font-medium text-white shadow-sm border border-white/10">
                        <span className="relative flex h-2 w-2">
                            {isPlaying && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>}
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500"></span>
                        </span>
                        LIVE
                    </div>

                    <div className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-xs font-medium text-white shadow-sm border border-white/10">
                        <Activity className="h-3 w-3 text-indigo-400" /> {nowPlaying.listeners} Tuning In
                    </div>
                </div>

                {/* Typography & Track Info */}
                <div className="mt-10 md:mt-12 text-center max-w-2xl px-4 flex flex-col items-center">
                    <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white mb-2 leading-tight">
                        {nowPlaying.title}
                    </h1>
                    <p className="text-xl md:text-2xl text-neutral-500 dark:text-neutral-400 font-medium">
                        {nowPlaying.artist}
                    </p>
                    <p className="mt-6 text-sm text-neutral-400 dark:text-neutral-500 max-w-md mx-auto">
                        {station.description || `Welcome to ${station.name}. We're streaming the best hits 24/7.`}
                    </p>
                </div>

                {/* Player Controls Container */}
                <div className="mt-12 w-full max-w-md bg-white dark:bg-neutral-900 rounded-3xl p-6 shadow-xl shadow-neutral-200/50 dark:shadow-none border border-neutral-100 dark:border-white/5 flex flex-col items-center relative overflow-hidden">
                    
                    {/* Abstract visualizer wave mock */}
                    {isPlaying && (
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent animate-pulse origin-left"></div>
                    )}

                    <div className="flex items-center justify-between w-full mb-8 px-4">
                        <Dialog onOpenChange={(open) => { if(!open) { setRequestStatus({type:'idle', msg:''}); setRequestSearchObj(''); } }}>
                            <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="group/req rounded-full h-12 w-12 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 relative transition-all">
                                    <Heart className="h-5 w-5" />
                                    {/* Tooltip on large screens */}
                                    <span className="absolute -top-10 scale-0 transition-all rounded bg-black/80 p-2 text-xs text-white group-hover/req:scale-100 dark:bg-neutral-800">
                                        Request Song
                                    </span>
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[500px]">
                                <DialogHeader>
                                    <DialogTitle>Request a Song</DialogTitle>
                                    <DialogDescription>
                                        Search for a track to add to the station's upcoming queue.
                                    </DialogDescription>
                                </DialogHeader>
                                
                                <div className="mt-4 space-y-4">
                                    {requestStatus.type === 'success' ? (
                                        <div className="rounded-lg bg-green-50 dark:bg-green-500/10 p-4 flex flex-col items-center justify-center text-center text-green-700 dark:text-green-400">
                                             <CheckCircle2 className="h-8 w-8 mb-2" />
                                             <p className="font-medium">{requestStatus.msg}</p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="relative">
                                                <Search className="absolute left-3 top-3 h-4 w-4 text-neutral-400" />
                                                <Input 
                                                    placeholder="Search artist or title..." 
                                                    className="pl-9 bg-neutral-100 dark:bg-neutral-900 border-none h-10"
                                                    value={requestSearchObj}
                                                    onChange={(e) => setRequestSearchObj(e.target.value)}
                                                    autoFocus
                                                />
                                                {isSearching && (
                                                    <Loader2 className="absolute right-3 top-3 h-4 w-4 text-indigo-500 animate-spin" />
                                                )}
                                            </div>
                                            
                                            {requestStatus.type === 'error' && (
                                                <div className="flex items-center gap-2 text-sm text-red-500 bg-red-50 dark:bg-red-500/10 p-3 rounded-md">
                                                    <AlertCircle className="h-4 w-4 flex-shrink-0" /> {requestStatus.msg}
                                                </div>
                                            )}

                                            <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                                                {requestSearchObj.length > 0 && requestResults.length === 0 && !isSearching && (
                                                     <p className="text-center text-sm text-neutral-500 py-4">No matching songs found in rotation.</p>
                                                )}
                                                {requestResults.map((track) => (
                                                    <div key={track.id} className="flex items-center gap-3 p-2 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 rounded-lg group transition-colors">
                                                        <div className="h-10 w-10 shrink-0 rounded bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                                                            {track.cover_art_url ? (
                                                                <img src={track.cover_art_url} alt="" className="h-full w-full object-cover" />
                                                            ) : (
                                                                <div className="flex h-full w-full items-center justify-center text-neutral-400">
                                                                    <Music2 className="h-4 w-4" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate">{track.title}</p>
                                                            <p className="text-xs text-neutral-500 truncate">{track.artist}</p>
                                                        </div>
                                                        <Button 
                                                            size="sm" 
                                                            variant="secondary"
                                                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                                                            onClick={() => submitRequest(track.id)}
                                                            disabled={requestStatus.type === 'loading'}
                                                        >
                                                            <Send className="h-3 w-3 mr-1" /> Request
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </DialogContent>
                        </Dialog>

                        <Button 
                            onClick={togglePlay}
                            className="rounded-full h-20 w-20 shadow-lg shadow-indigo-600/20 bg-indigo-600 hover:bg-indigo-700 text-white transition-transform active:scale-95"
                        >
                            {isPlaying ? (
                                <Pause className="h-8 w-8 fill-current" />
                            ) : (
                                <Play className="h-8 w-8 ml-1 fill-current" />
                            )}
                        </Button>

                        <div className="group relative">
                            <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10">
                                <Volume2 className="h-5 w-5" />
                            </Button>
                            {/* Hover Volume Slider */}
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 hidden group-hover:flex bg-white dark:bg-neutral-800 p-4 rounded-xl shadow-xl border border-neutral-200 dark:border-neutral-700 h-32 origin-bottom animate-in zoom-in-95">
                                <input 
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={volume[0]}
                                    onChange={(e) => handleVolumeChange([parseInt(e.target.value)])}
                                    style={{ writingMode: 'vertical-lr', direction: 'rtl' }}
                                    className="h-full w-2 cursor-pointer appearance-none rounded-full bg-neutral-200 dark:bg-neutral-700 
                                      [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 
                                      [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-indigo-600"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile Volume Control */}
                <div className="mt-8 flex md:hidden items-center gap-4 w-full max-w-xs px-4">
                    <Volume2 className="h-4 w-4 text-neutral-400" />
                    <input 
                        type="range"
                        min="0"
                        max="100"
                        value={volume[0]}
                        onChange={(e) => handleVolumeChange([parseInt(e.target.value)])}
                        className="flex-1 h-2 cursor-pointer appearance-none rounded-full bg-neutral-200 dark:bg-neutral-700
                          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 
                          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-indigo-600"
                    />
                </div>

                {/* Recent History */}
                {history.length > 0 && (
                    <div className="mt-16 w-full max-w-2xl px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <h3 className="text-xl font-semibold mb-6 flex items-center gap-2 text-neutral-900 dark:text-neutral-100">
                            <Headphones className="h-5 w-5 text-indigo-500" />
                            Recently Played
                        </h3>
                        <div className="space-y-4">
                            {history.map((track, idx) => (
                                <div key={track.id || idx} className="flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-white/5 shadow-sm transition-transform hover:-translate-y-0.5">
                                    <div className="h-12 w-12 rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-800 flex-shrink-0">
                                        {track.cover_art_url ? (
                                            <img src={track.cover_art_url} alt="" className="h-full w-full object-cover" />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center text-neutral-400">
                                                <Music2 className="h-5 w-5" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-neutral-900 dark:text-neutral-100 truncate text-base">
                                            {track.title}
                                        </p>
                                        <p className="text-sm text-neutral-500 truncate">
                                            {track.artist}
                                        </p>
                                    </div>
                                    <div className="text-xs text-neutral-400 font-medium whitespace-nowrap hidden sm:block">
                                        {new Date(track.played_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

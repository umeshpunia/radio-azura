/**
 * Global Audio Store — a lightweight event-driven store for managing
 * playback state across the app. Any page can call `useAudioStore()` to
 * play tracks, and the GlobalAudioPlayer reads from the same store.
 */
import { useSyncExternalStore, useCallback } from 'react';

export type AudioTrack = {
    id: string;
    title: string;
    artist: string;
    album?: string;
    genre?: string;
    duration?: number;
    streamUrl: string;
    coverUrl?: string | null;
};

type AudioState = {
    track: AudioTrack | null;
    playlist: AudioTrack[]; // ordered list for prev/next
    isPlaying: boolean;
    currentTime: number;
    duration: number;
    volume: number;
    isMuted: boolean;
};

type Listener = () => void;

let state: AudioState = {
    track: null,
    playlist: [],
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 0.8,
    isMuted: false,
};

const listeners = new Set<Listener>();
let audio: HTMLAudioElement | null = null;

function getAudio(): HTMLAudioElement {
    if (!audio) {
        audio = new Audio();
        audio.volume = state.volume;

        audio.addEventListener('timeupdate', () => {
            state = { ...state, currentTime: audio!.currentTime };
            emit();
        });
        audio.addEventListener('loadedmetadata', () => {
            state = { ...state, duration: audio!.duration };
            emit();
        });
        audio.addEventListener('ended', () => {
            state = { ...state, isPlaying: false };
            emit();
            // Auto-play next
            const idx = state.playlist.findIndex(t => t.id === state.track?.id);
            if (idx >= 0 && idx < state.playlist.length - 1) {
                actions.play(state.playlist[idx + 1]);
            }
        });
    }
    return audio;
}

function emit() {
    listeners.forEach(fn => fn());
}

function subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

function getSnapshot(): AudioState {
    return state;
}

export const actions = {
    play(track: AudioTrack) {
        const a = getAudio();
        if (state.track?.id === track.id) {
            // Toggle play/pause
            if (state.isPlaying) { a.pause(); state = { ...state, isPlaying: false }; }
            else { a.play(); state = { ...state, isPlaying: true }; }
        } else {
            a.src = track.streamUrl;
            a.play();
            state = { ...state, track, isPlaying: true, currentTime: 0, duration: 0 };
        }
        emit();
    },

    togglePlayPause() {
        const a = getAudio();
        if (!state.track) return;
        if (state.isPlaying) { a.pause(); state = { ...state, isPlaying: false }; }
        else { a.play(); state = { ...state, isPlaying: true }; }
        emit();
    },

    seekTo(pct: number) {
        const a = getAudio();
        if (state.duration && isFinite(state.duration)) {
            a.currentTime = pct * state.duration;
            state = { ...state, currentTime: a.currentTime };
            emit();
        }
    },

    setVolume(vol: number) {
        const a = getAudio();
        a.volume = vol;
        state = { ...state, volume: vol, isMuted: vol === 0 };
        emit();
    },

    toggleMute() {
        const a = getAudio();
        if (state.isMuted) {
            a.volume = state.volume || 0.8;
            state = { ...state, isMuted: false };
        } else {
            a.volume = 0;
            state = { ...state, isMuted: true };
        }
        emit();
    },

    next() {
        const idx = state.playlist.findIndex(t => t.id === state.track?.id);
        if (idx >= 0 && idx < state.playlist.length - 1) {
            actions.play(state.playlist[idx + 1]);
        }
    },

    prev() {
        const idx = state.playlist.findIndex(t => t.id === state.track?.id);
        if (idx > 0) {
            actions.play(state.playlist[idx - 1]);
        }
    },

    setPlaylist(tracks: AudioTrack[]) {
        state = { ...state, playlist: tracks };
        emit();
    },

    stop() {
        const a = getAudio();
        a.pause();
        a.src = '';
        state = { ...state, track: null, isPlaying: false, currentTime: 0, duration: 0 };
        emit();
    },
};

export function useAudioStore() {
    const snapshot = useSyncExternalStore(subscribe, getSnapshot);
    return { ...snapshot, ...actions };
}

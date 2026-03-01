<?php

namespace App\Services;

use App\Models\Station;

class HlsStreamConfig
{
    /**
     * Generate FFmpeg HLS transcoding command arguments for a station.
     */
    public static function generateCommand(Station $station): array
    {
        $qualities = $station->hls_qualities ?? ['128', '256', '320'];
        $segmentDuration = $station->hls_segment_duration ?? 6;
        $outputDir = storage_path("app/hls/{$station->id}");

        // Ensure output directory exists
        if (!is_dir($outputDir)) {
            mkdir($outputDir, 0755, true);
        }

        $mount = $station->defaultMount();
        $icecastUrl = "http://localhost:" . ($mount->port ?? 8000) . ($mount->path ?? "/radio_{$station->id}");

        $args = [
            'ffmpeg',
            '-i', $icecastUrl,
            '-hide_banner',
            '-loglevel', 'warning',
        ];

        $streamMaps = [];
        foreach ($qualities as $i => $bitrate) {
            $args = array_merge($args, [
                '-map', '0:a',
                "-c:a:{$i}", 'aac',
                "-b:a:{$i}", "{$bitrate}k",
                "-ac:{$i}", '2',
            ]);
            $streamMaps[] = "a:{$i}";
        }

        $args = array_merge($args, [
            '-var_stream_map', implode(' ', $streamMaps),
            '-f', 'hls',
            '-hls_time', (string)$segmentDuration,
            '-hls_list_size', '5',
            '-hls_flags', 'delete_segments+independent_segments',
            '-hls_segment_filename', "{$outputDir}/stream_%v_%03d.ts",
            '-master_pl_name', 'stream.m3u8',
            "{$outputDir}/stream_%v.m3u8",
        ]);

        return $args;
    }

    /**
     * Get the public URL for the HLS master playlist.
     */
    public static function getStreamUrl(Station $station): string
    {
        return "/hls/{$station->id}/stream.m3u8";
    }

    /**
     * Clean up HLS segments for a station.
     */
    public static function cleanup(Station $station): void
    {
        $dir = storage_path("app/hls/{$station->id}");
        if (is_dir($dir)) {
            $files = glob("{$dir}/*");
            foreach ($files as $file) {
                if (is_file($file)) {
                    unlink($file);
                }
            }
        }
    }

    /**
     * Get available quality presets.
     */
    public static function qualityPresets(): array
    {
        return [
            ['value' => '64', 'label' => '64 kbps (Low)'],
            ['value' => '96', 'label' => '96 kbps'],
            ['value' => '128', 'label' => '128 kbps (Standard)'],
            ['value' => '192', 'label' => '192 kbps'],
            ['value' => '256', 'label' => '256 kbps (High)'],
            ['value' => '320', 'label' => '320 kbps (HD)'],
        ];
    }
}

<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Podcast;
use Illuminate\Http\Response;

class PodcastRssController extends Controller
{
    public function feed(Podcast $podcast): Response
    {
        if (!$podcast->is_published) {
            abort(404, 'Podcast not found.');
        }

        $episodes = $podcast->episodes()
            ->where('is_published', true)
            ->whereNotNull('published_at')
            ->orderByDesc('published_at')
            ->get();

        $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        $xml .= '<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">' . "\n";
        $xml .= '<channel>' . "\n";
        $xml .= '  <title>' . e($podcast->title) . '</title>' . "\n";
        $xml .= '  <description>' . e($podcast->description ?? '') . '</description>' . "\n";
        $xml .= '  <link>' . e($podcast->website_url ?? url("/listen/{$podcast->station_id}")) . '</link>' . "\n";
        $xml .= '  <language>' . e($podcast->language ?? 'en') . '</language>' . "\n";
        $xml .= '  <atom:link href="' . e($podcast->rss_url) . '" rel="self" type="application/rss+xml" />' . "\n";

        if ($podcast->cover_art_url) {
            $xml .= '  <itunes:image href="' . e($podcast->cover_art_url) . '" />' . "\n";
            $xml .= '  <image><url>' . e($podcast->cover_art_url) . '</url><title>' . e($podcast->title) . '</title><link>' . e($podcast->website_url ?? '') . '</link></image>' . "\n";
        }

        if ($podcast->author) {
            $xml .= '  <itunes:author>' . e($podcast->author) . '</itunes:author>' . "\n";
            $xml .= '  <itunes:owner><itunes:name>' . e($podcast->author) . '</itunes:name></itunes:owner>' . "\n";
        }

        if ($podcast->category) {
            $xml .= '  <itunes:category text="' . e($podcast->category) . '" />' . "\n";
        }

        $xml .= '  <itunes:explicit>' . ($podcast->explicit ? 'yes' : 'no') . '</itunes:explicit>' . "\n";

        foreach ($episodes as $episode) {
            $xml .= '  <item>' . "\n";
            $xml .= '    <title>' . e($episode->title) . '</title>' . "\n";
            $xml .= '    <description>' . e($episode->description ?? '') . '</description>' . "\n";
            $xml .= '    <guid isPermaLink="false">' . e($episode->guid) . '</guid>' . "\n";
            $xml .= '    <pubDate>' . $episode->published_at->toRfc2822String() . '</pubDate>' . "\n";

            if ($episode->audio_url) {
                $ext = pathinfo($episode->audio_path, PATHINFO_EXTENSION);
                $mimeType = match ($ext) {
                    'mp3' => 'audio/mpeg',
                    'ogg' => 'audio/ogg',
                    'wav' => 'audio/wav',
                    'm4a' => 'audio/x-m4a',
                    default => 'audio/mpeg',
                };
                $xml .= '    <enclosure url="' . e($episode->audio_url) . '" length="' . $episode->file_size . '" type="' . $mimeType . '" />' . "\n";
            }

            $xml .= '    <itunes:duration>' . $episode->duration_seconds . '</itunes:duration>' . "\n";

            if ($episode->season) {
                $xml .= '    <itunes:season>' . $episode->season . '</itunes:season>' . "\n";
            }
            if ($episode->episode_number) {
                $xml .= '    <itunes:episode>' . $episode->episode_number . '</itunes:episode>' . "\n";
            }

            $xml .= '  </item>' . "\n";
        }

        $xml .= '</channel>' . "\n";
        $xml .= '</rss>';

        return response($xml, 200, ['Content-Type' => 'application/rss+xml; charset=utf-8']);
    }
}

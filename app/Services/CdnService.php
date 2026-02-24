<?php

namespace App\Services;

use App\Models\CdnEdgeNode;
use App\Models\Station;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class CdnService
{
    /**
     * Get the best edge node URL for a listener based on region and load.
     */
    public function getBestEdgeUrl(Station $station, ?string $listenerRegion = null): string
    {
        $query = CdnEdgeNode::where('station_id', $station->id)
            ->active()
            ->healthy();

        // Prefer nodes in the listener's region
        if ($listenerRegion) {
            $regionNode = (clone $query)
                ->where('region', $listenerRegion)
                ->orderBy('current_listeners', 'asc')
                ->first();

            if ($regionNode && $regionNode->hasCapacity()) {
                return $regionNode->url;
            }
        }

        // Fall back to least-loaded healthy node globally
        $bestNode = $query
            ->orderBy('is_primary', 'desc')
            ->orderBy('current_listeners', 'asc')
            ->first();

        if ($bestNode && $bestNode->hasCapacity()) {
            return $bestNode->url;
        }

        // Ultimate fallback: direct Icecast URL
        $defaultMount = $station->defaultMount();
        return $defaultMount ? $defaultMount->stream_url : $this->buildDirectUrl($station);
    }

    /**
     * Register a new edge node for a station.
     */
    public function addEdgeNode(Station $station, array $data): CdnEdgeNode
    {
        return CdnEdgeNode::create([
            'station_id' => $station->id,
            'name' => $data['name'],
            'url' => $data['url'],
            'region' => $data['region'] ?? null,
            'is_primary' => $data['is_primary'] ?? false,
            'max_listeners' => $data['max_listeners'] ?? null,
            'is_active' => true,
            'health_status' => 'unknown',
        ]);
    }

    /**
     * Remove an edge node.
     */
    public function removeEdgeNode(CdnEdgeNode $node): bool
    {
        return $node->delete();
    }

    /**
     * Run health checks on all active edge nodes for a station.
     */
    public function healthCheckAll(Station $station): array
    {
        $nodes = CdnEdgeNode::where('station_id', $station->id)
            ->active()
            ->get();

        $results = [];

        foreach ($nodes as $node) {
            $results[$node->id] = $this->checkNodeHealth($node);
        }

        return $results;
    }

    /**
     * Check health of a single edge node.
     */
    public function checkNodeHealth(CdnEdgeNode $node): bool
    {
        try {
            $response = Http::timeout(5)->head($node->url);
            $healthy = $response->successful() || $response->status() === 200;

            $node->update([
                'health_status' => $healthy ? 'healthy' : 'unhealthy',
                'last_health_check_at' => now(),
            ]);

            if (!$healthy) {
                Log::warning("CDN edge node '{$node->name}' unhealthy: HTTP {$response->status()}");
            }

            return $healthy;
        } catch (\Exception $e) {
            $node->update([
                'health_status' => 'unreachable',
                'last_health_check_at' => now(),
            ]);

            Log::error("CDN edge node '{$node->name}' unreachable: {$e->getMessage()}");
            return false;
        }
    }

    /**
     * Update listener counts from edge nodes (pull from their stats endpoints).
     */
    public function syncListenerCounts(Station $station): void
    {
        $nodes = CdnEdgeNode::where('station_id', $station->id)
            ->active()
            ->get();

        foreach ($nodes as $node) {
            try {
                $statsUrl = rtrim($node->url, '/') . '/status-json.xsl';
                $response = Http::timeout(5)->get($statsUrl);

                if ($response->successful()) {
                    $data = $response->json();
                    $listeners = $data['icestats']['source']['listeners'] ?? 0;
                    $node->update(['current_listeners' => (int) $listeners]);
                }
            } catch (\Exception $e) {
                // Silently continue — listener count sync is non-critical
            }
        }
    }

    /**
     * Build direct Icecast URL as fallback.
     */
    private function buildDirectUrl(Station $station): string
    {
        $host = env('ICECAST_HOST', '127.0.0.1');
        $port = env('ICECAST_PORT', 8000);
        $format = $station->format ?? 'mp3';
        return "http://{$host}:{$port}/radio_{$station->id}.{$format}";
    }
}

<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\ListenerSession;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class GeoAnalyticsController extends Controller
{
    public function distribution(Station $station): JsonResponse
    {
        $countries = ListenerSession::where('station_id', $station->id)
            ->whereNotNull('country')
            ->select('country', DB::raw('COUNT(*) as count'))
            ->groupBy('country')
            ->orderByDesc('count')
            ->limit(50)
            ->get();

        $cities = ListenerSession::where('station_id', $station->id)
            ->whereNotNull('city')
            ->select('city', 'country', DB::raw('COUNT(*) as count'))
            ->groupBy('city', 'country')
            ->orderByDesc('count')
            ->limit(30)
            ->get();

        $coordinates = ListenerSession::where('station_id', $station->id)
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->select('latitude', 'longitude', 'city', 'country', DB::raw('COUNT(*) as count'))
            ->groupBy('latitude', 'longitude', 'city', 'country')
            ->orderByDesc('count')
            ->limit(100)
            ->get();

        return response()->json([
            'countries' => $countries,
            'cities' => $cities,
            'coordinates' => $coordinates,
            'total_sessions' => ListenerSession::where('station_id', $station->id)->count(),
        ]);
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ListenerSession;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class GeoAnalyticsController extends Controller
{
    public function index(): JsonResponse
    {
        $countries = ListenerSession::whereNotNull('country')
            ->select('country', DB::raw('COUNT(*) as count'))
            ->groupBy('country')
            ->orderByDesc('count')
            ->limit(50)
            ->get();

        $cities = ListenerSession::whereNotNull('city')
            ->select('city', 'country', DB::raw('COUNT(*) as count'))
            ->groupBy('city', 'country')
            ->orderByDesc('count')
            ->limit(30)
            ->get();

        $coordinates = ListenerSession::whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->select('latitude', 'longitude', 'city', 'country', DB::raw('COUNT(*) as count'))
            ->groupBy('latitude', 'longitude', 'city', 'country')
            ->orderByDesc('count')
            ->limit(500)
            ->get();

        return response()->json([
            'countries' => $countries,
            'cities' => $cities,
            'coordinates' => $coordinates,
            'total_sessions' => ListenerSession::count(),
        ]);
    }
}

<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\Station;
use App\Services\LiquidsoapConfigGenerator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LiquidsoapConfigController extends Controller
{
    public function show(Station $station): JsonResponse
    {
        $generator = app(LiquidsoapConfigGenerator::class);
        $config = $generator->generate($station);

        return response()->json([
            'config' => $config,
            'station' => $station->only('id', 'name'),
        ]);
    }

    public function export(Station $station)
    {
        $generator = app(LiquidsoapConfigGenerator::class);
        $config = $generator->generate($station);

        return response($config)
            ->header('Content-Type', 'text/plain')
            ->header('Content-Disposition', 'attachment; filename="' . $station->name . '_liquidsoap.liq"');
    }
}

<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\Station;
use Illuminate\Http\Request;

class IntegrationController extends Controller
{
    public function update(Request $request, Station $station)
    {
        $validated = $request->validate([
            'tunein_enabled' => 'boolean',
            'tunein_station_id' => 'nullable|string|max:255',
            'tunein_partner_id' => 'nullable|string|max:255',
            'tunein_partner_key' => 'nullable|string|max:255',
        ]);

        $tuneinApi = $station->externalApis()->firstOrNew(['type' => 'tunein']);
        $tuneinApi->is_enabled = $validated['tunein_enabled'] ?? false;
        $tuneinApi->credentials = [
            'station_id' => $validated['tunein_station_id'],
            'partner_id' => $validated['tunein_partner_id'],
            'partner_key' => $validated['tunein_partner_key'],
        ];
        $tuneinApi->save();

        return back()->with('success', 'External API integrations updated successfully.');
    }
}

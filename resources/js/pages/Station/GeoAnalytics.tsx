import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import { GlassCard } from '@/components/ui/glass-card';
import { Globe, MapPin, BarChart3 } from 'lucide-react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix typical Leaflet icon issue in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import AppLayout from '@/layouts/app-layout';
const DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

interface Country { country: string; count: number; }
interface City { city: string; country: string; count: number; }
interface Coordinate { latitude: number; longitude: number; city: string; country: string; count: number; }

export default function GeoAnalytics({ station }: { station: any }) {
    const [countries, setCountries] = useState<Country[]>([]);
    const [cities, setCities] = useState<City[]>([]);
    const [coordinates, setCoordinates] = useState<Coordinate[]>([]);
    const [totalSessions, setTotalSessions] = useState(0);

    useEffect(() => {
        axios.get(`/api/stations/${station.id}/geo-analytics`).then(res => {
            setCountries(res.data.countries || []);
            setCities(res.data.cities || []);
            setCoordinates(res.data.coordinates || []);
            setTotalSessions(res.data.total_sessions || 0);
        });
    }, []);

    const maxCount = countries[0]?.count || 1;

    return (
        <AppLayout breadcrumbs={[{ title: 'Stations', href: '/station/manage' }, { title: station.name, href: `/station/${station.id}` }, { title: 'Geo Analytics', href: '#' }]}>
            <Head title={`Geo Analytics — ${station.name}`} />
            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold flex items-center gap-3"><Globe className="h-8 w-8 text-primary" /> Geographic Analytics</h1>
                    <p className="mt-2 text-muted-foreground">Listener distribution for {station.name} · {totalSessions.toLocaleString()} total sessions</p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Global Map */}
                    <GlassCard className="p-1 lg:col-span-2 overflow-hidden relative z-0">
                         <MapContainer center={[20, 0]} zoom={2} style={{ height: '500px', width: '100%', borderRadius: '0.4rem', zIndex: 0 }}>
                            <TileLayer
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            />
                            {coordinates.map((coord, idx) => (
                                <Marker key={idx} position={[coord.latitude, coord.longitude]}>
                                    <Popup>
                                        <div className="text-center">
                                            <strong>{coord.city}, {coord.country}</strong><br/>
                                            {coord.count} Listener{coord.count !== 1 ? 's' : ''}
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    </GlassCard>

                    {/* Cities Sidebar */}
                    <GlassCard className="p-6">
                        <h3 className="font-semibold flex items-center gap-2 mb-4"><MapPin className="h-5 w-5 text-purple-400" /> Top Cities</h3>
                        <div className="space-y-2">
                            {cities.length === 0 ? <p className="text-sm text-muted-foreground">No city data available yet.</p> : cities.slice(0, 15).map((c, i) => (
                                <div key={`${c.city}-${c.country}`} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-muted-foreground w-6 text-right">{i + 1}</span>
                                        <div>
                                            <span className="text-sm font-medium">{c.city}</span>
                                            <span className="text-xs text-muted-foreground ml-1">({c.country})</span>
                                        </div>
                                    </div>
                                    <span className="text-sm text-muted-foreground">{c.count.toLocaleString()}</span>
                                </div>
                            ))}
                        </div>
                    </GlassCard>
                </div>
            </div>
        </AppLayout>
    );
}

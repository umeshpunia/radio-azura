import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { Paintbrush, Upload, Save } from 'lucide-react';
import axios from 'axios';

export default function Branding() {
    const [settings, setSettings] = useState({ custom_css: '', custom_js: '', primary_color: '#6366f1', secondary_color: '#8b5cf6', white_label: false, site_name: 'Radio Azura' });
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        axios.get('/api/admin/branding').then(res => {
            const data = res.data.data || {};
            setSettings(prev => ({
                ...prev,
                custom_css: data.custom_css?.value || '',
                custom_js: data.custom_js?.value || '',
                primary_color: data.primary_color?.value || '#6366f1',
                secondary_color: data.secondary_color?.value || '#8b5cf6',
                white_label: data.white_label?.value === '1',
                site_name: data.site_name?.value || 'Radio Azura',
            }));
        });
    }, []);

    const handleSave = async () => {
        setSaving(true);
        await axios.put('/api/admin/branding', settings);
        setMessage('Branding settings saved!');
        setSaving(false);
        setTimeout(() => setMessage(''), 3000);
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;
        const fd = new FormData();
        fd.append('logo', e.target.files[0]);
        await axios.post('/api/admin/branding/logo', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setMessage('Logo uploaded!');
        setTimeout(() => setMessage(''), 3000);
    };

    const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;
        const fd = new FormData();
        fd.append('favicon', e.target.files[0]);
        await axios.post('/api/admin/branding/favicon', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setMessage('Favicon uploaded!');
        setTimeout(() => setMessage(''), 3000);
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin', href: '/admin' }, { title: 'Branding', href: '#' }]}>
            <Head title="Branding" />
            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-3"><Paintbrush className="h-8 w-8 text-primary" /> Custom Branding</h1>
                        <p className="mt-2 text-muted-foreground">Customize the look and feel of your platform.</p>
                    </div>
                    <Button onClick={handleSave} disabled={saving}><Save className="mr-2 h-4 w-4" /> {saving ? 'Saving...' : 'Save All'}</Button>
                </div>

                {message && <div className="mb-6 px-4 py-3 rounded-lg bg-green-500/10 text-green-400 text-sm border border-green-500/20">{message}</div>}

                <div className="space-y-6">
                    {/* Site Name & White Label */}
                    <GlassCard className="p-6">
                        <h3 className="font-semibold mb-4">General</h3>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2"><Label>Site Name</Label><Input value={settings.site_name} onChange={e => setSettings({...settings, site_name: e.target.value})} /></div>
                            <div className="flex items-center gap-3 pt-6">
                                <input type="checkbox" id="wl" checked={settings.white_label} onChange={e => setSettings({...settings, white_label: e.target.checked})} className="h-4 w-4 rounded border-border" />
                                <Label htmlFor="wl">White-label mode (remove Radio Azura branding)</Label>
                            </div>
                        </div>
                    </GlassCard>

                    {/* Colors */}
                    <GlassCard className="p-6">
                        <h3 className="font-semibold mb-4">Theme Colors</h3>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2"><Label>Primary Color</Label><div className="flex gap-2"><input type="color" value={settings.primary_color} onChange={e => setSettings({...settings, primary_color: e.target.value})} className="h-10 w-14 rounded border border-border cursor-pointer" /><Input value={settings.primary_color} onChange={e => setSettings({...settings, primary_color: e.target.value})} /></div></div>
                            <div className="grid gap-2"><Label>Secondary Color</Label><div className="flex gap-2"><input type="color" value={settings.secondary_color} onChange={e => setSettings({...settings, secondary_color: e.target.value})} className="h-10 w-14 rounded border border-border cursor-pointer" /><Input value={settings.secondary_color} onChange={e => setSettings({...settings, secondary_color: e.target.value})} /></div></div>
                        </div>
                    </GlassCard>

                    {/* Logo & Favicon */}
                    <GlassCard className="p-6">
                        <h3 className="font-semibold mb-4">Logo & Favicon</h3>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2"><Label>Logo</Label><Input type="file" accept="image/*" onChange={handleLogoUpload} /></div>
                            <div className="grid gap-2"><Label>Favicon</Label><Input type="file" accept=".ico,.png,.svg" onChange={handleFaviconUpload} /></div>
                        </div>
                    </GlassCard>

                    {/* Custom CSS */}
                    <GlassCard className="p-6">
                        <h3 className="font-semibold mb-4">Custom CSS</h3>
                        <textarea value={settings.custom_css} onChange={e => setSettings({...settings, custom_css: e.target.value})} rows={8} className="w-full rounded-lg border border-border bg-background p-3 font-mono text-sm" placeholder="/* Your custom CSS here */" />
                    </GlassCard>

                    {/* Custom JS */}
                    <GlassCard className="p-6">
                        <h3 className="font-semibold mb-4">Custom JavaScript</h3>
                        <textarea value={settings.custom_js} onChange={e => setSettings({...settings, custom_js: e.target.value})} rows={8} className="w-full rounded-lg border border-border bg-background p-3 font-mono text-sm" placeholder="// Your custom JavaScript here" />
                    </GlassCard>
                </div>
            </div>
        </AppLayout>
    );
}

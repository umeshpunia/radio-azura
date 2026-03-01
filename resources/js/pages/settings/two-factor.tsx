import { confirmAction } from '@/lib/alerts';
import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { ShieldCheck, ShieldOff, QrCode, Copy, Check, AlertTriangle, KeyRound, Trash2, Plus } from 'lucide-react';
import axios from 'axios';

interface Passkey { id: string; name: string; last_used_at: string | null; created_at: string; }

export default function TwoFactor() {
    const [enabled, setEnabled] = useState(false);
    const [step, setStep] = useState<'idle' | 'setup' | 'recovery'>('idle');
    const [qrUrl, setQrUrl] = useState('');
    const [secret, setSecret] = useState('');
    const [code, setCode] = useState('');
    const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);
    const [passkeys, setPasskeys] = useState<Passkey[]>([]);
    const [passkeyName, setPasskeyName] = useState('');

    useEffect(() => {
        axios.get('/api/two-factor/status').then(res => setEnabled(res.data.enabled));
        fetchPasskeys();
    }, []);

    const fetchPasskeys = () => {
        axios.get('/api/webauthn/credentials').then(res => setPasskeys(res.data.credentials || [])).catch(() => {});
    };

    const handleSetup = async () => {
        const res = await axios.post('/api/two-factor/setup');
        setQrUrl(res.data.qr_url);
        setSecret(res.data.secret);
        setStep('setup');
    };

    const handleEnable = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const res = await axios.post('/api/two-factor/enable', { code });
            setRecoveryCodes(res.data.recovery_codes);
            setEnabled(true);
            setStep('recovery');
            setCode('');
        } catch {
            setError('Invalid code. Please try again.');
        }
    };

    const handleDisable = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await axios.post('/api/two-factor/disable', { password });
            setEnabled(false);
            setStep('idle');
            setPassword('');
            setMessage('Two-factor authentication has been disabled.');
            setTimeout(() => setMessage(''), 3000);
        } catch {
            setError('Incorrect password.');
        }
    };

    const copyRecovery = () => {
        navigator.clipboard.writeText(recoveryCodes.join('\n'));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const registerPasskey = async () => {
        try {
            const optRes = await axios.get('/api/webauthn/register-options');
            const options = optRes.data;

            // Convert challenge and user.id to ArrayBuffer
            const publicKey = {
                ...options,
                challenge: Uint8Array.from(atob(options.challenge), c => c.charCodeAt(0)),
                user: {
                    ...options.user,
                    id: Uint8Array.from(atob(options.user.id), c => c.charCodeAt(0)),
                },
                excludeCredentials: (options.excludeCredentials || []).map((c: any) => ({
                    ...c,
                    id: Uint8Array.from(atob(c.id), ch => ch.charCodeAt(0)),
                })),
            };

            const credential = await navigator.credentials.create({ publicKey }) as PublicKeyCredential;
            if (!credential) return;

            const response = credential.response as AuthenticatorAttestationResponse;
            await axios.post('/api/webauthn/register', {
                credential_id: btoa(String.fromCharCode(...new Uint8Array(credential.rawId))),
                public_key: btoa(String.fromCharCode(...new Uint8Array(response.getPublicKey()!))),
                name: passkeyName || 'My Passkey',
            });

            setPasskeyName('');
            setMessage('Passkey registered successfully!');
            setTimeout(() => setMessage(''), 3000);
            fetchPasskeys();
        } catch (e: any) {
            setError(e.message || 'Failed to register passkey.');
        }
    };

    const deletePasskey = async (id: string) => {
        if (!(await confirmAction("Confirm Action", 'Remove this passkey?'))) return;
        await axios.delete(`/api/webauthn/credentials/${id}`);
        fetchPasskeys();
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Settings', href: '/settings' }, { title: 'Security', href: '#' }]}>
            <Head title="Security Settings" />
            <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <ShieldCheck className="h-8 w-8 text-primary" /> Security Settings
                    </h1>
                    <p className="mt-2 text-muted-foreground">Manage two-factor authentication and passkeys.</p>
                </div>

                {message && <div className="mb-6 px-4 py-3 rounded-lg bg-green-500/10 text-green-400 text-sm border border-green-500/20">{message}</div>}
                {error && <div className="mb-6 px-4 py-3 rounded-lg bg-red-500/10 text-red-400 text-sm border border-red-500/20">{error}</div>}

                {/* TOTP Section */}
                <h2 className="text-lg font-semibold mb-3">Two-Factor Authentication (TOTP)</h2>

                {step === 'idle' && (
                    <GlassCard className="p-6 mb-8">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${enabled ? 'bg-green-500/10' : 'bg-muted/30'}`}>
                                    {enabled ? <ShieldCheck className="h-6 w-6 text-green-400" /> : <ShieldOff className="h-6 w-6 text-muted-foreground" />}
                                </div>
                                <div>
                                    <h3 className="font-semibold">{enabled ? '2FA is Enabled' : '2FA is Disabled'}</h3>
                                    <p className="text-sm text-muted-foreground">{enabled ? 'Your account is protected.' : 'Enable 2FA for extra security.'}</p>
                                </div>
                            </div>
                            {enabled ? (
                                <form onSubmit={handleDisable} className="flex gap-2">
                                    <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Current password" required className="w-48" />
                                    <Button variant="destructive" type="submit">Disable</Button>
                                </form>
                            ) : (
                                <Button onClick={handleSetup}>Enable 2FA</Button>
                            )}
                        </div>
                    </GlassCard>
                )}

                {step === 'setup' && (
                    <GlassCard className="p-6 mb-8">
                        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2"><QrCode className="h-5 w-5 text-primary" /> Scan QR Code</h3>
                        <p className="text-sm text-muted-foreground mb-4">Scan with <strong>Google Authenticator</strong>, <strong>Authy</strong>, or any TOTP app.</p>
                        <div className="flex flex-col items-center gap-4 mb-6">
                            <div className="bg-white p-4 rounded-xl"><img src={qrUrl} alt="2FA QR Code" className="w-48 h-48" /></div>
                            <div className="text-center">
                                <p className="text-xs text-muted-foreground mb-1">Or enter manually:</p>
                                <code className="text-sm font-mono bg-muted/30 px-3 py-1.5 rounded-lg select-all">{secret}</code>
                            </div>
                        </div>
                        <form onSubmit={handleEnable} className="grid gap-4">
                            <div className="grid gap-2"><Label>Verification Code</Label><Input value={code} onChange={e => setCode(e.target.value)} placeholder="Enter 6-digit code" maxLength={6} required className="text-center text-lg tracking-widest font-mono" /></div>
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" onClick={() => setStep('idle')} className="flex-1">Cancel</Button>
                                <Button type="submit" className="flex-1">Verify & Enable</Button>
                            </div>
                        </form>
                    </GlassCard>
                )}

                {step === 'recovery' && (
                    <GlassCard className="p-6 mb-8">
                        <div className="flex items-start gap-3 mb-4">
                            <AlertTriangle className="h-5 w-5 text-amber-400 mt-0.5 shrink-0" />
                            <div>
                                <h3 className="font-semibold text-lg">Save Your Recovery Codes</h3>
                                <p className="text-sm text-muted-foreground mt-1">Store these in a safe place. Each code can only be used once.</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mb-4 bg-muted/20 rounded-xl p-4">
                            {recoveryCodes.map((c, i) => (<code key={i} className="text-sm font-mono py-1 text-center">{c}</code>))}
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={copyRecovery} className="flex-1">
                                {copied ? <><Check className="mr-2 h-4 w-4" /> Copied!</> : <><Copy className="mr-2 h-4 w-4" /> Copy All</>}
                            </Button>
                            <Button onClick={() => setStep('idle')} className="flex-1">Done</Button>
                        </div>
                    </GlassCard>
                )}

                {/* Passkeys Section */}
                <h2 className="text-lg font-semibold mb-3 mt-6 flex items-center gap-2"><KeyRound className="h-5 w-5 text-primary" /> Passkeys / Security Keys</h2>
                <GlassCard className="p-6">
                    <p className="text-sm text-muted-foreground mb-4">Use biometrics, hardware keys, or device PINs to sign in without a password.</p>

                    <div className="flex gap-2 mb-4">
                        <Input value={passkeyName} onChange={e => setPasskeyName(e.target.value)} placeholder="Passkey name (e.g. MacBook Touch ID)" className="flex-1" />
                        <Button onClick={registerPasskey}><Plus className="mr-2 h-4 w-4" /> Add Passkey</Button>
                    </div>

                    {passkeys.length === 0 ? (
                        <p className="text-sm text-muted-foreground italic">No passkeys registered yet.</p>
                    ) : (
                        <div className="space-y-2">
                            {passkeys.map(pk => (
                                <div key={pk.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/10 border border-border/50">
                                    <div className="flex items-center gap-3">
                                        <KeyRound className="h-4 w-4 text-indigo-400" />
                                        <div>
                                            <p className="text-sm font-medium">{pk.name}</p>
                                            <p className="text-xs text-muted-foreground">Added {new Date(pk.created_at).toLocaleDateString()} {pk.last_used_at ? `· Last used ${new Date(pk.last_used_at).toLocaleDateString()}` : ''}</p>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="sm" onClick={() => deletePasskey(pk.id)}><Trash2 className="h-4 w-4 text-red-400" /></Button>
                                </div>
                            ))}
                        </div>
                    )}
                </GlassCard>
            </div>
        </AppLayout>
    );
}


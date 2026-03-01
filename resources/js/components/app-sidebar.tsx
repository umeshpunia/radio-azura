import { Link, usePage } from '@inertiajs/react';
import {
    LayoutGrid, Radio, Activity, Music, ListMusic, Calendar, Settings,
    ExternalLink, Users, LayoutDashboard, MailOpen, Webhook, FileText, Mic,
    Key, Headphones, Disc, Paintbrush, HardDrive, Wifi, Sliders, Globe,
    Megaphone, Code, Shield, BarChart3, Database, ClipboardList, ListOrdered,
    FileCode, MessageSquare, Server, UserCog, FolderCog, MonitorCog, Blocks,
    RadioReceiver
} from 'lucide-react';
import { NavFooter } from '@/components/nav-footer';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarGroupContent,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { auth, station } = usePage<{
        auth: { user: { roles?: string[]; permissions?: string[] } | null };
        station?: { id: string; name: string; logo_path?: string | null };
    }>().props;

    const userRoles = auth.user?.roles ?? [];
    const isSuperAdmin = userRoles.includes('Super Admin');
    const isAdmin = userRoles.includes('Admin');
    const isTeamMember = !isSuperAdmin && !isAdmin;
    const currentUrl = usePage().url;

    const isActive = (href: string) => currentUrl.startsWith(href);

    // ------------------------------------------------------------------
    // STATION MANAGEMENT ITEMS (when viewing a specific station)
    // ------------------------------------------------------------------
    const stationContentItems = station ? [
        { title: 'Station Overview', href: `/station/${station.id}`, icon: Settings },
        { title: 'Media Manager', href: `/station/${station.id}/media`, icon: Music },
        { title: 'Playlists', href: `/station/${station.id}/playlists`, icon: ListMusic },
        { title: 'Schedules', href: `/station/${station.id}/schedules`, icon: Calendar },
        { title: 'Programs', href: `/station/${station.id}/programs`, icon: Mic },
    ] : [];

    const stationBroadcastItems = station ? [
        { title: 'DJ Accounts', href: `/station/${station.id}/djs`, icon: Headphones },
        { title: 'DJ Schedule', href: `/station/${station.id}/dj-schedule`, icon: Calendar },
        { title: 'Web DJ', href: `/station/${station.id}/web-dj`, icon: Radio },
        { title: 'Recordings', href: `/station/${station.id}/recordings`, icon: Disc },
        { title: 'Podcasts', href: `/station/${station.id}/podcasts`, icon: Mic },
    ] : [];

    const stationEngageItems = station ? [
        { title: 'Song Requests', href: `/station/${station.id}/requests`, icon: MessageSquare },
        { title: 'Play Queue', href: `/station/${station.id}/queue`, icon: ListOrdered },
        { title: 'On-Demand', href: `/station/${station.id}/on-demand`, icon: Music },
        { title: 'Ad Breaks', href: `/station/${station.id}/ad-breaks`, icon: Megaphone },
        { title: 'Webhooks', href: `/station/${station.id}/webhooks`, icon: Webhook },
        { title: 'Integrations', href: `/station/${station.id}/integrations`, icon: RadioReceiver },
    ] : [];

    const stationAnalyticsItems = station ? [
        { title: 'Listener Reports', href: `/station/${station.id}/reports`, icon: BarChart3 },
        { title: 'Geo Analytics', href: `/station/${station.id}/geo-analytics`, icon: Globe },
    ] : [];

    const stationAdvancedItems = station ? [
        { title: 'Stereo Tool', href: `/station/${station.id}/stereo-tool`, icon: Sliders },
        { title: 'Liquidsoap Config', href: `/station/${station.id}/liquidsoap-config`, icon: FileCode },
        { title: 'Public Schedule', href: `/station/${station.id}/public-schedule`, icon: Calendar },
        { title: 'Public Page', href: `/listen/${station.id}`, icon: ExternalLink },
    ] : [];

    // ------------------------------------------------------------------
    // Sidebar link renderer
    // ------------------------------------------------------------------
    const renderNavGroup = (label: string, items: NavItem[], className = '') => (
        <SidebarGroup className={className}>
            <SidebarGroupLabel className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground/70 px-3">
                {label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu>
                    {items.map((item) => (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={typeof item.href === 'string' ? isActive(item.href) : false}
                            >
                                <Link href={item.href} prefetch={item.title !== 'Public Page'}>
                                    {item.icon && <item.icon className="h-4 w-4" />}
                                    <span>{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );

    return (
        <Sidebar collapsible="icon" variant="inset">
            {/* ─── HEADER ─── */}
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>

                {/* ═══════════════════════════════════════════════
                    COMMON: Dashboard (all roles)
                   ═══════════════════════════════════════════════ */}
                {renderNavGroup('Main', [
                    { title: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
                    ...(!isTeamMember ? [{ title: 'My Stations', href: '/station/manage', icon: Radio }] : []),
                    ...(isTeamMember ? [{ title: 'Stations', href: '/station/manage', icon: Radio }] : []),
                ])}

                {/* ═══════════════════════════════════════════════
                    STATION CONTEXT: When managing a specific station
                   ═══════════════════════════════════════════════ */}
                {station && (
                    <>
                        <hr className="mx-3 border-sidebar-border/50" />
                        <SidebarGroup>
                            <SidebarGroupLabel className="flex items-center gap-2 text-primary font-semibold uppercase tracking-widest text-[10px] mx-2 px-3 py-2 rounded-lg bg-primary/[0.06] dark:bg-primary/[0.1] border border-primary/[0.08] dark:border-primary/[0.12]">
                                {station.logo_path ? (
                                    <div className="h-4 w-4 rounded-md overflow-hidden bg-neutral-100 shrink-0 border border-black/5 dark:border-white/10">
                                        <img src={`/storage/${station.logo_path}`} alt="" className="h-full w-full object-cover" />
                                    </div>
                                ) : (
                                    <span className="relative flex h-2 w-2 shrink-0">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                                    </span>
                                )}
                                <span className="truncate">{station.name}</span>
                            </SidebarGroupLabel>
                        </SidebarGroup>

                        {renderNavGroup('Content', stationContentItems)}
                        {renderNavGroup('Broadcasting', stationBroadcastItems)}
                        {renderNavGroup('Engagement', stationEngageItems)}
                        {renderNavGroup('Analytics', stationAnalyticsItems)}
                        {renderNavGroup('Advanced', stationAdvancedItems)}
                    </>
                )}

                {/* ═══════════════════════════════════════════════
                    ADMIN ONLY: Team & Management
                   ═══════════════════════════════════════════════ */}
                {isAdmin && !station && (
                    <>
                        <hr className="mx-3 border-sidebar-border/50" />
                        {renderNavGroup('Management', [
                            { title: 'Media Library', href: '/admin/media', icon: Music },
                            { title: 'Playlists', href: '/admin/playlists', icon: ListMusic },
                            { title: 'Team Members', href: '/admin/users', icon: Users },
                        ])}
                    </>
                )}

                {/* ═══════════════════════════════════════════════
                    SUPER ADMIN ONLY: Organization
                   ═══════════════════════════════════════════════ */}
                {isSuperAdmin && !station && (
                    <>
                        <hr className="mx-3 border-sidebar-border/50" />

                        {renderNavGroup('Users & Accounts', [
                            { title: 'Customers', href: '/admin/users', icon: Users },
                            { title: 'API Keys', href: '/admin/api-keys', icon: Key },
                        ])}

                        {renderNavGroup('Infrastructure', [
                            { title: 'Mount Points', href: '/admin/mount-points', icon: Server },
                            { title: 'Remote Relays', href: '/admin/relays', icon: Wifi },
                            { title: 'Storage Locations', href: '/admin/storage-locations', icon: HardDrive },
                            { title: 'Backups', href: '/admin/backups', icon: Database },
                        ])}

                        {renderNavGroup('Analytics & Monitoring', [
                            { title: 'Listener Analytics', href: '/admin/analytics', icon: BarChart3 },
                            { title: 'Geo Analytics', href: '/admin/geo-analytics', icon: Globe },
                            { title: 'System Status', href: '/admin/status', icon: Activity },
                        ])}

                        {renderNavGroup('Configuration', [
                            { title: 'Branding', href: '/admin/branding', icon: Paintbrush },
                            { title: 'Webhook Presets', href: '/admin/webhook-presets', icon: Webhook },
                            { title: 'Widget Builder', href: '/admin/widget-builder', icon: Code },
                            { title: 'Rate Limiting', href: '/admin/rate-limiting', icon: Shield },
                        ])}

                        {renderNavGroup('Logs & Audit', [
                            { title: 'Email Logs', href: '/admin/email-logs', icon: MailOpen },
                            { title: 'Audit Logs', href: '/admin/audit-logs', icon: ClipboardList },
                            { title: 'Log Viewer', href: '/admin/logs', icon: FileText },
                        ])}
                    </>
                )}
            </SidebarContent>

            {/* ─── FOOTER ─── */}
            <SidebarFooter className="pb-4">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

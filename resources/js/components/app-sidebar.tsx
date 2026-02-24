import { Link, usePage } from '@inertiajs/react';
import { BookOpen, Folder, LayoutGrid, Radio, Server, Activity, Music, ListMusic, Calendar, Settings, ExternalLink, Users, LayoutDashboard, MailOpen, Webhook, FileText, Mic, Key } from 'lucide-react';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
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

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Manage Stations',
        // Note: Replace with actual route helper once full Ziggy typings are added
        href: '/station/manage', 
        icon: Radio,
    }
];

const adminNavItems: NavItem[] = [
    {
        title: 'My Stations',
        href: '/station',
        icon: LayoutDashboard,
    },
    {
        title: 'Media Library',
        href: '/admin/media',
        icon: Music,
    },
    {
        title: 'Playlists',
        href: '/admin/playlists',
        icon: ListMusic,
    },
    {
        title: 'Team Management',
        href: '/admin/users',
        icon: Users,
    },
];

const superAdminNavItems: NavItem[] = [
    {
        title: 'Customers',
        href: '/admin/users',
        icon: Users,
    },
    {
        title: 'Email Logs',
        href: '/admin/email-logs',
        icon: MailOpen,
    },
    {
        title: 'Log Viewer',
        href: '/admin/logs',
        icon: FileText,
    },
    {
        title: 'System Status',
        href: '/admin/status',
        icon: Activity,
    },
    {
        title: 'Mount Points',
        href: '/admin/mount-points',
        icon: Server,
    },
    {
        title: 'API Keys',
        href: '/admin/api-keys',
        icon: Key,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: Folder,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { auth, station } = usePage<{ auth: { user: { roles?: string[] } | null }, station?: { id: string, name: string } }>().props;
    const isSuperAdmin = auth.user?.roles?.includes('Super Admin') ?? false;
    const isAdmin = auth.user?.roles?.includes('Admin') ?? false;

    // Dynamically build mainNavItems to include Team Members for Admins
    const dynamicMainNavItems = [...mainNavItems];
    if (isAdmin) {
        dynamicMainNavItems.push({
            title: 'Team Members',
            href: '/station/team',
            icon: Users,
        });
    }

    // Build conditional station navigation
    const stationNavItems = station ? [
        { title: 'Overview & Settings', href: `/station/${station.id}`, icon: Settings },
        { title: 'Media Manager', href: `/station/${station.id}/media`, icon: Music },
        { title: 'Playlists', href: `/station/${station.id}/playlists`, icon: ListMusic },
        { title: 'Schedules', href: `/station/${station.id}/schedules`, icon: Calendar },
        { title: 'Programs', href: `/station/${station.id}/programs`, icon: Mic },
        { title: 'Webhooks', href: `/station/${station.id}/webhooks`, icon: Webhook },
        { title: 'Reports', href: `/station/${station.id}/reports`, icon: FileText },
        { title: 'Public Page', href: `/listen/${station.id}`, icon: ExternalLink }
    ] : [];

    const currentUrl = usePage().url;

    return (
        <Sidebar collapsible="icon" variant="inset">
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
                <NavMain items={dynamicMainNavItems} />

                {station && (
                    <SidebarGroup>
                        <SidebarGroupLabel className="flex items-center gap-2 text-primary font-semibold uppercase tracking-widest text-[10px] mx-2 px-3 py-2 mt-3 rounded-lg bg-primary/[0.06] dark:bg-primary/[0.1] border border-primary/[0.08] dark:border-primary/[0.12]">
                            <span className="status-dot-active" />
                            <span className="truncate">Managing: {station.name}</span>
                        </SidebarGroupLabel>
                        <SidebarGroupContent className="mt-2">
                            <SidebarMenu>
                                {stationNavItems.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton asChild isActive={typeof item.href === 'string' ? currentUrl.startsWith(item.href) : false}>
                                            <Link href={item.href} prefetch={item.title !== 'Public Page'}>
                                                <item.icon className="h-4 w-4" />
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                )}
                
                {isAdmin && (
                    <SidebarGroup>
                        <SidebarGroupLabel>Admin Management</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {adminNavItems.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton asChild isActive={typeof item.href === 'string' ? currentUrl.startsWith(item.href) : false}>
                                            <Link href={item.href} prefetch>
                                                {item.icon && <item.icon className="h-4 w-4" />}
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                )}

                {isSuperAdmin && (
                    <SidebarGroup>
                        <SidebarGroupLabel>Super Admin</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {superAdminNavItems.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton asChild isActive={typeof item.href === 'string' ? currentUrl.startsWith(item.href) : false}>
                                            <Link href={item.href} prefetch>
                                                {item.icon && <item.icon className="h-4 w-4" />}
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                )}
            </SidebarContent>

            <SidebarFooter className="pb-4">
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

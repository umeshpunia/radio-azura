import { confirmAction } from '@/lib/alerts';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Users, Search, MoreHorizontal, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Replace missing Ziggy type references
declare function route(name: string, params?: any): string;

export default function UserIndex({ users, canCreateAdmin }: { users: any, canCreateAdmin: boolean }) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<any>(null);
    const { auth } = usePage<{ auth: { user: { roles?: string[] } | null } }>().props;

    const pageTitle = canCreateAdmin ? 'All Users' : 'Team Members';
    
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard().url },
        { title: pageTitle, href: '#' },
    ];

    const [neverExpires, setNeverExpires] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        role: canCreateAdmin ? 'Admin' : 'DJ',
        radio_name: '',
        max_storage_gb: '10',
        max_stations: '1',
        max_team_members: '5',
        storage_driver: 'local',
        expires_at: '',
    });

    const { data: editData, setData: setEditData, put: putEdit, processing: editProcessing, errors: editErrors, reset: resetEdit } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: '',
        radio_name: '',
        max_storage_gb: '10',
        storage_driver: 'local',
        expires_at: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(canCreateAdmin ? '/admin/users' : '/station/team', {
            onSuccess: () => {
                reset();
                setIsDialogOpen(false);
            },
        });
    };

    const openEditDialog = (user: any) => {
        setEditingUser(user);
        setEditData({
            name: user.name,
            email: user.email,
            password: '',
            password_confirmation: '',
            role: user.roles?.[0]?.name || (canCreateAdmin ? 'Admin' : 'DJ'),
            radio_name: user.stations?.[0]?.name || '',
            max_storage_gb: user.admin_quota?.max_storage_gb?.toString() || '10',
            storage_driver: user.admin_quota?.storage_driver || 'local',
            expires_at: user.admin_quota?.expires_at?.split('T')[0] || '',
        });
        setIsEditDialogOpen(true);
    };

    const submitEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;
        
        const url = canCreateAdmin ? `/admin/users/${editingUser.id}` : `/station/team/${editingUser.id}`;
        putEdit(url, {
            onSuccess: () => {
                resetEdit();
                setIsEditDialogOpen(false);
                setEditingUser(null);
            },
        });
    };

    const handleDelete = async (user: any) => {
        if (await confirmAction("Confirm Action", `Are you sure you want to delete ${user.name}? This action cannot be undone.`)) {
            const url = canCreateAdmin ? `/admin/users/${user.id}` : `/station/team/${user.id}`;
            router.delete(url);
        }
    };

    const handleResetPassword = async (user: any) => {
        if (await confirmAction("Confirm Action", `Send password reset link to ${user.email}?`)) {
            router.post(`/admin/users/${user.id}/reset-password`);
        }
    };

    const handleBlock = async (user: any) => {
        if (await confirmAction("Confirm Action", `Are you sure you want to BLOCK ${user.name}? This will also block their entire team and disable their stations. This action includes an email notification about the 30-day deletion policy.`)) {
            router.post(`/admin/users/${user.id}/block`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={pageTitle} />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-semibold leading-none tracking-tight">{pageTitle}</h2>
                        <p className="text-sm text-neutral-500 mt-1">
                            {canCreateAdmin 
                                ? "Manage all accounts across the entire platform."
                                : "Manage access for staff and DJs on your station network."}
                        </p>
                    </div>

                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="cursor-pointer">
                                <Plus className="mr-2 h-4 w-4" /> Add User
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="w-[95vw] max-w-lg max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Create New User</DialogTitle>
                                <DialogDescription>
                                    Add a new user. A secure password will be generated automatically and sent to their email.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={submit} className="space-y-4 pt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Full Name</Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="John Doe" required
                                    />
                                    {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="john@example.com" required
                                    />
                                    {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                                </div>
                                
                                <div className="space-y-2">
                                    <Label htmlFor="role">Account Role</Label>
                                    <Select value={data.role} onValueChange={(value) => setData('role', value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a role" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {canCreateAdmin ? (
                                                <>
                                                    <SelectItem value="Admin">Admin (Radio Owner)</SelectItem>
                                                    <SelectItem value="Super Admin">System Super Admin</SelectItem>
                                                </>
                                            ) : (
                                                <>
                                                    <SelectItem value="DJ">DJ / Broadcaster</SelectItem>
                                                    <SelectItem value="Team Member">Staff / Mod</SelectItem>
                                                </>
                                            )}
                                        </SelectContent>
                                    </Select>
                                    {errors.role && <p className="text-sm text-destructive">{errors.role}</p>}
                                </div>

                                {canCreateAdmin && data.role === 'Admin' && (
                                    <div className="space-y-4 border-t pt-4 border-neutral-100 dark:border-neutral-800">
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Admin/Radio Settings</p>
                                        
                                        <div className="space-y-2">
                                            <Label htmlFor="radio_name">Primary Radio Station Name</Label>
                                            <Input
                                                id="radio_name"
                                                value={data.radio_name}
                                                onChange={(e) => setData('radio_name', e.target.value)}
                                                placeholder="e.g. Radio Azura FM"
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="max_stations">Total Stations</Label>
                                                <Input
                                                    id="max_stations"
                                                    type="number"
                                                    min="1"
                                                    value={data.max_stations}
                                                    onChange={(e) => setData('max_stations', e.target.value)}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="max_team_members">Total Team Members</Label>
                                                <Input
                                                    id="max_team_members"
                                                    type="number"
                                                    min="0"
                                                    value={data.max_team_members}
                                                    onChange={(e) => setData('max_team_members', e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="max_storage_gb">Storage Limit (GB)</Label>
                                                <Input
                                                    id="max_storage_gb"
                                                    type="number"
                                                    value={data.max_storage_gb}
                                                    onChange={(e) => setData('max_storage_gb', e.target.value)}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="storage_driver">Storage Driver</Label>
                                                <Select value={data.storage_driver} onValueChange={(value) => setData('storage_driver', value)}>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select driver" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="local">Local Filesystem</SelectItem>
                                                        <SelectItem value="s3">AWS S3 / S3-Compatible</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="expires_at">Account Expiry</Label>
                                            <div className="flex items-center gap-3">
                                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                                    <input
                                                        type="checkbox"
                                                        checked={neverExpires}
                                                        onChange={(e) => {
                                                            setNeverExpires(e.target.checked);
                                                            if (e.target.checked) setData('expires_at', '');
                                                        }}
                                                        className="rounded border-neutral-300"
                                                    />
                                                    <span className="text-sm text-neutral-600 dark:text-neutral-400">Never expires</span>
                                                </label>
                                            </div>
                                            {!neverExpires && (
                                                <Input
                                                    id="expires_at"
                                                    type="date"
                                                    value={data.expires_at}
                                                    onChange={(e) => setData('expires_at', e.target.value)}
                                                />
                                            )}
                                        </div>
                                    </div>
                                )}



                                <div className="pt-4">
                                    <Button type="submit" disabled={processing} className="w-full cursor-pointer">
                                        <Plus className="mr-2 h-4 w-4" /> Create User
                                    </Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>

                    {/* Edit User Dialog */}
                    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                        <DialogContent className="w-[95vw] max-w-lg max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Edit User</DialogTitle>
                                <DialogDescription>
                                    Update profile details or change the user's role. Leave password blank if you do not wish to change it.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={submitEdit} className="space-y-4 pt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="edit-name">Full Name</Label>
                                    <Input
                                        id="edit-name"
                                        value={editData.name}
                                        onChange={(e) => setEditData('name', e.target.value)}
                                        required
                                    />
                                    {editErrors.name && <p className="text-sm text-destructive">{editErrors.name}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="edit-email">Email Address</Label>
                                    <Input
                                        id="edit-email"
                                        type="email"
                                        value={editData.email}
                                        onChange={(e) => setEditData('email', e.target.value)}
                                        required
                                    />
                                    {editErrors.email && <p className="text-sm text-destructive">{editErrors.email}</p>}
                                </div>
                                
                                <div className="space-y-2">
                                    <Label htmlFor="edit-role">Account Role</Label>
                                    <Select value={editData.role} onValueChange={(value) => setEditData('role', value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a role" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {canCreateAdmin ? (
                                                <>
                                                    <SelectItem value="Admin">Admin (Radio Owner)</SelectItem>
                                                    <SelectItem value="Super Admin">System Super Admin</SelectItem>
                                                </>
                                            ) : (
                                                <>
                                                    <SelectItem value="DJ">DJ / Broadcaster</SelectItem>
                                                    <SelectItem value="Team Member">Staff / Mod</SelectItem>
                                                </>
                                            )}
                                        </SelectContent>
                                    </Select>
                                    {editErrors.role && <p className="text-sm text-destructive">{editErrors.role}</p>}
                                </div>

                                {canCreateAdmin && editData.role === 'Admin' && (
                                    <div className="space-y-4 border-t pt-4 border-neutral-100 dark:border-neutral-800">
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Admin/Radio Settings</p>
                                        
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-radio_name">Primary Radio Station Name</Label>
                                            <Input
                                                id="edit-radio_name"
                                                value={editData.radio_name}
                                                onChange={(e) => setEditData('radio_name', e.target.value)}
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="edit-max_storage_gb">Storage Limit (GB)</Label>
                                                <Input
                                                    id="edit-max_storage_gb"
                                                    type="number"
                                                    value={editData.max_storage_gb}
                                                    onChange={(e) => setEditData('max_storage_gb', e.target.value)}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="edit-expires_at">Account Expiry</Label>
                                                <Input
                                                    id="edit-expires_at"
                                                    type="date"
                                                    value={editData.expires_at}
                                                    onChange={(e) => setEditData('expires_at', e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="edit-storage_driver">Storage Driver</Label>
                                            <Select value={editData.storage_driver} onValueChange={(value) => setEditData('storage_driver', value)}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select driver" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="local">Local Filesystem</SelectItem>
                                                    <SelectItem value="s3">AWS S3 / S3-Compatible</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="edit-password">New Password</Label>
                                        <Input
                                            id="edit-password"
                                            type="password"
                                            value={editData.password}
                                            onChange={(e) => setEditData('password', e.target.value)}
                                            placeholder="Optional"
                                        />
                                        {editErrors.password && <p className="text-sm text-destructive">{editErrors.password}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="edit-password_confirmation">Confirm Password</Label>
                                        <Input
                                            id="edit-password_confirmation"
                                            type="password"
                                            value={editData.password_confirmation}
                                            onChange={(e) => setEditData('password_confirmation', e.target.value)}
                                            placeholder="Optional"
                                        />
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <Button type="submit" disabled={editProcessing} className="w-full cursor-pointer">
                                        Save Changes
                                    </Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Filters & Search */}
                <div className="flex items-center space-x-2">
                   <div className="relative flex-1 md:max-w-sm">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-500" />
                        <Input
                            type="search"
                            placeholder="Search users..."
                            className="pl-8 bg-white dark:bg-neutral-900"
                        />
                   </div>
                </div>

                {/* Table */}
                <div className="rounded-md border bg-white dark:bg-neutral-900 overflow-hidden">
                    <div className="w-full overflow-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-neutral-50/50 hover:bg-neutral-50/50 dark:bg-neutral-800/50">
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Name</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Email</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Role & Perms</th>
                                    {canCreateAdmin && (
                                        <>
                                            <th className="h-10 px-4 text-left font-medium text-neutral-500">Radio Name</th>
                                            <th className="h-10 px-4 text-left font-medium text-neutral-500">Team</th>
                                            <th className="h-10 px-4 text-left font-medium text-neutral-500">Storage</th>
                                            <th className="h-10 px-4 text-left font-medium text-neutral-500">Expiry</th>
                                        </>
                                    )}
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Status</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Joined</th>
                                    <th className="h-10 px-4 text-right font-medium text-neutral-500">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="h-24 text-center text-neutral-500">
                                            No users found.
                                        </td>
                                    </tr>
                                ) : (
                                    users.data.map((user: any) => (
                                        <tr key={user.id} className="border-b transition-colors hover:bg-neutral-50/50 dark:hover:bg-neutral-800/50">
                                            <td className="p-4 align-middle">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 font-semibold">
                                                        {user.name.charAt(0)}
                                                    </div>
                                                    <span className="font-medium">{user.name}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 align-middle text-neutral-500">
                                                {user.email}
                                            </td>
                                            <td className="p-4 align-middle">
                                                <div className="flex flex-col gap-1.5 items-start">
                                                    {user.roles && user.roles.length > 0 ? (
                                                        <>
                                                            <div className="flex gap-1.5">
                                                                {user.roles.map((r: any) => (
                                                                    <span key={r.id} className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                                                                        {r.name === 'Super Admin' && <ShieldAlert className="mr-1 h-3 w-3" />}
                                                                        {r.name === 'Admin' && <ShieldCheck className="mr-1 h-3 w-3" />}
                                                                        {r.name}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                            {user.roles[0]?.permissions && user.roles[0].permissions.length > 0 && (
                                                                <div className="flex flex-wrap gap-1 mt-1 max-w-[200px]">
                                                                    {user.roles[0].permissions.map((p: any) => (
                                                                        <span key={p.id} className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700">
                                                                            {p.name.replace(/_/g, ' ')}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-400">
                                                            User
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            {canCreateAdmin && (
                                                <>
                                                    <td className="p-4 align-middle text-indigo-600 font-medium whitespace-nowrap">
                                                        {user.stations && user.stations.length > 0 ? user.stations[0].name : '—'}
                                                    </td>
                                                    <td className="p-4 align-middle">
                                                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                                                            {user.team_members_count ?? 0} members
                                                        </span>
                                                    </td>
                                                    <td className="p-4 align-middle text-neutral-500">
                                                        <div className="flex flex-col">
                                                            <span className="whitespace-nowrap font-medium text-neutral-700 dark:text-neutral-300">
                                                                {user.admin_quota?.max_storage_gb ?? 10} GB
                                                            </span>
                                                            <span className="text-[10px] uppercase text-neutral-400">
                                                                {user.admin_quota?.storage_driver ?? 'local'}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="p-4 align-middle text-neutral-500 whitespace-nowrap">
                                                        {user.admin_quota?.expires_at ? new Date(user.admin_quota.expires_at).toLocaleDateString() : 'Never'}
                                                    </td>
                                                </>
                                            )}
                                            <td className="p-4 align-middle">
                                                {user.is_active ? (
                                                    <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300">
                                                        Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300">
                                                        Blocked
                                                    </span>
                                                )}
                                            </td>
                                            <td className="p-4 align-middle text-neutral-500 whitespace-nowrap">
                                                {formatDistanceToNow(new Date(user.created_at), { addSuffix: true })}
                                            </td>
                                            <td className="p-4 align-middle text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0 cursor-pointer">
                                                            <span className="sr-only">Open menu</span>
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                        <DropdownMenuItem className="cursor-pointer" onClick={() => openEditDialog(user)}>
                                                            Edit Profile
                                                        </DropdownMenuItem>
                                                        {canCreateAdmin && (
                                                            <>
                                                                <DropdownMenuItem className="cursor-pointer" asChild>
                                                                    <Link href={`/admin/teams/${user.id}`}>View Team Members</Link>
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem className="cursor-pointer" onClick={() => handleResetPassword(user)}>
                                                                    Send Password Reset
                                                                </DropdownMenuItem>
                                                            </>
                                                        )}
                                                        <DropdownMenuSeparator />
                                                        {canCreateAdmin && user.is_active && (
                                                            <DropdownMenuItem 
                                                                className="cursor-pointer text-orange-600 focus:text-orange-600"
                                                                onClick={() => handleBlock(user)}
                                                            >
                                                                Block Account
                                                            </DropdownMenuItem>
                                                        )}
                                                        <DropdownMenuItem 
                                                            className="cursor-pointer text-destructive focus:text-destructive"
                                                            onClick={() => handleDelete(user)}
                                                        >
                                                            Delete User
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Minimal Pagination */}
                {users.total > users.per_page && (
                     <div className="flex items-center justify-between">
                        <p className="text-sm text-neutral-500">
                            Showing {users.from} to {users.to} of {users.total} results
                        </p>
                        <div className="flex space-x-2">
                            {users.links.map((link: any, i: number) => (
                                <Link
                                    key={i}
                                    href={link.url || '#'}
                                    className={`px-3 py-1 border rounded-md text-sm ${link.active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white hover:bg-neutral-50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800'} ${!link.url && 'opacity-50 cursor-not-allowed'}`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                     </div>
                )}
            </div>
        </AppLayout>
    );
}

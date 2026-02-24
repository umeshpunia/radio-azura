import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { Button } from '@/components/ui/button';
import { Users, ArrowLeft, ShieldAlert, ShieldCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function TeamView({ admin, users }: { admin: any, users: any }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard().url },
        { title: 'All Users (Admins)', href: '/admin/users' },
        { title: `${admin.name}'s Team`, href: '#' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${admin.name}'s Team`} />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Link href="/admin/users" className="text-neutral-500 hover:text-neutral-900">
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                            <h2 className="text-2xl font-semibold leading-none tracking-tight">Team: {admin.name}</h2>
                        </div>
                        <p className="text-sm text-neutral-500">
                            Viewing all staff members and DJs under {admin.name}.
                        </p>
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
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Role</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Status</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="h-24 text-center text-neutral-500">
                                            No team members found for this admin.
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
                                                <div className="flex items-center gap-2">
                                                    {user.roles && user.roles.length > 0 ? (
                                                        user.roles.map((r: any) => (
                                                            <span key={r.id} className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                                                                {r.name === 'Super Admin' && <ShieldAlert className="mr-1 h-3 w-3" />}
                                                                {r.name === 'Admin' && <ShieldCheck className="mr-1 h-3 w-3" />}
                                                                {r.name}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-400">
                                                            User
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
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
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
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

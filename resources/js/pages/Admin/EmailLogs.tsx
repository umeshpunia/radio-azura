import { Head, Link, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { MailOpen, Mail, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function EmailLogs({ logs }: { logs: any }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard()?.url || '#' },
        { title: 'Email Logs', href: '#' },
    ];

    const statusBadge = (status: string) => {
        switch (status) {
            case 'opened':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300">
                        <CheckCircle2 className="h-3 w-3" /> Opened
                    </span>
                );
            case 'failed':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300">
                        <AlertCircle className="h-3 w-3" /> Failed
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                        <Clock className="h-3 w-3" /> Sent
                    </span>
                );
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Email Logs" />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-violet-50 dark:bg-violet-900/20 rounded-lg text-violet-600 dark:text-violet-400">
                        <MailOpen size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold leading-none tracking-tight">Email Logs</h2>
                        <p className="text-sm text-neutral-500 mt-1">Track all outgoing emails and open status.</p>
                    </div>
                </div>

                <div className="rounded-md border bg-white dark:bg-neutral-900 overflow-hidden">
                    <div className="w-full overflow-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-neutral-50/50 dark:bg-neutral-800/50">
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Recipient</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Subject</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Status</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Opened At</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Sent</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="h-24 text-center text-neutral-500">
                                            <div className="flex flex-col items-center gap-2">
                                                <Mail className="h-8 w-8 text-neutral-300" />
                                                <span>No emails sent yet.</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    logs.data.map((log: any) => (
                                        <tr key={log.id} className="border-b transition-colors hover:bg-neutral-50/50 dark:hover:bg-neutral-800/50">
                                            <td className="p-4 align-middle">
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{log.user?.name || '—'}</span>
                                                    <span className="text-xs text-neutral-500">{log.to_email}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 align-middle text-neutral-700 dark:text-neutral-300 max-w-xs truncate">
                                                {log.subject}
                                            </td>
                                            <td className="p-4 align-middle">
                                                {statusBadge(log.status)}
                                            </td>
                                            <td className="p-4 align-middle text-neutral-500 whitespace-nowrap">
                                                {log.opened_at
                                                    ? formatDistanceToNow(new Date(log.opened_at), { addSuffix: true })
                                                    : '—'}
                                            </td>
                                            <td className="p-4 align-middle text-neutral-500 whitespace-nowrap">
                                                {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {logs.total > logs.per_page && (
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-neutral-500">
                            Showing {logs.from} to {logs.to} of {logs.total} results
                        </p>
                        <div className="flex space-x-2">
                            {logs.links.map((link: any, i: number) => (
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

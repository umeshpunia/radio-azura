import { Head, Link, useForm } from '@inertiajs/react';
import { Play, Check, X, Clock, Music2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { confirmAction } from '@/lib/alerts';
import { dashboard } from '@/routes';
import { manage, requests as requestsRoute } from '@/routes/station';
import type { BreadcrumbItem } from '@/types';

interface SongRequestData {
    id: string;
    media_id: string;
    listener_ip: string;
    status: 'pending' | 'played' | 'rejected';
    created_at: string;
    media: {
        id: string;
        title: string;
        artist: string;
        cover_art_url: string | null;
    };
}

export default function Requests({ station, requests }: { station: any, requests: any }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard().url },
        { title: 'Manage Stations', href: manage.url() },
        { title: station.name, href: `/station/${station.id}` },
        { title: 'Listener Requests', href: requestsRoute.url(station.id) },
    ];

    const { post, processing } = useForm();

    const handleApprove = (id: string) => {
        post(`/station/${station.id}/requests/${id}/approve`);
    };

    const handleReject = async (id: string) => {
        if (await confirmAction("Confirm Action", 'Are you sure you want to reject this request?')) {
             post(`/station/${station.id}/requests/${id}/reject`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Requests - ${station.name}`} />
            
            <div className="flex flex-col gap-6 p-6 max-w-5xl mx-auto w-full">
                 <div className="flex items-center gap-4 border-b border-neutral-200 pb-6 dark:border-neutral-800">
                     <div>
                         <h2 className="text-2xl font-semibold leading-none tracking-tight">Listener Requests</h2>
                         <p className="mt-1 text-sm text-neutral-500 text-balance">
                             Review and manage tracks requested by listeners from your public pages.
                         </p>
                     </div>
                 </div>

                 {requests.data.length === 0 ? (
                     <div className="flex flex-col items-center justify-center p-12 text-center border rounded-xl border-dashed border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-black/50">
                         <div className="h-12 w-12 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mb-4 text-neutral-400">
                             <Music2 className="h-6 w-6" />
                         </div>
                         <h3 className="text-lg font-medium">No requests yet</h3>
                         <p className="text-sm text-neutral-500 mt-1 max-w-sm mx-auto">
                             When listeners request tracks from your public profile, they will appear here for your approval.
                         </p>
                     </div>
                 ) : (
                     <div className="grid gap-4">
                         {requests.data.map((req: SongRequestData) => (
                              <div key={req.id} className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border bg-white dark:bg-neutral-900 shadow-sm gap-4 ${req.status === 'played' ? 'opacity-60 border-green-200 dark:border-green-900/30' : req.status === 'rejected' ? 'opacity-50 border-red-200 dark:border-red-900/30' : 'border-neutral-200 dark:border-neutral-800'}`}>
                                  <div className="flex items-center gap-4">
                                      <div className="h-12 w-12 rounded-md bg-neutral-100 dark:bg-neutral-800 overflow-hidden shrink-0">
                                          {req.media.cover_art_url ? (
                                              <img src={req.media.cover_art_url} alt="" className="h-full w-full object-cover" />
                                          ) : (
                                              <div className="flex h-full w-full items-center justify-center text-neutral-400">
                                                   <Music2 className="h-5 w-5" />
                                              </div>
                                          )}
                                      </div>
                                      <div>
                                          <p className="font-semibold text-neutral-900 dark:text-neutral-100">{req.media.title}</p>
                                          <p className="text-sm text-neutral-500">{req.media.artist}</p>
                                          <div className="flex items-center gap-2 mt-1 text-xs text-neutral-400">
                                              <Clock className="h-3 w-3" />
                                              <span>Requested {new Date(req.created_at).toLocaleString()}</span>
                                              <span className="hidden sm:inline">•</span>
                                              <span className="font-mono text-[10px] hidden sm:inline">IP: {req.listener_ip}</span>
                                          </div>
                                      </div>
                                  </div>

                                  <div className="flex items-center justify-end gap-2 sm:ml-auto">
                                      {req.status === 'pending' && (
                                          <>
                                              <Button size="sm" variant="outline" className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10" disabled={processing} onClick={() => handleReject(req.id)}>
                                                  <X className="h-4 w-4 mr-1" /> Reject
                                              </Button>
                                              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white" disabled={processing} onClick={() => handleApprove(req.id)}>
                                                  <Check className="h-4 w-4 mr-1" /> Approve
                                              </Button>
                                          </>
                                      )}
                                      {req.status === 'played' && (
                                          <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20 dark:bg-green-500/10 dark:text-green-400">Approved</span>
                                      )}
                                      {req.status === 'rejected' && (
                                           <span className="inline-flex items-center rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/10 dark:bg-red-500/10 dark:text-red-400">Rejected</span>
                                      )}
                                  </div>
                              </div>
                         ))}
                     </div>
                 )}
                 
                 {/* Simplified Pagination */}
                 {requests.total > 15 && (
                     <div className="flex justify-between items-center mt-4">
                         <div className="text-sm text-neutral-500">
                             Showing {requests.from} to {requests.to} of {requests.total}
                         </div>
                         <div className="flex gap-2">
                             {requests.prev_page_url && (
                                 <Link href={requests.prev_page_url} className="px-3 py-1 bg-white dark:bg-neutral-800 border rounded-md text-sm font-medium hover:bg-neutral-50 dark:hover:bg-neutral-700">Previous</Link>
                             )}
                             {requests.next_page_url && (
                                 <Link href={requests.next_page_url} className="px-3 py-1 bg-white dark:bg-neutral-800 border rounded-md text-sm font-medium hover:bg-neutral-50 dark:hover:bg-neutral-700">Next</Link>
                             )}
                         </div>
                     </div>
                 )}
            </div>
        </AppLayout>
    );
}

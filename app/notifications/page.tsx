"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Bell, CheckCircle2 } from "lucide-react";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  async function fetchNotifications() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      window.location.href = "/login";
      return;
    }

    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    setNotifications(data || []);
    setLoading(false);
  }

  async function markAsRead(id: string) {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
  }

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
      <div className="size-10 animate-spin rounded-full border-4 border-[#16C784] border-t-transparent"></div>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-28">
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-[800px] items-center px-5">
          <Link href="/" className="mr-4 grid size-10 place-items-center rounded-full hover:bg-slate-100">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-[17px] font-bold">Notifications</h1>
        </div>
      </header>

      <div className="mx-auto max-w-[800px] px-5 pt-6">
        {notifications.length === 0 ? (
          <div className="mt-10 text-center">
            <Bell size={40} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500">No notifications yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => (
              <div 
                key={notif.id} 
                onClick={() => markAsRead(notif.id)}
                className={`flex gap-4 rounded-2xl border p-4 shadow-sm cursor-pointer transition ${notif.is_read ? 'bg-white border-slate-100' : 'bg-[#f0fdf4] border-[#16C784]/30'}`}
              >
                <div className={`grid size-10 shrink-0 place-items-center rounded-full ${notif.is_read ? 'bg-slate-100 text-slate-400' : 'bg-[#16C784]/20 text-[#16C784]'}`}>
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <h3 className={`text-sm ${notif.is_read ? 'font-semibold text-slate-700' : 'font-bold text-[#0B1220]'}`}>{notif.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{notif.message}</p>
                  <p className="text-[10px] text-slate-400 mt-2">{new Date(notif.created_at).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
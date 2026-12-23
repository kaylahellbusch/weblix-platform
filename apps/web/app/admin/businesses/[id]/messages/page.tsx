import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAuthenticatedUser } from "@/lib/auth/user";
import { getOwnedBusiness } from "@/lib/businesses/owned";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { listMessagesForOwner } from "@/lib/businesses/messages";
import { safeContactActions } from "@/lib/website-content/preview";
import { deleteBusyMessagesAction, deleteMessageAction, setMessageReadAction } from "./actions";
import { DeleteBusyMessagesButton, DeleteMessageButton } from "./delete-message-button";

const dateFormatter = new Intl.DateTimeFormat("en", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });

export default async function MessagesPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  await requireAuthenticatedUser();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const business = await getOwnedBusiness(id);
  if (!business) notFound();
  const messages = await listMessagesForOwner(await createSupabaseServerClient(), id);
  const error = (await searchParams).error;
  const renderMessages = (items: typeof messages.normal) => <div className="space-y-4">{items.map(message => <article key={message.id} className={`rounded-xl border border-slate-200 bg-white p-5 ${message.is_read ? "" : "border-l-4 border-l-blue-600"}`}>
    <header className="mb-3 flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">{message.name}</h2><p className="text-sm text-slate-600">{dateFormatter.format(new Date(message.created_at))}</p></div><span className="text-sm font-medium">{message.is_read ? "Read" : "Unread"}</span></header>
    <p className="mb-3 whitespace-pre-wrap">{message.message}</p>
    <p className="mb-4 text-sm text-slate-700">{(() => { const actions = safeContactActions({ phone: message.phone, email: message.email, website: null }); return <>{message.phone && (actions.phone ? <a className="underline" href={actions.phone}>{message.phone}</a> : message.phone)}{message.phone && message.email ? " · " : null}{message.email && (actions.email ? <a className="underline" href={actions.email}>{message.email}</a> : message.email)}</>; })()}</p>
    <div className="editor-actions"><form action={setMessageReadAction.bind(null, id, message.id)}><input type="hidden" name="isRead" value={message.is_read ? "false" : "true"} /><button type="submit" className="secondary">Mark {message.is_read ? "unread" : "read"}</button></form><form action={deleteMessageAction.bind(null, id, message.id)}><DeleteMessageButton /></form></div>
  </article>)}</div>;
  return <>
    <header className="editor-header"><div><h1>Messages</h1><h2 className="editor-subtitle">{business.name}</h2></div><Link href={`/admin/businesses/${id}`} className="secondary">Back to details</Link></header>
    <p className="mb-4 text-sm text-slate-600">Messages only appear here. We do not send email or text notifications.</p>
    {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">We could not update that message. Please try again.</p>}
    {messages.normal.length === 0 && messages.overflow.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-6"><h2>No messages yet</h2><p className="mt-2 text-slate-600">Messages from your published website will appear here.</p></div> : <>
      {messages.normal.length > 0 && renderMessages(messages.normal)}
      {messages.overflow.length > 0 && <section className="mt-8"><h2 className="mb-2 text-lg font-semibold">Messages received during busy periods</h2><p className="mb-4 text-sm text-slate-600">Arrived during a busy period. These may include spam. This section holds 500, read or unread. When it is full, visitors sending during a busy period are told the message was not sent.</p>{messages.overflow.length >= 500 && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">This section is full. Delete messages here to make room.</p>}<form className="mb-4" action={deleteBusyMessagesAction.bind(null, id, messages.overflow.map(message => message.id))}><DeleteBusyMessagesButton count={messages.overflow.length} /></form>{renderMessages(messages.overflow)}</section>}
    </>}
  </>;
}

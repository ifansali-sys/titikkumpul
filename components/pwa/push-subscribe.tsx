'use client'

import { useState, useEffect } from 'react'
import { Bell, BellOff, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)))
}

export function PushSubscribe() {
  const [status, setStatus] = useState<'idle' | 'subscribed' | 'unsupported' | 'denied'>('idle')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!('PushManager' in window) || !('serviceWorker' in navigator)) {
      setStatus('unsupported'); return
    }
    navigator.serviceWorker.ready.then(async (reg) => {
      const sub = await reg.pushManager.getSubscription()
      if (sub) setStatus('subscribed')
      else {
        const perm = await Notification.requestPermission()
        if (perm === 'denied') setStatus('denied')
      }
    })
  }, [])

  async function subscribe() {
    setLoading(true)
    try {
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(
          process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!
        ),
      })
      const key = sub.getKey('p256dh')
      const auth = sub.getKey('auth')
      await fetch('/api/notifikasi/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: sub.endpoint,
          p256dh: key ? btoa(String.fromCharCode(...new Uint8Array(key))) : '',
          auth:   auth ? btoa(String.fromCharCode(...new Uint8Array(auth))) : '',
        }),
      })
      setStatus('subscribed')
      toast.success('Notifikasi push diaktifkan')
    } catch (e) {
      toast.error('Gagal aktifkan notifikasi')
    } finally {
      setLoading(false)
    }
  }

  async function unsubscribe() {
    setLoading(true)
    try {
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.getSubscription()
      if (sub) {
        await fetch('/api/notifikasi/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        })
        await sub.unsubscribe()
      }
      setStatus('idle')
      toast.success('Notifikasi push dinonaktifkan')
    } catch {
      toast.error('Gagal nonaktifkan notifikasi')
    } finally {
      setLoading(false)
    }
  }

  if (status === 'unsupported') return null
  if (status === 'denied') return (
    <span className="text-xs text-gray-400 flex items-center gap-1">
      <BellOff className="w-3.5 h-3.5" /> Notifikasi diblokir
    </span>
  )

  return (
    <button
      onClick={status === 'subscribed' ? unsubscribe : subscribe}
      disabled={loading}
      className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors disabled:opacity-50 ${
        status === 'subscribed'
          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }`}
      title={status === 'subscribed' ? 'Notifikasi aktif — klik untuk matikan' : 'Aktifkan notifikasi push'}
    >
      {loading
        ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
        : status === 'subscribed'
          ? <Bell className="w-3.5 h-3.5" />
          : <BellOff className="w-3.5 h-3.5" />
      }
      {status === 'subscribed' ? 'Notif Aktif' : 'Aktifkan Notif'}
    </button>
  )
}

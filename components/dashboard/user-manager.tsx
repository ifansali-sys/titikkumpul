'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Pencil, Trash2, X, Loader2, UserCog } from 'lucide-react'

interface TK { id: string; kode: string; nama: string }
interface User {
  id: string; nama: string; email: string; hp?: string
  titikKumpulId?: string; createdAt: string
  titikKumpul?: { kode: string; nama: string }
}

const createSchema = z.object({
  nama:          z.string().min(2, 'Minimal 2 karakter'),
  email:         z.string().email('Email tidak valid'),
  hp:            z.string().optional(),
  password:      z.string().min(6, 'Minimal 6 karakter'),
  titikKumpulId: z.string().min(1, 'Pilih titik kumpul'),
})
const editSchema = z.object({
  nama:          z.string().min(2, 'Minimal 2 karakter'),
  hp:            z.string().optional(),
  password:      z.string().optional(),
  titikKumpulId: z.string().min(1, 'Pilih titik kumpul'),
})
type CreateForm = z.infer<typeof createSchema>
type EditForm   = z.infer<typeof editSchema>

interface Props { users: User[]; titikKumpulList: TK[] }

export function UserManager({ users: initialUsers, titikKumpulList }: Props) {
  const router = useRouter()
  const [users, setUsers]       = useState(initialUsers)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing]   = useState<User | null>(null)
  const [loading, setLoading]   = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  const createForm = useForm<CreateForm>({ resolver: zodResolver(createSchema) })
  const editForm   = useForm<EditForm>({ resolver: zodResolver(editSchema) })

  async function handleCreate(data: CreateForm) {
    setLoading(true)
    try {
      const res = await fetch('/api/pengguna', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Gagal membuat pengguna')
      toast.success(`Akun ${data.nama} berhasil dibuat`)
      createForm.reset()
      setShowForm(false)
      router.refresh()
    } catch (e: any) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  async function handleEdit(data: EditForm) {
    if (!editing) return
    setLoading(true)
    try {
      const body: Record<string, unknown> = {
        nama: data.nama,
        hp: data.hp,
        titikKumpulId: data.titikKumpulId,
      }
      if (data.password) body.password = data.password
      const res = await fetch(`/api/pengguna/${editing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Gagal menyimpan')
      toast.success('Data pengguna diperbarui')
      setEditing(null)
      router.refresh()
    } catch (e: any) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  async function handleDelete(user: User) {
    if (!confirm(`Hapus akun ${user.nama}? Tindakan ini tidak dapat dibatalkan.`)) return
    setDeleting(user.id)
    try {
      const res = await fetch(`/api/pengguna/${user.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Gagal menghapus')
      toast.success(`Akun ${user.nama} dihapus`)
      setUsers(prev => prev.filter(u => u.id !== user.id))
    } catch (e: any) { toast.error(e.message) }
    finally { setDeleting(null) }
  }

  function openEdit(user: User) {
    setEditing(user)
    editForm.reset({
      nama: user.nama,
      hp: user.hp ?? '',
      titikKumpulId: user.titikKumpulId ?? '',
      password: '',
    })
  }

  return (
    <div className="space-y-4">
      {/* Header + tombol tambah */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{users.length} koordinator terdaftar</p>
        <Button
          size="sm"
          className="gap-1.5 bg-emerald-700 hover:bg-emerald-800"
          onClick={() => { setShowForm(v => !v); setEditing(null) }}
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? 'Batal' : 'Tambah Koordinator'}
        </Button>
      </div>

      {/* Form tambah */}
      {showForm && (
        <Card className="border-emerald-200 bg-emerald-50/40">
          <CardContent className="p-4">
            <p className="text-sm font-semibold text-emerald-800 mb-3">Akun Koordinator Baru</p>
            <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Nama *</Label>
                  <Input {...createForm.register('nama')} placeholder="Nama lengkap" />
                  {createForm.formState.errors.nama && (
                    <p className="text-xs text-red-500">{createForm.formState.errors.nama.message}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label>No HP</Label>
                  <Input {...createForm.register('hp')} placeholder="08xx..." type="tel" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Email *</Label>
                  <Input {...createForm.register('email')} type="email" placeholder="email@domain.com" />
                  {createForm.formState.errors.email && (
                    <p className="text-xs text-red-500">{createForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label>Password *</Label>
                  <Input {...createForm.register('password')} type="password" placeholder="Min. 6 karakter" />
                  {createForm.formState.errors.password && (
                    <p className="text-xs text-red-500">{createForm.formState.errors.password.message}</p>
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <Label>Titik Kumpul *</Label>
                <Controller
                  name="titikKumpulId"
                  control={createForm.control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih titik kumpul" />
                      </SelectTrigger>
                      <SelectContent>
                        {titikKumpulList.map(tk => (
                          <SelectItem key={tk.id} value={tk.id}>
                            {tk.kode} — {tk.nama}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {createForm.formState.errors.titikKumpulId && (
                  <p className="text-xs text-red-500">{createForm.formState.errors.titikKumpulId.message}</p>
                )}
              </div>
              <Button type="submit" className="bg-emerald-700 hover:bg-emerald-800" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Buat Akun
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Daftar user */}
      {users.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10 text-gray-400">
            <UserCog className="h-8 w-8 mb-2" />
            <p className="text-sm">Belum ada koordinator. Tambahkan yang pertama.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="divide-y border rounded-lg bg-white overflow-hidden">
          {users.map(user => (
            <div key={user.id} className="flex items-center gap-3 px-4 py-3">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-gray-900">{user.nama}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}{user.hp ? ` · ${user.hp}` : ''}</p>
              </div>
              {user.titikKumpul ? (
                <Badge className="bg-emerald-100 text-emerald-800 text-xs shrink-0">
                  {user.titikKumpul.kode}
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs text-gray-400 shrink-0">–</Badge>
              )}
              <div className="flex gap-1 shrink-0">
                <Button
                  size="icon" variant="ghost"
                  className="h-8 w-8 text-gray-500 hover:text-emerald-700"
                  onClick={() => openEdit(user)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="icon" variant="ghost"
                  className="h-8 w-8 text-gray-500 hover:text-red-600"
                  disabled={deleting === user.id}
                  onClick={() => handleDelete(user)}
                >
                  {deleting === user.id
                    ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    : <Trash2 className="h-3.5 w-3.5" />
                  }
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal edit */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <Card className="w-full max-w-md">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <p className="font-semibold text-gray-900">Edit {editing.nama}</p>
                <button onClick={() => setEditing(null)} className="p-1 rounded hover:bg-gray-100">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Nama *</Label>
                    <Input {...editForm.register('nama')} />
                    {editForm.formState.errors.nama && (
                      <p className="text-xs text-red-500">{editForm.formState.errors.nama.message}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label>No HP</Label>
                    <Input {...editForm.register('hp')} type="tel" />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Password baru <span className="text-gray-400">(kosongkan jika tidak diubah)</span></Label>
                  <Input {...editForm.register('password')} type="password" placeholder="Min. 6 karakter" />
                </div>
                <div className="space-y-1">
                  <Label>Titik Kumpul *</Label>
                  <Controller
                    name="titikKumpulId"
                    control={editForm.control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih titik kumpul" />
                        </SelectTrigger>
                        <SelectContent>
                          {titikKumpulList.map(tk => (
                            <SelectItem key={tk.id} value={tk.id}>
                              {tk.kode} — {tk.nama}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <Button type="submit" className="flex-1 bg-emerald-700 hover:bg-emerald-800" disabled={loading}>
                    {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                    Simpan
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                    Batal
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center space-y-4 px-6">
        <div className="text-6xl">📡</div>
        <h1 className="text-xl font-bold text-gray-900">Tidak Ada Koneksi</h1>
        <p className="text-sm text-gray-500 max-w-xs">
          Perangkat Anda sedang offline. Halaman ini tersedia secara terbatas.
          Pastikan Anda terhubung ke internet untuk menggunakan semua fitur.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700"
        >
          Coba Lagi
        </button>
      </div>
    </div>
  )
}

import { useState } from "react";

export default function ReviseOrDeleteForm() {
  const [barcode, setBarcode] = useState("");
  const [book, setBook] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // 🔍 KİTAP SORGULA
  const fetchBookInfo = async () => {
    setError("");
    setMessage("");
    setBook(null);

    if (!barcode.trim()) {
      setError("Lütfen bir barkod giriniz");
      return;
    }

    try {
      // Backend'de senin için hazırladığımız /api/books/search/:bookid rotasını kullanıyoruz
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/books/search/${barcode}`, {
        credentials: "include",
      });

      if (!res.ok) {
        const errData = await res.json();
        setError(errData.message || "Kitap bulunamadı");
        return;
      }

      const bookData = await res.json();
      setBook(bookData);
    } catch {
      setError("Sunucuya bağlanılamadı");
    }
  };

  // 💾 GÜNCELLE
  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/books/update/${book.bookId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(book),
      });

      if (res.ok) {
        setMessage("Kitap bilgileri başarıyla güncellendi");
      } else {
        const errData = await res.json();
        setError(errData.message || "Güncelleme başarısız");
      }
    } catch {
      setError("Güncelleme sırasında sunucu hatası oluştu");
    }
  };

  // 🗑️ SİL
  const handleDelete = async () => {
    if (!window.confirm("Bu kitabı silmek istediğinize emin misiniz?")) return;
    
    setError("");
    setMessage("");

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/books/delete/${book.bookId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        alert("Kitap silindi");
        setBook(null);
        setBarcode("");
      } else {
        // Burada eğer kitap emanetteyse backend'den gelen "Önce emaneti geri alın" uyarısı görünecek
        setError(data.message || "Silme işlemi başarısız");
      }
    } catch {
      setError("Silme sırasında sunucu hatası oluştu");
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="text-center mb-4">Kitap Düzenle / Sil</h3>

      {/* Barkod Giriş Formu */}
      <div className="input-group mb-3">
        <input
          className="form-control"
          placeholder="Kitap Barkod Numarası"
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
        />
        <button className="btn btn-primary" onClick={fetchBookInfo}>
          Kitabı Getir
        </button>
      </div>

      {/* Kitap Bilgileri Formu (Sadece kitap varsa görünür) */}
      {book && (
        <div className="card shadow-sm border-warning">
          <div className="card-header bg-warning text-dark d-flex justify-content-between align-items-center">
            <strong>Kitap Detayları</strong>
            {book.loanId && <span className="badge bg-danger text-white">BU KİTAP ŞUAN EMANETTE</span>}
          </div>
          <div className="card-body">
            <form onSubmit={handleUpdate}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label small font-weight-bold">Barkod (Kilitli)</label>
                  <input type="text" className="form-control bg-light" value={book.bookId} disabled />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label small font-weight-bold">Kitap Adı</label>
                  <input
                    type="text"
                    className="form-control"
                    value={book.bookName}
                    onChange={(e) => setBook({ ...book, bookName: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label small font-weight-bold">Yazar</label>
                  <input
                    type="text"
                    className="form-control"
                    value={book.bookAuthor}
                    onChange={(e) => setBook({ ...book, bookAuthor: e.target.value })}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label small font-weight-bold">Yayınevi</label>
                  <input
                    type="text"
                    className="form-control"
                    value={book.bookPublisher}
                    onChange={(e) => setBook({ ...book, bookPublisher: e.target.value })}
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label small font-weight-bold">Sayfa</label>
                  <input
                    type="number"
                    className="form-control"
                    value={book.bookCountPage}
                    onChange={(e) => setBook({ ...book, bookCountPage: e.target.value })}
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label small font-weight-bold">Sıra (Raf)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={book.bookLine}
                    onChange={(e) => setBook({ ...book, bookLine: e.target.value })}
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label small font-weight-bold">Blok (Sütun)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={book.bookColumn}
                    onChange={(e) => setBook({ ...book, bookColumn: e.target.value })}
                  />
                </div>
              </div>

              <div className="d-flex gap-2 mt-4">
                <button type="submit" className="btn btn-success w-75">
                  Değişiklikleri Kaydet
                </button>
                <button
                  type="button"
                  className="btn btn-outline-danger w-25"
                  onClick={handleDelete}
                >
                  Kitabı Sil
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mesaj Bildirimleri */}
      {message && <div className="alert alert-success mt-3">{message}</div>}
      {error && <div className="alert alert-danger mt-3">{error}</div>}
    </div>
  );
}
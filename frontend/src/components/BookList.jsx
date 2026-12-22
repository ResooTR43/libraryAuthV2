import { useEffect, useState } from "react";

export default function BookList({ page, search, onMeta }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetch(
      `${import.meta.env.VITE_API_URL}/books?page=${page}&search=${encodeURIComponent(
        search || ""
      )}`,
      {
        credentials: "include"
      }
    )
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;

        setBooks(Array.isArray(data.books) ? data.books : []);

        // ✅ meta güvenli gönderim
        if (onMeta && data.meta && data.meta.totalPages) {
          onMeta(data.meta);
        } else if (onMeta) {
          onMeta({ totalPages: 1 });
        }
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) {
          setBooks([]);
          if (onMeta) onMeta({ totalPages: 1 });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, search, onMeta]);

  if (loading) {
    return <p className="text-center mt-3">Yükleniyor...</p>;
  }

  return (
    <div className="container mt-4">
      <h3 className="text-center">Kitap Listesi</h3>

      <table className="table table-bordered table-striped mt-3">
        <thead className="table-dark">
          <tr>
            <th>Barkod</th>
            <th>Kitap Adı</th>
            <th>Yazar</th>
            <th>Yayınevi</th>
            <th>Sayfa</th>
            <th>Konum</th>
            <th>Durum</th>
          </tr>
        </thead>
        <tbody>
          {books.length === 0 && (
            <tr>
              <td colSpan="7" className="text-center">
                Kayıt bulunamadı
              </td>
            </tr>
          )}

          {books.map((b) => (
            <tr key={b.bookId}>
              <td>{b.bookId}</td>
              <td>{b.bookName}</td>
              <td>{b.bookAuthor}</td>
              <td>{b.bookPublisher}</td>
              <td>{b.bookCountPage}</td>
              <td>{b.bookColumn}/{b.bookLine}</td>
              <td>
                {b.bookStatus == "0" ? (
                  <span className="badge bg-success">Müsait</span>
                ) : (
                  <span className="badge bg-danger">Emanette</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

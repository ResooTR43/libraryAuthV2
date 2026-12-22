import { useEffect, useState } from "react";

export default function LoanersList({ page, search, onMeta }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetch(
      `${import.meta.env.VITE_API_URL}/loaners?page=${page}&search=${encodeURIComponent(
        search || ""
      )}`,
      {
        credentials: "include"
      }
    )
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;

        setStudents(Array.isArray(data.students) ? data.students : []);

        // meta bilgisi
        if (onMeta && data.totalPages) {
          onMeta({ totalPages: data.totalPages });
        } else if (onMeta) {
          onMeta({ totalPages: 1 });
        }
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) {
          setStudents([]);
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
      <h3 className="text-center">Emanetçi Listesi</h3>
      <button
        className="btn btn-success mb-3"
        onClick={() => {
          const url = `${import.meta.env.VITE_API_URL}/loaners/export?search=${encodeURIComponent(search || "")}`;
          window.open(url, "_blank");
        }}
      >
        Excel İndir
      </button>

      <table className="table table-bordered table-striped mt-3">
        <thead className="table-dark">
          <tr>
            <th>Ad Soyad</th>
            <th>Okul No</th>
            <th>Sınıf / Şube</th>
            <th>Kitap Adı</th>
            <th>Barkod</th>
            <th>Yazar</th>
            <th>Yayınevi</th>
            <th>Konum</th>
            <th>Emanet Verilişi Tarihi</th>
            <th>Getirilmesi Gereken Tarih</th>
          </tr>
        </thead>

        <tbody>
          {students.length === 0 && (
            <tr>
              <td colSpan="9" className="text-center">
                Kayıt bulunamadı
              </td>
            </tr>
          )}

          {students.map((s) => {
            const now = Math.floor(Date.now() / 1000);
            const mustReturnDateUnix = (s.loanDate) + (14 * 86400);
            const mustReturnDate = new Date(mustReturnDateUnix * 1000).toLocaleString("tr-TR")
            const isLate = now > mustReturnDateUnix;

            return (
              <tr key={s.loanId}> 
                <td>{s.studentName} {s.studentLastName}</td>
                <td>{s.schoolNum}</td>
                <td>{s.studentLevel}/{s.studentClass}</td>
                <td>{s.bookName}</td>
                <td>{s.bookId}</td>
                <td>{s.bookAuthor}</td>
                <td>{s.bookPublisher}</td>
                <td>{s.bookColumn}/{s.bookLine}</td>
                <td>{new Date(s.loanDate * 1000).toLocaleString("tr-TR")}</td>

                <td>
                  <b className={isLate ? "text-danger" : "text-success"}>
                    {isLate ? mustReturnDate+" Gecikti" : mustReturnDate+" Süresi Var"}
                  </b>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

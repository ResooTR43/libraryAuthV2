import { useEffect, useState } from "react";

export default function StudentList({ page, search, onMeta }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetch(
      `${import.meta.env.VITE_API_URL}/students?page=${page}&search=${encodeURIComponent(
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

        // ✅ meta GÜVENLİ GÖNDERİM
        if (onMeta && data.meta && data.meta.totalPages) {
          onMeta(data.meta);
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
      <h3 className="text-center">Öğrenci Listesi</h3>

      <table className="table table-bordered table-striped mt-3">
        <thead className="table-dark">
          <tr>
            <th>Ad</th>
            <th>Soyad</th>
            <th>Okul No</th>
            <th>Sınıf</th>
            <th>Şube</th>
            <th>Durum</th>
          </tr>
        </thead>
        <tbody>
          {students.length === 0 && (
            <tr>
              <td colSpan="5" className="text-center">
                Kayıt bulunamadı
              </td>
            </tr>
          )}

          {students.map((s) => (
            <tr key={s.studentId}>
              <td>{s.studentName}</td>
              <td>{s.studentLastName}</td>
              <td>{s.studentSchoolNum}</td>
              <td>{s.studentLevel}</td>
              <td>{s.studentClass}</td>
              <td>{s.isTookBook == "0" ? <span className="badge bg-success">Müsait</span> : <span className="badge bg-danger">Kitabı Var</span>}</td>

            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

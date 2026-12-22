import { useState } from "react";

export default function GiveLoanForm() {
  const [studentSchoolNum, setStudentSchoolNum] = useState("");
  const [bookId, setBookId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!studentSchoolNum || !bookId) {
      setError("Tüm alanlar zorunludur");
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/giveloan`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          studentSchoolNum,
          bookId
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Bir hata oluştu");
        return;
      }

      setMessage("Kitap başarıyla ödünç verildi");
      setStudentSchoolNum("");
      setBookId("");
    } catch (err) {
      setError("Sunucuya bağlanılamadı");
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="text-center">Kitap Ödünç Ver</h3>

      <form onSubmit={handleSubmit} className="mt-4">
        <div className="mb-3">
          <label className="form-label">Öğrenci Okul Numarası</label>
          <input
            type="text"
            className="form-control"
            value={studentSchoolNum}
            onChange={(e) => setStudentSchoolNum(e.target.value)}
            placeholder="Örn: 12345"
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Kitap Barkodu</label>
          <input
            type="text"
            className="form-control"
            value={bookId}
            onChange={(e) => setBookId(e.target.value)}
            placeholder="Örn: 9786051234567"
          />
        </div>

        <button type="submit" className="btn btn-primary w-100">
          Ödünç Ver
        </button>

        {message && (
          <div className="alert alert-success mt-3">{message}</div>
        )}

        {error && (
          <div className="alert alert-danger mt-3">{error}</div>
        )}
      </form>
    </div>
  );
}

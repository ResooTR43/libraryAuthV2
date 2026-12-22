import { useState } from "react";

export default function TakeLoanOrExtendForm() {
  const [schoolNum, setSchoolNum] = useState("");
  const [loan, setLoan] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState({ student: null, book: null });

  const fetchLoanAndInfo = async () => {
    setError("");
    setMessage("");
    setLoan(null);
    setInfo({ student: null, book: null });

    try {
      // 1️⃣ Aktif emanet
      const loanRes = await fetch(
        `${import.meta.env.VITE_API_URL}/loans/active/${schoolNum}`, {
          credentials: "include"
        }
      );

      if (!loanRes.ok) {
        const err = await loanRes.json();
        setError(err.message || "Bu öğrenciye ait aktif kitap yok");
        return;
      }

      const loanData = await loanRes.json();
      setLoan(loanData);

      // 2️⃣ Öğrenci
      const studentRes = await fetch(
        `${import.meta.env.VITE_API_URL}/student/${schoolNum}`, {
          credentials: "include"
        }
      );

      // 3️⃣ Kitap
      const bookRes = await fetch(
        `${import.meta.env.VITE_API_URL}/book/${loanData.tookenBookId}`, {
          credentials: "include"
        }
      );

      if (!studentRes.ok || !bookRes.ok) {
        setError("Öğrenci veya kitap bilgisi bulunamadı");
        return;
      }

      const studentData = await studentRes.json();
      const bookData = await bookRes.json();

      setInfo({ student: studentData, book: bookData });
    } catch {
      setError("Sunucuya bağlanılamadı");
    }
  };

  // ✅ TESLİM AL
  const handleReturn = async () => {
    await fetch(`${import.meta.env.VITE_API_URL}/loans/return`, {
      credentials: "include",
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        loanId: loan.loanId,
        bookId: loan.tookenBookId,
        schoolNum: loan.studentNumByTaken
      }),
    });

    setMessage("Kitap teslim alındı");
    setLoan(null);
    setSchoolNum("");
    setInfo({ student: null, book: null });
  };

  // 🔥 SÜRE UZAT
  const handleExtend = async () => {
    // 1️⃣ teslim al
    await fetch(`${import.meta.env.VITE_API_URL}/loans/return`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        loanId: loan.loanId,
        bookId: loan.tookenBookId,
        schoolNum: loan.studentNumByTaken

      }),
    });

    // 2️⃣ tekrar emanet ver
    await fetch(`${import.meta.env.VITE_API_URL}/giveloan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        studentSchoolNum: loan.studentNumByTaken,
        bookId: loan.tookenBookId,
      }),
    });

    setMessage("Süre uzatıldı");
    setLoan(null);
    setSchoolNum("");
    setInfo({ student: null, book: null });
  };

  // 📌 DURUM VE TARİH
  const getReturnText = () => {
    if (!loan) return "";

    if (loan.returnDate === 0) {
      return "Henüz iade edilmedi";
    }

    return new Date(loan.returnDate * 1000).toLocaleString("tr-TR");
  };

  const getStatus = () => {
    if (!loan) return "";
    return loan.returnDate === 0 ? "Aktif" : "İade Edildi";
  };

  return (
    <div className="container mt-4">
      <h3 className="text-center">Kitap Teslim / Süre Uzatma</h3>

      <div className="input-group mb-3">
        <input
          className="form-control"
          placeholder="Öğrenci Okul Numarası"
          value={schoolNum}
          onChange={(e) => setSchoolNum(e.target.value.trim())}
        />
        <button className="btn btn-primary" onClick={fetchLoanAndInfo}>
          Sorgula
        </button>
      </div>

      {loan && info.book && info.student && (
        <div className="card">
          <div className="card-body">
            <div className="row">
              <div className="col-sm-4">
                <h4>Kitap Bilgileri</h4>
                <p><strong>Adı:</strong> {info.book.bookName}</p>
                <p><strong>Yazar:</strong> {info.book.bookAuthor}</p>
                <p><strong>Sayfa:</strong> {info.book.bookCountPage}</p>
                <p><strong>Yayınevi:</strong> {info.book.bookPublisher}</p>
                <p><strong>Konum:</strong> {info.book.bookColumn} / {info.book.bookLine}</p>
              </div>

              <div className="col-sm-4">
                <h4>Öğrenci Bilgileri</h4>
                <p><strong>Ad:</strong> {info.student.studentName}</p>
                <p><strong>Soyad:</strong> {info.student.studentLastName}</p>
                <p><strong>Okul No:</strong> {info.student.studentSchoolNum}</p>
                <p><strong>Sınıf/Şube:</strong> {info.student.studentLevel}/{info.student.studentClass}</p>
              </div>

              <div className="col-sm-4">
                <h4>Emanet Bilgileri</h4>
                <p>
                  <strong>Veriliş:</strong>{" "}
                  {new Date(loan.loanDate * 1000).toLocaleString("tr-TR")}
                </p>
                <p>
                  <strong>Durum:</strong> {getStatus()}
                </p>
                <p>
                  <strong>Teslim Tarihi:</strong> {getReturnText()}
                </p>
              </div>
            </div>

            <div className="d-flex gap-2 mt-3">
              <button
                type="button"
                className="btn btn-success w-50"
                onClick={handleReturn}
              >
                Teslim Al
              </button>

              <button
                type="button"
                className="btn btn-warning w-50"
                onClick={handleExtend}
              >
                Süre Uzat
              </button>
            </div>
          </div>
        </div>
      )}

      {message && <div className="alert alert-success mt-3">{message}</div>}
      {error && <div className="alert alert-danger mt-3">{error}</div>}
    </div>
  );
}
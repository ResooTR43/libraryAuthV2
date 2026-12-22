import { useState } from "react";

export default function RegistBookForm() {
  const [bookName, setBookName] = useState("");
  const [bookAuthor, setBookAuthor] = useState("");
  const [bookId, setBookId] = useState("");
  const [bookCountPage, setBookCountPage] = useState("");
  const [bookLine, setBookLine] = useState("");
  const [bookColumn, setBookColumn] = useState("");
  const [bookPublisher, setBookPublisher] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // 🔒 kilitler (true = submit sonrası temizle)
  const [lockName, setLockName] = useState(false);
  const [lockAuthor, setLockAuthor] = useState(false);
  const [lockPage, setLockPage] = useState(false);
  const [lockLine, setLockLine] = useState(false);
  const [lockColumn, setLockColumn] = useState(false);
  const [lockPublisher, setLockPublisher] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (
      !bookName ||
      !bookAuthor ||
      !bookId ||
      !bookCountPage ||
      !bookLine ||
      !bookColumn ||
      !bookPublisher
    ) {
      setError("Tüm alanlar zorunludur");
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/books`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          bookName,
          bookAuthor,
          bookId,
          bookCountPage,
          bookLine,
          bookColumn,
          bookPublisher
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Kitap eklenemedi");
        return;
      }

      setMessage("Kitap başarıyla kaydedildi");

      // 🔑 KİLİT MANTIĞI
      if (!lockName) setBookName("");
      if (!lockAuthor) setBookAuthor("");
      if (!lockPage) setBookCountPage("");
      if (!lockLine) setBookLine("");
      if (!lockColumn) setBookColumn("");
      if (!lockPublisher) setBookPublisher("");

      // Barkod her zaman temiz
      setBookId("");
    } catch {
      setError("Sunucuya bağlanılamadı");
    }
  };

  const inputWithLock = (value, setValue, placeholder, lock, setLock) => (
    <div className="input-group mb-2">
      <input
        className="form-control"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <span className="input-group-text">
        <input
          type="checkbox"
          checked={lock}
          onChange={(e) => setLock(e.target.checked)}
          title="Kilit açılırsa submit sonrası alan temizlenir"
        />
      </span>
    </div>
  );

  return (
    <div className="container mt-4">
      <h3 className="text-center">Kitap Kayıt</h3>

      <form onSubmit={handleSubmit} className="mt-4">
        {inputWithLock(bookName, setBookName, "Kitap Adı", lockName, setLockName)}
        {inputWithLock(bookAuthor, setBookAuthor, "Yazar", lockAuthor, setLockAuthor)}

        <input
          className="form-control mb-2"
          placeholder="Barkod"
          value={bookId}
          onChange={(e) => setBookId(e.target.value)}
        />

        {inputWithLock(
          bookCountPage,
          setBookCountPage,
          "Sayfa Sayısı",
          lockPage,
          setLockPage
        )}

        {inputWithLock(bookLine, setBookLine, "Raf No", lockLine, setLockLine)}
        {inputWithLock(bookColumn, setBookColumn, "Blok", lockColumn, setLockColumn)}
        {inputWithLock(
          bookPublisher,
          setBookPublisher,
          "Yayınevi",
          lockPublisher,
          setLockPublisher
        )}

        <button className="btn btn-success w-100">Kaydet</button>

        {message && <div className="alert alert-success mt-3">{message}</div>}
        {error && <div className="alert alert-danger mt-3">{error}</div>}
      </form>
    </div>
  );
}

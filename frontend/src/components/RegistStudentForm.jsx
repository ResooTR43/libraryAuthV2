import { useState } from "react";

export default function RegistStudentForm() {
  const [studentName, setStudentName] = useState("");
  const [studentLastname, setStudentLastname] = useState("");
  const [studentSchoolNum, setStudentSchoolNum] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [studentLevel, setStudentLevel] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // 🔒 KİLİTLER (true = submit sonrası temizle)
  const [lockName, setLockName] = useState(false);
  const [lockLastname, setLockLastname] = useState(false);
  const [lockLevel, setLockLevel] = useState(false);
  const [lockClass, setLockClass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (
      !studentName ||
      !studentLastname ||
      !studentSchoolNum ||
      !studentClass ||
      !studentLevel
    ) {
      setError("Tüm alanlar zorunludur");
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          studentName,
          studentLastname,
          studentSchoolNum,
          studentClass,
          studentLevel
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Öğrenci eklenemedi");
        return;
      }

      setMessage("Öğrenci başarıyla kaydedildi");

      // 🔴 OKUL NUMARASI HER ZAMAN TEMİZLENSİN
      setStudentSchoolNum("");

      // 🔥 TERS KİLİT MANTIĞI
      if (!lockName) setStudentName("");
      if (!lockLastname) setStudentLastname("");
      if (!lockLevel) setStudentLevel("");
      if (!lockClass) setStudentClass("");

    } catch {
      setError("Sunucuya bağlanılamadı");
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="text-center">Öğrenci Kayıt</h3>

      <form onSubmit={handleSubmit} className="mt-4">

        {/* AD */}
        <div className="input-group mb-2">
          <input
            className="form-control"
            placeholder="Ad"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
          />
          <span className="input-group-text">
            <input
              type="checkbox"
              title="Kaydettikten sonra temizle"
              checked={lockName}
              onChange={(e) => setLockName(e.target.checked)}
            />
          </span>
        </div>

        {/* SOYAD */}
        <div className="input-group mb-2">
          <input
            className="form-control"
            placeholder="Soyad"
            value={studentLastname}
            onChange={(e) => setStudentLastname(e.target.value)}
          />
          <span className="input-group-text">
            <input
              type="checkbox"
              title="Kaydettikten sonra temizle"
              checked={lockLastname}
              onChange={(e) => setLockLastname(e.target.checked)}
            />
          </span>
        </div>

        {/* OKUL NO (HER ZAMAN TEMİZ) */}
        <input
          className="form-control mb-2"
          placeholder="Okul Numarası"
          value={studentSchoolNum}
          onChange={(e) => setStudentSchoolNum(e.target.value)}
        />

        {/* SINIF */}
        <div className="input-group mb-2">
          <input
            className="form-control"
            placeholder="Sınıf (örn: 10)"
            value={studentLevel}
            onChange={(e) => setStudentLevel(e.target.value)}
          />
          <span className="input-group-text">
            <input
              type="checkbox"
              title="Kaydettikten sonra temizle"
              checked={lockLevel}
              onChange={(e) => setLockLevel(e.target.checked)}
            />
          </span>
        </div>

        {/* ŞUBE */}
        <div className="input-group mb-2">
          <input
            className="form-control"
            placeholder="Şube (örn: A)"
            value={studentClass}
            onChange={(e) => setStudentClass(e.target.value)}
          />
          <span className="input-group-text">
            <input
              type="checkbox"
              title="Kaydettikten sonra temizle"
              checked={lockClass}
              onChange={(e) => setLockClass(e.target.checked)}
            />
          </span>
        </div>

        <button className="btn btn-success w-100">Kaydet</button>

        {message && <div className="alert alert-success mt-3">{message}</div>}
        {error && <div className="alert alert-danger mt-3">{error}</div>}
      </form>
    </div>
  );
}

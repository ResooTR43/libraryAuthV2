import { useState } from "react";

export default function LoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password })
      });

      const text = await res.text();
      //console.log("STATUS:", res.status);
      //console.log("RESPONSE:", text);

      const data = text ? JSON.parse(text) : {};

      if (!res.ok) {
        setError(data.message || "Giriş başarısız");
        return;
      }

      window.location.reload();
    } catch (err) {
      console.error(err);
      setError("Sunucuya bağlanılamadı");
    }

  };

  return (
    <div
  className="d-flex justify-content-center align-items-center"
  style={{
    width: "100vw",
    height: "100vh",
    overflow: "hidden"
  }}
>
  <div style={{ width: "360px" }}>
    <div className="card shadow-sm">
      <div className="card-body p-4">

        <div className="text-center mb-3">
          <img
            src="/assest/omercamlogo.png"
            alt="Logo"
            className="d-block mx-auto"
            style={{
              maxHeight: "256px",
              width: "auto",
              objectFit: "contain"
            }}
          />
        </div>

        <div className="text-center text-muted mb-4">
          <h3>ÖMER ÇAM AİHL</h3>
          Kütüphane Yönetim Sistemi
          <br />
          Personel Girişi
        </div>

        {error && (
          <div className="alert alert-danger py-2 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Kullanıcı Adı</label>
            <input type="username" className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>

          <div className="mb-3">
            <label className="form-label">Şifre</label>
            <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          <button className="btn btn-primary w-100">
            Giriş Yap
          </button>
        </form>

      </div>
    </div>
  </div>
</div>

  );
}

import { useEffect, useState } from "react";
import LoginForm from "../components/LoginForm";
import AdminButtons from "../components/AdminButtons";
import NavbarTemplait from "../components/NavbarTemplait";
import Statistics from "../components/Statistics";

export default function AdminPanelPage() {
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    // Sadece bir kere çalışacak ana kontrol
    fetch(`${import.meta.env.VITE_API_URL}/auth/me`, { credentials: "include" })
      .then(res => {
        if (!res.ok) throw new Error();
        setIsAuth(true);
        return fetch(`${import.meta.env.VITE_API_URL}/api/stats`, { credentials: "include" });
      })
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(() => setIsAuth(false))
      .finally(() => setLoading(false));
  }, []);

  // 1. Yükleme ekranı
  if (loading) return <div className="text-center p-5">Yükleniyor...</div>;

  // 2. Yetki yoksa Login
  if (!isAuth) return <LoginForm />;

  // 3. Yetki varsa Admin Paneli
  return (
    <>
      <NavbarTemplait />

      <div className="container mt-4">
        {/* Statistics bileşeni hata verirse sayfa beyaz kalmasın diye opsiyonel zincirleme */}
        <div className="container mt-4">
            {stats ? <Statistics stats={stats} /> : <p className="text-center">İstatistikler hazırlanıyor...</p>}
            <h2 className="className-mb-4 mt-1 text-center">Kütüphane Yönetim</h2>
            <AdminButtons onUpdate={() => {}} />

        </div>
      </div>
    </>
  );
}
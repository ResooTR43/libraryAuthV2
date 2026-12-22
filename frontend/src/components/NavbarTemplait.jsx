import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function NavbarTemplait() {
  const [user, setUser] = useState(null);

  // SESSION KİM?
  const whoIsSession = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
        credentials: "include"
      });

      if (!res.ok) {
        setUser(null);
        return;
      }

      const data = await res.json();
      setUser(data.isAuth ? data.user : null);
    } catch (err) {
      console.error("Auth check failed:", err);
      setUser(null);
    }
  };

  // LOGOUT
  const logoutSession = async () => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include"
      });
      window.location.reload();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  useEffect(() => {
    whoIsSession();
  }, []);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container-fluid">

        {/* LOGO + BAŞLIK */}
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <img
            src="/assest/omercamlogo.png"
            alt="Logo"
            width="60"
            height="60"
            className="me-2"
          />
          <span className="fw-bold">
            ÖMER ÇAM AİHL KÜTÜPHANE SİSTEMİ
          </span>
        </Link>

        {/* SOL MENÜ */}
        <ul className="navbar-nav me-auto">
          <li className="nav-item">
            <Link className="nav-link" to="/">
              Anamenü
            </Link>
          </li>
        </ul>

        {/* SAĞ MENÜ */}
        <ul className="navbar-nav align-items-center">

          <img
            src="/assest/boy.png"
            alt="User"
            width="45"
            height="45"
            className="me-2"
          />

          <li className="nav-item dropdown me-3">
            <a
              className="nav-link dropdown-toggle fs-5"
              href="#"
              id="accountDropdown"
              role="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              {user?.username || "Misafir"}
            </a>

            <ul
              className="dropdown-menu dropdown-menu-end"
              aria-labelledby="accountDropdown"
            >
              {user ? (
                <>
                  <li>
                    <Link className="dropdown-item" to="/profil">
                      Profil
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button
                      className="dropdown-item text-danger"
                      onClick={logoutSession}
                    >
                      Çıkış Yap
                    </button>
                  </li>
                </>
              ) : (
                <li>
                  <Link className="dropdown-item" to="/">
                    Giriş Yap
                  </Link>
                </li>
              )}
            </ul>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default NavbarTemplait;

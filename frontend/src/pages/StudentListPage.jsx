import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import StudentList from "../components/StudentList";
import NavbarTemplait from "../components/NavbarTemplait";

export default function StudentListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const search = searchParams.get("search") || "";

  const [searchInput, setSearchInput] = useState(search);
  const [meta, setMeta] = useState({ totalPages: 1 });

  // ✅ URL → INPUT senkronizasyonu
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // ✅ DEBOUNCE + LOOP KORUMASI
  useEffect(() => {
    if (searchInput === search) return;

    const timer = setTimeout(() => {
      setSearchParams({ page: 1, search: searchInput });
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, search, setSearchParams]);

  return (
    <>
      <NavbarTemplait />

      <div className="container mt-3">
        <input
          className="form-control"
          placeholder="Ad, soyad veya okul numarası..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
      </div>

      <StudentList page={page} search={search} onMeta={setMeta} />

      {/* PAGINATION */}
      <nav className="mt-4">
        <ul className="pagination justify-content-center">
          {/* ÖNCEKİ */}
          <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
            <Link
              className="page-link"
              to={`?page=${page - 1}&search=${search}`}
            >
              Önceki
            </Link>
          </li>

          {/* SAYFALAR */}
          {Array.from({ length: meta.totalPages }, (_, i) => {
            const p = i + 1;
            return (
              <li
                key={p}
                className={`page-item ${p === page ? "active" : ""}`}
              >
                <Link
                  className="page-link"
                  to={`?page=${p}&search=${search}`}
                >
                  {p}
                </Link>
              </li>
            );
          })}

          {/* SONRAKİ */}
          <li
            className={`page-item ${
              page === meta.totalPages ? "enabled" : ""
            }`}
          >
            <Link
              className="page-link"
              to={`?page=${page + 1}&search=${search}`}
            >
              Sonraki
            </Link>
          </li>
        </ul>
      </nav>
    </>
  );
}

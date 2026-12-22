import { useSearchParams, Link } from "react-router-dom";
import { useState } from "react";
import BookList from "../components/BookList";
import NavbarTemplait from "../components/NavbarTemplait";

export default function BookListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [meta, setMeta] = useState({ totalPages: 1 });

  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const search = searchParams.get("search") || "";

  return (
    <>
      <NavbarTemplait />

      <div className="container mt-3">
        <input
          className="form-control"
          placeholder="Kitap adı, yazar, yayınevi..."
          value={search}
          onChange={(e) =>
            setSearchParams({ page: 1, search: e.target.value })
          }
        />
      </div>

      <BookList
        page={page}
        search={search}
        onMeta={setMeta}
      />

      {/* PAGINATION */}
      <nav className="mt-4">
        <ul className="pagination justify-content-center">

          <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
            <Link className="page-link" to={`?page=${page - 1}&search=${search}`}>
              Önceki
            </Link>
          </li>
          

          {[...Array(meta.totalPages)].map((_, i) => {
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
                  {page}
                </Link>
              </li>
            );
          })}
          

          <li className={`page-item enabled`}>
            <Link className="page-link" to={`?page=${page + 1}&search=${search}`}>
              Sonraki
            </Link>
          </li>

        </ul>
      </nav>
    </>
  );
}

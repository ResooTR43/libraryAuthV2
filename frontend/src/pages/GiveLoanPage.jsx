import { useSearchParams, Link } from "react-router-dom";
import { useState } from "react";
import BookList from "../components/BookList";
import NavbarTemplait from "../components/NavbarTemplait";
import GiveLoanForm from "../components/GiveLoanForm";

export default function GiveLoanPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [meta, setMeta] = useState({ totalPages: 1 });

  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const search = searchParams.get("search") || "";

  return (
    <>
        <NavbarTemplait />
        <GiveLoanForm />
    </>
  );
}

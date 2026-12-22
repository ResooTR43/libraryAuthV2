import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import NavbarTemplait from "./components/NavbarTemplait";
import Home from "./pages/Home.jsx";
import BookListPage from "./pages/BookListPage.jsx";
import StudentListPage from "./pages/StudentListPage.jsx";
import GiveLoanPage from "./pages/GiveLoanPage.jsx";
import RegistStudentPage from "./pages/RegistStudentPage.jsx";
import RegistBookPage from "./pages/RegistBookPage.jsx";
import TakeLoanOrExtendPage from "./pages/TakeLoanPage.jsx";
import LoanersListPage from "./pages/LoanersListPage.jsx";
import AdminPanelPage from "./pages/AdminPanelPage.jsx";
import ReviseOrDeletePage from "./pages/ReviseOrDeletePage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/bookspage" element={<BookListPage />} />
        <Route path="/studentspage" element={<StudentListPage />} />
        <Route path="/giveloan" element={<GiveLoanPage/>} />
        <Route path="/registstudent" element={<RegistStudentPage/>} />
        <Route path="/registbook" element={<RegistBookPage />} />
        <Route path="/takeloan" element={<TakeLoanOrExtendPage />} />
        <Route path="/loaners" element={<LoanersListPage />} />
        <Route path="/adminpanel" element={<AdminPanelPage />} />
        <Route path="/editbook" element={<ReviseOrDeletePage />} />


      </Routes>
    </BrowserRouter>
  );
}

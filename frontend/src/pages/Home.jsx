import { useEffect, useState } from "react";
import LoginForm from "../components/LoginForm";
import MainButtons from "../components/MainButtons";
import NavbarTemplait from "../components/NavbarTemplait";

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
      credentials: "include"
    })
      .then(res => {
        if (!res.ok) throw new Error("Auth yok");
        return res.json();
      })
      .then(() => {
        setIsAuth(true);
      })
      .catch(() => {
        setIsAuth(false);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div>Yükleniyor...</div>;
  }

  return (
    <>

      {isAuth ? (
        <>
          <NavbarTemplait/>
          <MainButtons/>
        </>
        
      ) : (
        <>  
          <LoginForm/>
        </>
      )}
      
    </>
  );
}

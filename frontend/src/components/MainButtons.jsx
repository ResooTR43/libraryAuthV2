function MainButtons(){
    return(
        <div>
            {/* ANA MENÜ */}
      <div className="container-fluid mt-5">
        <h1 className="mb-4 mt-1 text-center">Ana Menü</h1>

        <div className="row g-4">
          {/* ÖĞRENCİ KAYIT */}
          <div className="col-md-6">
            <div className="card h-100">
              <div className="card-body d-flex flex-column">
                <h5 className="card-title text-center">Öğrenci Kayıt</h5>
                <p className="card-text text-center">Yeni öğrenci ekleme işlemleri</p>
                <a href="registstudent" className="btn btn-primary mt-auto">
                  Git
                </a>
              </div>
            </div>
          </div>

          {/* ÖĞRENCİ LİSTESİ */}
          <div className="col-md-6">
            <div className="card h-100">
              <div className="card-body d-flex flex-column">
                <h5 className="card-title text-center">Öğrenci Listesi</h5>
                <p className="card-text text-center">Kayıtlı öğrencileri görüntüle</p>
                <a href="studentspage" className="btn btn-primary mt-auto">
                  Git
                </a>
              </div>
            </div>
          </div>

          {/* KİTAP KAYIT */}
          <div className="col-md-6">
            <div className="card h-100">
              <div className="card-body d-flex flex-column">
                <h5 className="card-title text-center">Kitap Kayıt</h5>
                <p className="card-text text-center">Yeni kitap ekleme işlemleri</p>
                <a href="registbook" className="btn btn-success mt-auto">
                  Git
                </a>
              </div>
            </div>
          </div>

          {/* KİTAP LİSTESİ */}
          <div className="col-md-6">
            <div className="card h-100">
              <div className="card-body d-flex flex-column">
                <h5 className="card-title text-center">Kitap Listesi</h5>
                <p className="card-text text-center">Kütüphanedeki tüm kitaplar</p>
                <a href="bookspage" className="btn btn-success mt-auto">
                  Git
                </a>
              </div>
            </div>
          </div>

          {/* ÖDÜNÇ VER */}
          <div className="col-md-6">
            <div className="card h-100">
              <div className="card-body d-flex flex-column">
                <h5 className="card-title text-center">Kitap Ödünç Ver</h5>
                <p className="card-text text-center">Öğrenciye kitap ödünç verme</p>
                <a href="giveloan" className="btn btn-warning mt-auto">
                  Git
                </a>
              </div>
            </div>
          </div>

          {/* TESLİM AL VEYA SÜRE UZAT */}
          <div className="col-md-6">
            <div className="card h-100">
              <div className="card-body d-flex flex-column">
                <h5 className="card-title text-center">Kitap Teslim Al/Süre Uzat</h5>
                <p className="card-text text-center">Ödünç verilen kitabı iade alırsınız veya süresini uzatırsınız</p>
                <a href="takeloan" className="btn btn-warning mt-auto">
                  Git
                </a>
              </div>
            </div>
          </div>

          {/* Emanetçi Listesi */}
          <div className="col-md-12">
            <div className="card h-100">
              <div className="card-body d-flex flex-column">
                <h5 className="card-title text-center">Emanetçi Listesi </h5>
                <p className="card-text text-center">Emanetçi Listesini gösterir</p>
                <a href="loaners" className="btn btn-danger mt-auto">
                  Git
                </a>
              </div>
            </div>
          </div>

          {/*Admin Paneli*/}
          <div className="col-md-12">
            <div className="card h-100">
              <div className="card-body d-flex flex-column">
                <h5 className="card-title text-center">Admin Paneli </h5>
                <p className="card-text text-center">Admin Panelini gösterir</p>
                <a href="adminpanel" className="btn btn-danger mt-auto">
                  Git
                </a>
              </div>
            </div>
          </div>          
        </div>
      </div>
        </div>
    )
}
export default MainButtons;
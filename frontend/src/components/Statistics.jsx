import React from 'react';

const Statistics = ({ stats }) => {
  if (!stats) return null;

  // image_a49ba4.png dosyasındaki JSON anahtarlarına göre dizileri alıyoruz
  const books = stats.top10Books || [];
  const classes = stats.top5Classes || [];
  // Çubukların genişliği için en yüksek kitap sayısını bul
  const maxBookCount = books.length > 0 ? Math.max(...books.map(b => b.count || 0)) : 1;

  return (
    <div className="container mt-4 mb-5">
      <h1 className="className-mb-4 mt-1 text-center">Admin Paneli</h1>
      <h2 className="className-mb-4 mt-1 text-center">İstatistikler</h2>
      <div className="row">
        {/* Sol Sütun: Özet Kartları */}
        <div className="col-md-4">
          <div className="card shadow-sm border-0 bg-primary text-white p-4 mb-3 rounded-lg text-center">
            <h6 className="small font-weight-bold mb-3 opacity-75">🏆 YILIN OKURU</h6>
            <h3 className="mb-0">{stats.topReaderYear?.studentName || "Veri Yok"}</h3>
            <div className="mt-2"><span className="badge badge-light">{stats.topReaderYear?.count || 0} Kitap</span></div>
          </div>

          <div className="card shadow-sm border-0 bg-success text-white p-4 mb-3 rounded-lg text-center">
            <h6 className="small font-weight-bold mb-3 opacity-75">📅 AYIN OKURU</h6>
            <h3 className="mb-0">{stats.topReaderMonth?.studentName || "Veri Yok"}</h3>
            <div className="mt-2"><span className="badge badge-light">{stats.topReaderMonth?.count || 0} Kitap</span></div>
          </div>
        </div>

        {/* Sağ Sütun: Kitap Bar Grafiği */}
        <div className="col-md-8">
          <div className="card shadow-sm border-0 p-4 rounded-lg bg-white" style={{ minHeight: '312px' }}>
            <h6 className="font-weight-bold mb-4 text-secondary">📚 En Çok Okunan Kitaplar (Top 5)</h6>
            
            {books.length > 0 ? books.slice(0, 5).map((book, index) => (
              <div key={index} className="mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <span className="small font-weight-bold">{book.bookName}</span>
                  <span className="small text-muted">{book.count} Adet</span>
                </div>
                <div className="progress" style={{ height: '10px', borderRadius: '5px', backgroundColor: '#f0f0f0' }}>
                  <div 
                    className="progress-bar bg-warning shadow-sm" 
                    role="progressbar" 
                    style={{ 
                      width: `${(book.count / maxBookCount) * 100}%`,
                      transition: 'width 1s ease'
                    }}
                  ></div>
                </div>
              </div>
            )) : <p className="text-muted text-center mt-5">Henüz kitap verisi bulunamadı.</p>}
          </div>
        </div>
      </div>
      
      {/* Alt Satır: Sınıf Dağılımı 
      <div className="row mt-3">
        <div className="col-12">
          <div className="card shadow-sm border-0 p-4 rounded-lg bg-white">
            <h6 className="font-weight-bold mb-3 text-secondary">🎓 Sınıf Bazlı İşlem Dağılımı</h6>
            <div className="d-flex flex-wrap gap-3">
              {classes.length > 0 ? classes.map((c, index) => (
                <div key={index} className="px-3 py-2 mr-2 mb-2 border rounded shadow-sm bg-light d-inline-block">
                  <span className="badge badge-info mr-2 text-dark">{c.studentLevel}</span>
                  <span className="small font-weight-bold text-dark">{c.count} İşlem</span>
                </div>
              )) : <p className="text-muted">Sınıf verisi bulunamadı.</p>}
            </div>
          </div>
        </div>
      </div>*/}
    </div>
  );
};

export default Statistics;
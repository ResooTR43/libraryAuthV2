import React from 'react';

function AdminButtons({ onUpdate }) {
    return (
        <div className="container-fluid mt-5">

            <div className="row g-4">

                <div className="col-md-6">
                    <div className="card h-100">
                        <div className="card-body d-flex flex-column">
                            <h5 className="card-title text-center">Kitap Sil yada Düzenle</h5>
                            <p className="card-text text-center">Mevcut Kitabı Silme/Düzenleme İşlemleri</p>
                            <a href="editbook" className="btn btn-primary mt-auto">Git</a>
                        </div>
                    </div>
                </div>

                {/* ÖĞRENCİ SINIF GÜNCELLEME (TOPLU) */}
                <div className="col-md-6">
                    <div className="card h-100">
                        <div className="card-body d-flex flex-column">
                            <h5 className="card-title text-center">Öğrenci Sınıf Güncelleme (Toplu)</h5>
                            <p className="card-text text-center">
                                Öğrencilerin sınıf dönemlerini bir arttırır, 12. Sınıfları Mezun olarak gösterir ve Okul numaralarının başına içerisinde bulunulan yıl + okul numarası olarak günceller. Bu işlem geri alınamaz. Bu sebeple öncesinde yedek alınması gerekir.
                            </p>

                            {/* Butonları saran div */}
                            <div className="d-flex gap-2 mt-auto">
                                <button 
                                    onClick={onUpdate} 
                                    className="btn btn-success flex-fill"
                                >
                                    Arttır
                                </button>
                                <button 
                                    onClick={() => alert("Azaltma özelliği henüz eklenmedi.")} 
                                    className="btn btn-danger flex-fill"
                                    disabled
                                >
                                    Azalt
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminButtons;
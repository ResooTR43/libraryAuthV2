const express = require("express");
const session = require("express-session");
const cors = require("cors");
const bcrypt = require("bcrypt");
const db = require("./db");
require("dotenv").config();
const XLSX = require('xlsx');
const crypto = require('crypto');
 
//const { use } = require("react");

const app = express();

app.use(cors({
  origin: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  name: "library.sid",
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 8,
    sameSite: "lax",
    secure: false
  }
}));

app.get("/", (req, res) => {
  res.send("Server çalışıyor ");
});



setInterval(() => {
    db.query('SELECT 1', (err) => {
        if (err) {
            console.error('MySQL Keep-alive hatası:', err);
        } else {
            console.log('MySQL bağlantısı tazelendi (Keep-alive).');
        }
    });
}, 3600000); // 3,600,000 ms = 1 saat




//SESSION USER LOGIN
app.post("/auth/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Eksik bilgi" });
  }

  const sql = `
    SELECT * FROM stafftable
    WHERE staffUsername = ? AND isActive = 1
    LIMIT 1
  `;

  db.query(sql, [username], async (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "DB hata" + err});
    }

    if (rows.length === 0) {
      return res.status(401).json({ message: "Kullanıcı bulunamadı" });
    }

    const user = rows[0];
    const storedHash = user.staffPassword;
    const isBcryptHash = /^\$2[aby]\$/.test(storedHash);

    let passwordMatches;

    if (isBcryptHash) {
      passwordMatches = await bcrypt.compare(password, storedHash);
    } else {
      // Eski SHA1 hash'ler için geriye dönük uyumluluk
      const hashedInputPassword = crypto.createHash('sha1').update(password).digest('hex');
      passwordMatches = hashedInputPassword === storedHash;

      if (passwordMatches) {
        // Doğrulama başarılı: hash'i kalıcı olarak bcrypt'e taşı
        const newHash = await bcrypt.hash(password, 10);
        db.query(
          "UPDATE stafftable SET staffPassword = ? WHERE staffId = ?",
          [newHash, user.staffId],
          (updateErr) => {
            if (updateErr) {
              console.error("Parola bcrypt'e taşınamadı:", updateErr);
            }
          }
        );
      }
    }

    if (!passwordMatches) {
      return res.status(401).json({ message: "Şifre hatalı" });
    }

    req.session.user = {
      id: user.staffId,
      username: user.staffUsername,
      role: user.staffRole
    };

    res.json({
      message: "Giriş başarılı",
      user: req.session.user
    });
  });
});



//SESSION USER LOGOUT ENDPOINT
app.post("/auth/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("library.sid");
    res.json({ message: "Çıkış yapıldı" });
  });
});

//SESSION ADMIN CONTROL
function requireAdmin(req, res, next) {

  if (!req.session.user) {
    return res.status(401).json({ message: "Giriş gerekli1" });
  }

  if (req.session.user.role !== "admin") {
    return res.status(403).json({
      message: "Yetkisiz, Minimum Gereklilik: Yönetici"
    });
  }

  next();
}


//SESSION STAFF CONTROL
function requireStaff(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ message: "Giriş gerekli2" });
  }

  if (
    req.session.user.role !== "staff" &&
    req.session.user.role !== "admin"
  ) {
    return res.status(403).json({
      message: "Yetkisiz, Minimum Gereklilik: Yetkili"
    });
  }

  next();
}

//SESSION WHO IS USER
app.get("/auth/me", (req, res) => {

  if (!req.session.user) {
    return res.status(401).json({ isAuth: false });
  }

  res.json({
    isAuth: true,
    user: req.session.user
  });
});




// KİTAPLARI LİSTELE
app.get("/books", requireStaff, (req, res) => {

  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = 30;
  const search = req.query.search || "";

  let whereSql = "";
  let params = [];

  if (search) {
    whereSql = `
      WHERE bookName LIKE ?
         OR bookAuthor LIKE ?
         OR bookPublisher LIKE ?
    `;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  const offset = (page - 1) * limit;

  const dataSql = `
    SELECT *
    FROM bookTable
    ${whereSql}
    ORDER BY bookName COLLATE utf8mb4_turkish_ci
    LIMIT ? OFFSET ?
  `;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM bookTable
    ${whereSql}
  `;

  // önce COUNT
  db.query(countSql, params, (err, countResult) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "DB Hatası" });
    }

    const total = countResult[0].total;
    const totalPages = Math.max(Math.ceil(total / limit), 1);

    // sonra DATA
    db.query(
      dataSql,
      [...params, limit, offset],
      (err2, books) => {
        if (err2) {
          console.error(err2);
          return res.status(500).json({ message: "DB Hatası" });
        }

        res.json({
          books,
          currentPage: page,
          totalPages,
          totalRecords: total
        });
      }
    );
  });
});










// KİTAP KAYDET

app.post("/books", requireStaff, (req, res) => {
  const { bookName, bookAuthor, bookId, bookCountPage, bookLine, bookColumn, bookPublisher} = req.body;

  if (!bookName || !bookAuthor || !bookId || !bookCountPage|| !bookLine || !bookColumn || !bookPublisher) {
    return res.status(400).json({ message: "Eksik bilgi" });
  }

  const sql = `
    INSERT INTO bookTable (bookName, bookAuthor, bookId, bookCountPage, bookLine, bookColumn, bookPublisher, bookStatus)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0)
  `;

  db.query(sql, [bookName, bookAuthor, bookId, bookCountPage, bookLine, bookColumn, bookPublisher], (err) => {
    if (err) {
      console.error(err); // 🔴 BU ÇOK ÖNEMLİ
      return res.status(500).json({
        message: "DB Hatası",
        error: err.sqlMessage
      });
    }


    res.json({ message: "Kitap başarıyla eklendi" });
  });
});

// ÖĞRENCİLERİ LİSTELE
app.get("/students", requireStaff, (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 30;
  const search = req.query.search || "";

  const offset = (page - 1) * limit;

  let whereSql = "";
  let params = [];

  if (search) {
    whereSql = `
      WHERE studentName LIKE ?
         OR studentLastName LIKE ?
         OR studentSchoolNum LIKE ?
    `;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  const dataSql = `
    SELECT *
    FROM studentTable
    ${whereSql}
    ORDER BY studentName
    LIMIT ? OFFSET ?
  `;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM studentTable
    ${whereSql}
  `;

  db.query(countSql, params, (err, countResult) => {
    if (err) return res.status(500).json(err);

    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);

    db.query(
      dataSql,
      [...params, limit, offset],
      (err2, students) => {
        if (err2) return res.status(500).json(err2);

        res.json({
          students,
          currentPage: page,
          totalPages,
          totalRecords: total
        });
      }
    );
  });
});



// ÖĞRENCİ KAYDET
app.post("/students", requireStaff, (req, res) => {
  const {
    studentName,
    studentLastname,
    studentSchoolNum,
    studentClass,
    studentLevel
  } = req.body;

  if (
    !studentName ||
    !studentLastname ||
    !studentSchoolNum ||
    !studentClass ||
    !studentLevel
  ) {
    return res.status(400).json({ message: "Tüm alanlar zorunludur" });
  }

  // Okul numarası kontrolü
  const checkSql = `
    SELECT studentSchoolNum
    FROM studentTable
    WHERE studentSchoolNum = ? 
  `;

  db.query(checkSql, [studentSchoolNum], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "DB Hatası" });
    }

    if (rows.length > 0) {
      return res
        .status(400)
        .json({ message: "Bu okul numarası zaten kayıtlı" });
    }

    const insertSql = `
      INSERT INTO studentTable
      (
        studentName,
        studentLastname,
        studentSchoolNum,
        studentClass,
        studentLevel,
        isTookBook
      )
      VALUES (?, ?, ?, ?, ?, 0)
    `;

    db.query(
      insertSql,
      [
        studentName,
        studentLastname,
        studentSchoolNum,
        studentClass,
        studentLevel
      ],
      (err2) => {
        if (err2) {
          return res.status(500).json({
            message: "Öğrenci kaydedilemedi " + err2.sqlMessage,
            error: err2.sqlMessage
          });
        }

        res.json({ message: "Öğrenci başarıyla kaydedildi" });
      }
    );
  });
});

//ÖĞRENCİNİN AKTİF KİTABININ GETİRİR  
app.get("/loans/active/:schoolNum", requireStaff, (req, res) => {
  const { schoolNum } = req.params;

  const sql = `
    SELECT *
    FROM loantable WHERE studentNumByTaken = ? AND returnDate = 0
  `;

  db.query(sql, [schoolNum], (err, rows) => {
    if (err) return res.status(500).json({ message: "DB hata" });
    if (rows.length === 0) {
      return res.status(404).json({ message: "Aktif kitap yok" });
    }

    res.json(rows[0]);
  });
});

  //EMANETÇİLER TABLOSU
app.get("/loaners", requireStaff, (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 30;
  const search = req.query.search || "";
  const offset = (page - 1) * limit;

  let whereSql = "WHERE l.returnDate = 0";
  let params = [];

  if (search) {
    whereSql = `
      WHERE l.returnDate = 0 AND (
        s.studentName LIKE ?
        OR s.studentLastName LIKE ?
        OR s.studentSchoolNum LIKE ?
        OR b.bookName LIKE ?
      )
    `;
    params.push(
      `%${search}%`,
      `%${search}%`,
      `%${search}%`,
      `%${search}%`
    );
  }

  const dataSql = `
    SELECT
        l.loanId,
        l.studentNumByTaken AS schoolNum,
        s.studentName,
        s.studentLastName,
        s.studentLevel,
        s.studentClass,
        b.bookId,
        b.bookName,
        b.bookCountPage,
        b.bookAuthor,
        b.bookPublisher,
        b.bookLine,
        b.bookColumn,
        l.loanDate
    FROM loanTable l
    JOIN studentTable s ON s.studentSchoolNum = l.studentNumByTaken
    JOIN bookTable b ON b.bookId = l.tookenBookId
    ${whereSql}
    ORDER BY s.studentName
    LIMIT ? OFFSET ?
  `;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM loanTable l
    JOIN studentTable s ON s.studentSchoolNum = l.studentNumByTaken
    JOIN bookTable b ON b.bookId = l.tookenBookId
    ${whereSql}
  `;

  db.query(countSql, params, (err, countResult) => {
    if (err) return res.status(500).json(err);

    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);

    db.query(
      dataSql,
      [...params, limit, offset],
      (err2, students) => {
        if (err2) return res.status(500).json(err2);

        res.json({
          students,
          currentPage: page,
          totalPages,
          totalRecords: total
        });
      }
    );
  });
});



app.get("/loaners/export", requireAdmin, (req, res) => {
  try {
    const sql = `
      SELECT
        s.studentName,
        s.studentLastName,
        l.studentNumByTaken AS schoolNum,
        s.studentLevel,
        s.studentClass,
        b.bookId,
        b.bookName,
        b.bookAuthor,
        b.bookPublisher,
        l.loanDate
      FROM loanTable l
      JOIN studentTable s ON s.studentSchoolNum = l.studentNumByTaken
      JOIN bookTable b ON b.bookId = l.tookenBookId
      WHERE l.returnDate = 0
      ORDER BY s.studentName
    `;

    db.query(sql, (err, rows) => {
      if (err) {
        console.error("DB ERROR:", err);
        return res.status(500).json({ message: "DB error" });
      }

      if (!rows || rows.length === 0) {
        return res.status(404).json({ message: "Veri yok" });
      }

      const now = Math.floor(Date.now() / 1000);

      const data = rows.map((r) => {
        const mustReturnDateUnix = r.loanDate + (process.env.GiveLoanDay * 86400);
        const mustReturnDate = new Date(
          mustReturnDateUnix * 1000
        ).toLocaleString("tr-TR");

        const isLate = now > mustReturnDateUnix;

        return {
          "Emanetçinin Adı": r.studentName,
          "Emanetçinin Soyadı": r.studentLastName,
          "Emanetçinin Okul No": r.schoolNum,
          "Emanetçinin Sınıfı": `${r.studentLevel}/${r.studentClass}`,
          "Kitabın Adı": r.bookName,
          "Kitabın Yazarı": r.bookAuthor,
          "Kitabın Barkodu": r.bookId,
          "Kitabın Yayınevi": r.bookPublisher,
          "Emanet Tarihi": new Date(r.loanDate * 1000).toLocaleString("tr-TR"),
          "Teslim Tarihi": isLate
            ? `${mustReturnDate} (Gecikti)`
            : `${mustReturnDate} (Süresi Var)`
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Emanetler");

      const buffer = XLSX.write(workbook, {
        type: "buffer",
        bookType: "xlsx",
      });

      res.setHeader(
        "Content-Disposition",
        "attachment; filename=emanet_listesi"+new Date(now * 1000).toLocaleDateString("tr-TR")+".xlsx"
      );
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );

      res.end(buffer);
    });
  } catch (e) {
    console.error("EXCEL ERROR:", e);
    res.status(500).json({ message: "Excel oluşturulamadı" });
  }
});




//KİTAPSORGU
app.get("/book/:bookid", requireStaff, (req, res) => {
  const { bookid } = req.params;

  const sql = `
    SELECT *
    FROM booktable WHERE bookid = ?
  `;

  db.query(sql, [bookid], (err, rows) => {
    if (err) return res.status(500).json({ message: "DB hata" });
    if (rows.length === 0) {
      return res.status(404).json({ message: "Aktif kitap yok" });
    }
    res.json(rows[0]);
  });
});

//ÖĞRENCİ SORGU
app.get("/student/:schoolNum", requireStaff, (req, res) => {
  const { schoolNum } = req.params;

  const sql = `
    SELECT *
    FROM studenttable WHERE studentSchoolNum = ?
  `;

  db.query(sql, [schoolNum], (err, rows) => {
    if (err) return res.status(500).json({ message: "DB hata: "+err });
    if (rows.length === 0) {
      return res.status(404).json({ message: "Aktif Öğrenci yok" });
    }
    res.json(rows[0]);
  });
});





// TESLİM AL (Düzeltilmiş Callback Versiyonu)
app.post("/loans/return", requireStaff, (req, res) => {
  const { loanId, bookId, schoolNum } = req.body;

  if (!loanId || !bookId || !schoolNum) {
    return res.status(400).json({ message: "Eksik bilgi: loanId, bookId veya schoolNum eksik" });
  }

  const now = Math.floor(Date.now() / 1000);

  db.beginTransaction(err => {
    if (err) {
      return res.status(500).json({ message: "Transaction başlatılamadı" });
    }

    // 1️⃣ Aktif loan'u kapat
    db.query(
      "UPDATE loantable SET returnDate = ? WHERE loanId = ? AND returnDate = 0",
      [now, loanId],
      (err, result) => {
        if (err || result.affectedRows === 0) {
          return db.rollback(() => {
            res.status(400).json({ message: "Aktif loan bulunamadı veya hata oluştu" });
          });
        }

        // 2️⃣ Öğrenciyi müsait yap
        db.query(
          "UPDATE studenttable SET isTookBook = 0 WHERE studentSchoolNum = ?",
          [schoolNum],
          (err) => {
            if (err) {
              return db.rollback(() => {
                res.status(500).json({ message: "Öğrenci güncellenemedi" });
              });
            }

            // 3️⃣ Kitabı tekrar müsait yap
            db.query(
              "UPDATE booktable SET bookStatus = 0 WHERE bookId = ?",
              [bookId],
              (err) => {
                if (err) {
                  return db.rollback(() => {
                    res.status(500).json({ message: "Kitap güncellenemedi" });
                  });
                }

                // 🔥 EN ÖNEMLİ KISIM: Tüm sorgular bitti, şimdi onayla
                db.commit((err) => {
                  if (err) {
                    return db.rollback(() => {
                      res.status(500).json({ message: "Commit hatası" });
                    });
                  }
                  // Her şey başarılı!
                  res.json({ message: "Kitap başarıyla teslim alındı" });
                });
              }
            );
          }
        );
      }
    );
  });
});

app.get("/api/books/search/:barcode", requireStaff, (req, res) => {
    const barcode = req.params.barcode;
    const query = `
        SELECT b.*, l.loanId 
        FROM bookTable b 
        LEFT JOIN loanTable l ON b.bookId = l.tookenBookId AND l.returnDate IS NULL
        WHERE b.bookId = ?`;

    db.query(query, [barcode], (err, results) => {
        if (err) return res.status(500).json({ error: "Sorgu hatası"});
        if (results.length === 0) return res.status(404).json({ error: "Kitap bulunamadı + " + results});
        res.json(results[0]);
    });
});

app.post("/api/books/update/:id", requireStaff, (req, res) => {
    const { bookName, bookAuthor, bookCountPage, bookLine, bookColumn, bookPublisher } = req.body;
    const query = "UPDATE bookTable SET bookName=?, bookAuthor=?, bookCountPage=?, bookLine=?, bookColumn=?, bookPublisher=? WHERE bookId=?";

    db.query(query, [bookName, bookAuthor, bookCountPage, bookLine, bookColumn, bookPublisher, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: "Güncelleme hatası" });
        res.json({ message: "Kitap güncellendi" });
    });
});

app.delete("/api/books/delete/:id", requireStaff, (req, res) => {
    db.query("DELETE FROM bookTable WHERE bookId = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: "Silme hatası" });
        res.json({ message: "Kitap silindi" });
    });
});



// KİTAP ÖDÜNÇ VER (UNIX TIME)
app.post("/giveloan", requireStaff, (req, res) => {
  const { studentSchoolNum, bookId } = req.body;
  const now = Math.floor(Date.now() / 1000);

  // 1️⃣ Öğrenci kontrolü
  const studentSql = `
    SELECT isTookBook
    FROM studentTable
    WHERE studentSchoolNum = ?
  `;

  db.query(studentSql, [studentSchoolNum], (err, students) => {
    if (err) return res.status(500).json(err);
    if (students.length === 0) {
      return res.status(404).json({ message: "Öğrenci bulunamadı" });
    }

    if (students[0].isTookBook == "1") {
      return res
        .status(400)
        .json({ message: "Bu öğrencinin zaten bir kitabı var" });
    }

    // 2️⃣ Kitap müsait mi?
    const bookSql = `
      SELECT bookStatus
      FROM bookTable
      WHERE bookId = ?
    `;

    db.query(bookSql, [bookId], (err2, books) => {
      if (err2) return res.status(500).json(err2);
      if (books.length === 0) {
        return res.status(404).json({ message: "Kitap bulunamadı" });
      }

      if (books[0].bookStatus == "1") {
        return res
          .status(400)
          .json({ message: "Bu kitap şu anda ödünçte" });
      }

      // 3️⃣ loanTable'a ekle
      const loanSql = `
        INSERT INTO loanTable (studentNumByTaken, tookenBookId, loanDate)
        VALUES (?, ?, ?)
      `;

      db.query(loanSql, [studentSchoolNum, bookId, now], (err3) => {
        if (err3) return res.status(500).json(err3);

        // 4️⃣ Öğrenci güncelle
        const updateStudentSql = `
          UPDATE studentTable
          SET isTookBook = "1"
          WHERE studentSchoolNum = ?
        `;

        db.query(updateStudentSql, [studentSchoolNum], (err4) => {
          if (err4) return res.status(500).json(err4);

          // 5️⃣ Kitap güncelle
          const updateBookSql = `
            UPDATE bookTable
            SET bookStatus = "1"
            WHERE bookId = ?
          `;

          db.query(updateBookSql, [bookId], (err5) => {
            if (err5) return res.status(500).json(err5);

            res.json({
              message: "Kitap başarıyla ödünç verildi",
              loanDate: now
            });
          });
        });
      });
    });
  });
});


// KİTAP İADE ET (UNIX TIME)
app.post("/returns", requireStaff, (req, res) => {
  const { bookId } = req.body;
  const now = Math.floor(Date.now() / 1000);

  // 1️⃣ Aktif loan var mı?
  const activeLoanSql = `
    SELECT studentSchoolNum
    FROM loanTable
    WHERE bookId = ? AND returnDate IS NULL
  `;

  db.query(activeLoanSql, [bookId], (err, loans) => {
    if (err) return res.status(500).json(err);

    if (loans.length === 0) {
      return res
        .status(400)
        .json({ message: "Bu kitap zaten iade edilmiş veya ödünçte değil" });
    }

    const studentSchoolNum = loans[0].studentSchoolNum;

    // 2️⃣ loanTable güncelle
    const returnLoanSql = `
      UPDATE loanTable
      SET returnDate = ?
      WHERE bookId = ? AND returnDate IS NULL
    `;

    db.query(returnLoanSql, [now, bookId], (err2) => {
      if (err2) return res.status(500).json(err2);

      // 3️⃣ Öğrenci güncelle
      const updateStudentSql = `
        UPDATE studentTable
        SET isTookBook = 0
        WHERE studentSchoolNum = ?
      `;

      db.query(updateStudentSql, [studentSchoolNum], (err3) => {
        if (err3) return res.status(500).json(err3);

        // 4️⃣ Kitap güncelle
        const updateBookSql = `
          UPDATE bookTable
          SET bookStatus = 0
          WHERE bookId = ?
        `;

        db.query(updateBookSql, [bookId], (err4) => {
          if (err4) return res.status(500).json(err4);

          res.json({
            message: "Kitap başarıyla iade edildi",
            returnDate: now
          });
        });
      });
    });
  });
});

app.post("/api/update-student-years", requireAdmin, (req, res) => {
    const currentYear = new Date().getFullYear().toString();

    // Sorgu 1
    db.query("UPDATE studentTable SET studentSchoolNum = CONCAT(?, studentSchoolNum) WHERE studentLevel = '12'", [currentYear], (err1) => {
        if (err1) return res.status(500).json({ success: false, message: "Hata 1" });

        // Sorgu 2
        db.query("UPDATE studentTable SET studentLevel = 'MEZUN' WHERE studentLevel = '12'", (err2) => {
            if (err2) return res.status(500).json({ success: false, message: "Hata 2" });

            // Sorgu 3
            db.query("UPDATE studentTable SET studentLevel = '12' WHERE studentLevel = '11'", (err3) => {
                if (err3) return res.status(500).json({ success: false, message: "Hata 3" });

                // Sorgu 4
                db.query("UPDATE studentTable SET studentLevel = '11' WHERE studentLevel = '10'", (err4) => {
                    if (err4) return res.status(500).json({ success: false, message: "Hata 4" });

                    // Sorgu 5
                    db.query("UPDATE studentTable SET studentLevel = '10' WHERE studentLevel = '9'", (err5) => {
                        if (err5) return res.status(500).json({ success: false, message: "Hata 5" });

                        // Sorgu 6
                        db.query("UPDATE studentTable SET studentLevel = '9' WHERE studentLevel = 'Hazırlık'", (err6) => {
                            if (err6) return res.status(500).json({ success: false, message: "Hata 6" });

                            res.status(200).json({ success: true, message: "Islem Basarili!" });
                        });
                    });
                });
            });
        });
    });
});

app.get("/api/stats", (req, res) => {
    const stats = {
        topReaderYear: { studentName: "Veri Yok", count: 0 },
        topReaderMonth: { studentName: "Veri Yok", count: 0 },
        top10Books: [],
        top5Classes: []
    };

    // Son 1 Yılda En Çok Kitap Okuyan (Top 1)
    

    const queryYear = `
    SELECT s.studentName, COUNT(l.loanId) as count 
    FROM loanTable l 
    JOIN studentTable s ON l.studentNumByTaken = s.studentSchoolNum
    WHERE l.loanDate >= DATE_FORMAT(NOW() ,'%Y-01-01')
    GROUP BY s.studentSchoolNum 
    ORDER BY count DESC LIMIT 1`;

    // Son 1 Ayda En Çok Kitap Okuyan (Top 1)
    const queryMonth = `
        SELECT s.studentName, COUNT(l.loanId) as count 
        FROM loanTable l 
        JOIN studentTable s ON l.studentNumByTaken = s.studentSchoolNum 
        WHERE l.loanDate >= DATE_FORMAT(NOW() ,'%Y-%m-01')
        GROUP BY s.studentSchoolNum 
        ORDER BY count DESC LIMIT 1`;

    // En Çok Emanet Verilen İlk 10 Kitap
    const queryTopBooks = `
        SELECT b.bookName, COUNT(l.loanId) as count 
        FROM loanTable l 
        JOIN bookTable b ON l.tookenBookId = b.bookId 
        GROUP BY b.bookId 
        ORDER BY count DESC LIMIT 10`;

    // En Çok Kitap Okuyan Sınıf/Şubeler Top 5
    const queryTopClass = `
        SELECT s.studentLevel, COUNT(l.loanId) as count 
        FROM loanTable l 
        JOIN studentTable s ON l.studentNumByTaken = s.studentSchoolNum 
        GROUP BY s.studentLevel 
        ORDER BY count DESC LIMIT 5`;

    

    db.query(queryYear, (err, resYear) => {
        // Hata korumalı atama
        if (!err && resYear && resYear.length > 0) {
            stats.topReaderYear = resYear[0];
        }

        db.query(queryMonth, (err, resMonth) => {
            if (!err && resMonth && resMonth.length > 0) {
                stats.topReaderMonth = resMonth[0];
            }

            db.query(queryTopBooks, (err, resBooks) => {
                if (!err && resBooks) {
                    stats.top10Books = resBooks;
                }

                db.query(queryTopClass, (err, resClass) => {
                    if (!err && resClass) {
                        // Burada resClass[0] yerine tamamını alıyoruz çünkü ilk 5 şube dedik
                        stats.top5Classes = resClass;
                    }

                    // TÜM SORGULAR BİTTİĞİNDE CEVABI GÖNDER
                    res.json(stats);
                });
            });
        });
    });
});

app.listen(3001, '0.0.0.0', () => {
    console.log("Server is live and accessible on port 3001");
});



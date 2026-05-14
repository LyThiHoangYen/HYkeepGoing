# HYkeepgoing 🌸

Trang web quản lý cá nhân cho Yến — Công việc / Tài chính / Mục tiêu.

## Cài đặt lần đầu

Mở PowerShell trong thư mục này và chạy:

```powershell
npm install
```

## Chạy

```powershell
npm start
```

Mở trình duyệt: http://localhost:3000

## Cấu trúc

- `server.js` — Express server + REST API
- `db.js` — SQLite (file `data.db` tự tạo)
- `public/` — Frontend HTML/CSS/JS

## Backup dữ liệu

Toàn bộ dữ liệu nằm trong file `data.db`. Copy file này là backup được.

## Truy cập từ điện thoại (cùng wifi)

1. Tìm IP máy: `ipconfig` (xem IPv4 — ví dụ `192.168.1.10`)
2. Trên điện thoại, mở: `http://192.168.1.10:3000`
3. Nếu không vào được, mở Windows Firewall cho phép Node.js

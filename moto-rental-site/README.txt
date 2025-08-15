# MotoRent (Black & White) — พร้อมอัปขึ้น Netlify

## วิธีใช้งานเร็วสุด
1) แตกไฟล์ zip นี้
2) เข้า https://netlify.com → Login
3) Add new site → Deploy manually
4) ลากโฟลเดอร์ที่มี `index.html` วางลงไป → เสร็จ

## ปรับแก้ข้อมูล
- แก้รายการรถ/ราคา/รูป ได้ที่ `script.js` (ตัวแปร `bikes`)
- เปลี่ยนโทนสี/ขนาด/ระยะห่าง ได้ที่ `style.css`
- แบรนด์/โลโก้/ชื่อเว็บ แก้ที่ `index.html` ในส่วน header

## หมายเหตุ
- แชทในเว็บเป็นตัวอย่าง (localStorage) — สำหรับโปรดักชันใช้ WebSocket/Firebase
- การแจ้งเตือนเบราว์เซอร์เป็นเดโม่ — โปรดักชันควรใช้ Web Push + Service Worker
- ปุ่ม .ics ใช้งานได้จริงสำหรับเพิ่มลงปฏิทิน (รับ/คืน)

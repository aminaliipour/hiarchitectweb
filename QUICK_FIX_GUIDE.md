# راهنمای سریع: رفع خطای 413 برای آپلود پروژه‌ها

## مشکل
خطای `413 Request Entity Too Large` هنگام آپلود پروژه‌های بزرگ

## علت
- محدودیت اندازهٔ درخواست در Nginx (VPS)
- محدودیت اندازهٔ بدنهٔ درخواست در Next.js

---

## ✅ راه‌حل‌های اعمال‌شده

### 1️⃣ Next.js API Routes تنظیم شدند
✅ `/src/app/api/projects/route.ts` - `maxDuration: 60s` و `bodyParser: 100mb`
✅ `/src/app/api/admin/upload/route.ts` - `maxDuration: 60s` و `bodyParser: 100mb`

### 2️⃣ Nginx روی VPS باید تنظیم شود
📄 **فایل پیکربندی:** `NGINX_CONFIGURATION_GUIDE.md`

---

## 🚀 دستورات سریع برای VPS

### روش تند (کپی/پیست)

```bash
# 1. به سرور VPS وصل شوید
ssh root@your_vps_ip

# 2. فایل Nginx را پشتیبان گیری و ویرایش کنید
cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.backup
nano /etc/nginx/nginx.conf

# 3. این خط را به بخش http اضافه کنید (حدود سطر 30-40):
# client_max_body_size 0;

# 4. فایل را ذخیره کنید: Ctrl+X > Y > Enter

# 5. تست کنید
nginx -t

# 6. اعمال تغییرات
systemctl reload nginx

# 7. تأیید
curl -I http://localhost:3000
```

---

## 📝 مراحل دقیق

### برای VPS Ubuntu/Debian:

1. **فایل اصلی را باز کنید:**
   ```bash
   sudo nano /etc/nginx/nginx.conf
   ```

2. **بخش `http { ... }` را پیدا کنید** (معمولاً سطر 20-25)

3. **این خط را اضافه کنید:**
   ```nginx
   client_max_body_size 0;
   ```

4. **ذخیره و خروج:** `Ctrl+X` → `Y` → `Enter`

5. **تست کنید:**
   ```bash
   sudo nginx -t
   ```

6. **اعمال تغییرات:**
   ```bash
   sudo systemctl reload nginx
   ```

---

## 🖥️ برای سیستم محلی (Windows/Mac/Linux)

اگر بر روی سیستم محلی خود این مشکل دارید:

### Windows/Mac (Docker Desktop)
```bash
npm run dev
```
معمولاً مشکلی نیست، اما اگر بود:

### Linux
```bash
# اگر Nginx دارید
sudo nano /etc/nginx/nginx.conf
# client_max_body_size 0; را اضافه کنید
sudo systemctl restart nginx
```

---

## ✔️ تأیید موفقیت

بعد از تغییرات، آپلود را دوباره امتحان کنید:

1. به `hiarchitect.ir/admin/projects/new` بروید
2. یک پروژه با چند عکس بسازید
3. ارسال کنید ✅

---

## 📋 فایل‌های تغییریافته

```
✅ src/app/api/projects/route.ts
✅ src/app/api/admin/upload/route.ts
✅ NGINX_CONFIGURATION_GUIDE.md (جدید)
✅ QUICK_FIX_GUIDE.md (این فایل)
```

---

## 🆘 اگر مشکلی باقی ماند

### افزودن اسلاید در پنل مدیریت

تصویر اسلاید بدون فشرده‌سازی در کد برنامه ارسال می‌شود. برای حذف سقف Nginx، مقدار `client_max_body_size 0;` را در بخش `http` یا `server` تنظیم کنید؛ سپس `sudo nginx -t` و `sudo systemctl reload nginx` را اجرا کنید. این فقط محدودیت Nginx را حذف می‌کند؛ آپلودهای بسیار بزرگ همچنان می‌توانند RAM یا دیسک سرور را پر کنند و محدودیت CDN یا پراکسی دیگری نیز جداگانه است. جزئیات در `NGINX_CONFIGURATION_GUIDE.md` آمده است. کاربر اجرای Next.js باید روی `public/images/slides` دسترسی نوشتن داشته باشد.

### بررسی‌های نوبتی:

1. **آیا Nginx تغییر تنظیمات را پذیرفت؟**
   ```bash
   nginx -t
   ```

2. **آیا تغییرات اعمال شد؟**
   ```bash
   systemctl reload nginx
   ```

3. **لاگ‌های خطا را چک کنید:**
   ```bash
   tail -20 /var/log/nginx/error.log
   ```

4. **Next.js در حال اجرا است؟**
   ```bash
   ps aux | grep node
   ```

---

## 📞 نکات نهایی

- **سقف حجم Nginx:** با `client_max_body_size 0;` غیرفعال می‌شود؛ منابع سرور همچنان محدود هستند
- **Timeout 60s:** برای آپلود‌های بزرگ در اتصالات آهسته مناسب است
- **After changes:** مرورگر خود را ببندید و دوباره باز کنید (یا Ctrl+Shift+R)

---

**حالا آماده برای آپلود پروژه‌های بزرگ از VPS! 🎉**

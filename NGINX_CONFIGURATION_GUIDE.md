# راهنمای تنظیم Nginx برای آپلود فایل‌های بزرگ

## مشکل
خطای `413 Request Entity Too Large` هنگام آپلود پروژه‌های جدید از VPS

## دلیل
تنظیمات پیش‌فرض Nginx اندازهٔ بدنهٔ درخواست را محدود می‌کند (معمولاً 1MB)

---

## حل نهایی

### مرحلهٔ 1: ویرایش فایل Nginx

```bash
# به صورت root اتصال برقرار کنید
sudo -i

# فایل Nginx پیکربندی اصلی را باز کنید
nano /etc/nginx/nginx.conf
```

### مرحلهٔ 2: افزودن تنظیمات در بخش http

فایل را پیدا کنید و این خطوط را به بخش `http { ... }` اضافه کنید:

```nginx
http {
    # ... سایر تنظیمات ...
    
    # اندازهٔ حداکثر بدنهٔ درخواست کلاینت را به 100MB افزایش دهید
    client_max_body_size 100M;
    
    # سایر تنظیمات اصلی
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
}
```

### مرحلهٔ 3: ویرایش فایل سایت (Virtual Host)

```bash
# اگر برای سایت خاصی از virtual host استفاده می‌کنید:
nano /etc/nginx/sites-available/hiarchitect
```

یا اگر از فایل تنظیمات اختصاصی استفاده می‌کنید:

```bash
nano /etc/nginx/conf.d/your-app.conf
```

در فایل، این خط را هم اضافه کنید:

```nginx
server {
    # ... سایر تنظیمات ...
    
    # محدودیت اندازهٔ درخواست برای این سرور
    client_max_body_size 100M;
    
    # اگر از reverse proxy استفاده می‌کنید (مثلاً برای Node.js):
    location / {
        proxy_pass http://localhost:3000;
        
        # این تنظیمات برای Node.js/Next.js ضروری هستند
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # اندازهٔ بافر را هم افزایش دهید
        proxy_buffer_size 128k;
        proxy_buffers 4 256k;
        proxy_busy_buffers_size 256k;
    }
}
```

### مرحلهٔ 4: بررسی تنظیمات Nginx

```bash
# تست تنظیمات
sudo nginx -t
```

اگر بدون خطا بود:
```
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration will be used
```

### مرحلهٔ 5: بارگذاری مجدد Nginx

```bash
# بارگذاری تنظیمات جدید بدون توقف سرویس
sudo systemctl reload nginx

# یا
sudo service nginx reload
```

### مرحلهٔ 6: تأیید تنظیمات

```bash
# بررسی وضعیت Nginx
sudo systemctl status nginx

# چک کنید که مقادیر صحیح نشده‌اند
sudo nginx -T | grep client_max_body_size
```

---

## تنظیمات اضافی برای بهتری عملکرد

اگر می‌خواهید کارایی را بیشتر بهتر کنید، این تنظیمات را هم اضافه کنید:

```nginx
# در بخش http یا server:

# برای درخواست‌های بزرگ:
client_body_timeout 60s;
client_header_timeout 60s;
keepalive_timeout 65s;

# برای reverse proxy (اگر استفاده می‌کنید):
proxy_connect_timeout 60s;
proxy_send_timeout 60s;
proxy_read_timeout 60s;
```

---

## فایل‌های مختلف Nginx (کدام یکی رو باید ویرایش کنم؟)

### اگر فایل اصلی Nginx استفاده می‌کنید:
```bash
/etc/nginx/nginx.conf  ← اصلی
```

### اگر با Virtual Host کار می‌کنید:
```bash
/etc/nginx/sites-available/your-domain
/etc/nginx/sites-enabled/your-domain
```

### اگر فایل تنظیمات کاسٹم دارید:
```bash
/etc/nginx/conf.d/your-app.conf
```

---

## مثال کامل برای سایت hiarchitect

فایل `/etc/nginx/sites-available/hiarchitect`:

```nginx
server {
    listen 80;
    listen [::]:80;
    
    server_name hiarchitect.ir www.hiarchitect.ir;
    
    # محدودیت اندازهٔ درخواست
    client_max_body_size 100M;
    
    # بفرهای پروکسی
    proxy_buffer_size 128k;
    proxy_buffers 4 256k;
    proxy_busy_buffers_size 256k;
    
    # Reverse proxy به Next.js
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # فایل‌های استاتیک
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## بررسی‌های اضافی

### 1. چک کنید که Next.js در localhost:3000 اجرا شده

```bash
curl http://localhost:3000
```

### 2. لاگ‌های Nginx را چک کنید

```bash
# لاگ‌های دسترسی
tail -f /var/log/nginx/access.log

# لاگ‌های خطا
tail -f /var/log/nginx/error.log
```

### 3. اگر مشکل پایقی نبود، سرویس Nginx را مجدداً راه‌اندازی کنید

```bash
sudo systemctl restart nginx
```

---

## نکات مهم

✅ پس از هر تغییر، تست کنید: `sudo nginx -t`

✅ حتماً `client_max_body_size` را در هر دو جای ممکن تنظیم کنید (http و server)

✅ اگر از CloudFlare یا سرویس‌های دیگر استفاده می‌کنید، آن‌ها هم ممکن است محدودیت داشته باشند

✅ پس از تغییرات، کلاینت‌هایی که در حال آپلود هستند، درخواست‌های خود را دوباره ارسال کنند

---

## مثال دستور کامل برای Ubuntu/Debian

```bash
# 1. وارد سیستم root شوید
sudo -i

# 2. فایل پیکربندی رو باز کنید
cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.backup  # نسخهٔ پشتیبان
nano /etc/nginx/nginx.conf

# 3. این خط را در بخش http اضافه کنید:
# client_max_body_size 100M;

# 4. فایل را ذخیره و خارج شوید (Ctrl+X، سپس Y، سپس Enter)

# 5. تست کنید
nginx -t

# 6. بارگذاری کنید
systemctl reload nginx

# 7. بررسی کنید که درست تنظیم شده
nginx -T | grep client_max_body_size
```

---

## خطاهای معمول و حل‌های آن

### خطا: `413 Request Entity Too Large` همچنان باقی است
- ✅ `sudo systemctl reload nginx` را اجرا کنید (یا `restart`)
- ✅ بررسی کنید که تغییر در فایل صحیح انجام شد
- ✅ کش را پاک کنید: Ctrl+Shift+R در مرورگر

### خطا: `nginx: [emerg] unknown directive "client_max_body_size"`
- این بدان معناست که خط در جای اشتباهی است
- باید در بخش `http { ... }` یا `server { ... }` باشد

### خطا: `502 Bad Gateway`
- Next.js در حال اجرا نیست
- بررسی کنید: `ps aux | grep next`
- یا سرویس رو شروع کنید

---

**اگر مشکلی دارید، مراحل بالا را از ابتدا دنبال کنید!**

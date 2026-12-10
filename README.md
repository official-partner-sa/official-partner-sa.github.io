# الشريك الرسمي — Official Partner

موقع تعريفي لشركة **الشريك الرسمي** (جدة): منتجات دعائية · مطبوعات · هوية بصرية · زي موحد · سبليميشن.

موقع ثابت (HTML / CSS / JS) بدون أي أدوات بناء — يعمل مباشرة على GitHub Pages.

## الهيكل
```
index.html            الصفحة الرئيسية (عربي RTL)
assets/css/style.css  التنسيق وألوان الهوية
assets/js/main.js     القائمة، فلترة الخدمات، نموذج عرض السعر (واتساب)
assets/img/           الشعار بكل نسخه، صور المنتجات والخلفيات
```

## الهوية
| اللون | القيمة |
|---|---|
| كريمي | `#F8F7F0` |
| أسود | `#1A1A1A` |
| أصفر | `#F6C021` |

الخط: **Tajawal** (Google Fonts). النمط: علامة اللانهاية ∞ والنقاط النصفية (Halftone) من دليل الهوية.

## تعديلات شائعة
- **رقم الواتساب**: `WA_NUMBER` في `assets/js/main.js` وروابط `wa.me` / `tel:` في `index.html`.
- **إضافة منتج**: ضع الصورة في `assets/img/products/` ثم انسخ أي `<article class="tile">` داخل `#bento` في `#products`
  وعدّل الاسم والوصف و`data-cat` (apparel · gifts · print · flags) — الأحجام: `t-big` · `t-tall` · `t-wide`، وحدّث الرقم في تبويب القسم.
- **إضافة خدمة**: انسخ أي `<article class="card">` في قسم `#catalog` وعدّل `data-cat` (print · promo · textile · signage · design).

## التشغيل محلياً
افتح `index.html` في المتصفح مباشرة، أو أي خادم ملفات ثابت.

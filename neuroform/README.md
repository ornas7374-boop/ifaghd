# NEUROFORM — Next.js + Three.js

موقع NEUROFORM الحقيقي: كانفس WebGL واحد ثابت، كل قسم مشهد sticky، والسكرول يحرّك كل شي.

## التشغيل

تحتاج Node.js 18.17 أو أحدث.

```
npm install
npm run dev
```

بعدها افتح:

```
http://localhost:3000
```

## الأقسام

| Section | Height | What happens |
|---|---|---|
| 0 Preloader | — | small X-ray skull pulses, counter 000→100, skull grows into place, red fades in |
| 1 Hero | 150vh | fresnel skull (green/yellow split + scanlines), white mask with float + mouse tilt, glitch-decoded headline |
| 2 Statement | 250vh | red → black, mask to centre ×2, gray text scrolls up and blurs 0→16px |
| 3 Filter | 300vh | 4 glass discs, 20k particles (teal in / red out), snap, ring, hyperspace, white flash |
| 4 X-ray | 150vh | cursor spotlight (35vw) on xray.jpg, VERIFIED card, slides up |
| 5 Product | 250vh | OXYGEN / 12 BAND decode, title shrinks, cream card rises |
| 6 Outro | 200vh | white tube, depth-of-field blur rack, final headline, footer |

## الملفات المهمة

```
app/page.jsx                    كل الأقسام (HTML)
components/Director.jsx         السكرول → كل الحركات
components/store.js             القيم المشتركة بين السكرول و3D
components/three/Skull.jsx      الجمجمة
components/three/Mask.jsx       الكمامة
components/three/FilterStack.jsx الأقراص والجزيئات
components/three/Tube.jsx       الأنبوب
components/three/Effects.jsx    Bloom + DOF + Vignette
```

## تبي مجسمات حقيقية بدل اللي مبنية بالكود؟

حط الملفات هنا بنفس الأسماء:

```
public/models/skull.glb
public/models/mask.glb
```

الموقع يكتشفها تلقائيًا. تقدر تلقاها مجانًا في Sketchfab (فلتر Downloadable + glTF).

## تغيير الصورة

بدّل `public/images/xray.jpg` بأي صورة أشعة.

## إعدادات سريعة

- عدد الجزيئات: `components/three/FilterStack.jsx` → `20000` / `5000`
- قوة الـBloom: `components/three/Effects.jsx` → `intensity`
- سرعة نعومة السكرول: `components/Director.jsx` → `dt * 4`

## ملاحظة

المشروع انكتب بدون تشغيل فعلي (ما كان فيه إنترنت لتنزيل الحزم). الكود اتفحص ومافيه أخطاء صياغة، والـshaders اتجربت وتشتغل.
لو طلع لك أي خطأ عند `npm run dev`، افتح المجلد في **Claude Code** واكتب:

```
شغّل npm run dev وصلّح أي خطأ يطلع
```

---

Fonts: Anton + JetBrains Mono via `next/font` (SIL OFL).

# اللقطات المتحركة (moments)

الموقع جاهز يعرض لقطات فيديو قصيرة جوّا الأقسام. كل لقطة بتحتاج 3 ملفات بمجلد `public/media/moments/`:

| الملف | المقاس | ملاحظات |
|---|---|---|
| `NAME-poster.jpg` | 1280×720 | أول لقطة من الفيديو، بتبين قبل ما الفيديو ينزل |
| `NAME-mobile.mp4` | 720×1280 (طولي 9:16) | للجوال، أقل من 1.5 ميغا |
| `NAME-desktop.mp4` | 1280×720 (عرضي 16:9) | للاب والشاشات الكبيرة، أقل من 2.5 ميغا |

الطول 5 لـ6 ثواني، بدون صوت. الموقع بينزّل ملف واحد بس حسب الشاشة، وما بينزله إلا لما الضيف يقرب من القسم.

## اللقطات الموجودة

- **دخول القاعة** (`venueEntrance`): شغّالة. مقطع حركة كاميرا لجوّا الممر معمول من صورة القاعة. ممكن تبدّله بمقطع أحلى بنفس الأسماء: `venue-entrance-mobile.mp4` و`venue-entrance-desktop.mp4` (مقاس 4:3: ‏640×480 و1280×960).
- **الرقصة الأولى** (`firstDance`): القسم جاهز ومطفي. حط الملفات الثلاثة باسم `first-dance-…` وغيّر `enabled` لـ`true` بملف `invitation.config.ts`.

## برومبت الرقصة الأولى

### 1. الصورة (أول لقطة)

```
Cinematic wide shot of a bride and groom sharing their first dance in the center of a candlelit stone hall with tall arches, seen from behind and slightly to the side so their faces are not visible. The bride wears an ivory gown with a long flowing veil, the groom a dark tailored suit. Warm golden light from hanging brass lanterns, rows of tall white candles, deep wine-red floral arrangements, soft haze in the air, floating gold dust particles catching the light. Rich burgundy and gold color palette, shallow depth of field, film grain, elegant and romantic, photorealistic, no text, no logos.
```

اطلع منها نسختين: عرضية 16:9 وطولية 9:16 (خلي العروسين بالنص بالطولية).

### 2. تحريك الصورة (image to video)

```
The couple slowly turns in a gentle waltz, the bride's veil and gown sway softly with the movement. The camera glides slowly around them in a smooth half orbit. Candle flames flicker, gold dust drifts through the light beams. Slow, calm, romantic motion, no cuts, no fast movement. 6 seconds.
```

## ضغط الملفات قبل ما ترفعها

إذا الملف أكبر من المطلوب:

```
ffmpeg -i input.mp4 -t 6 -vf "scale=1280:720" -c:v libx264 -preset slow -crf 27 -an -movflags +faststart first-dance-desktop.mp4
ffmpeg -i input-vertical.mp4 -t 6 -vf "scale=720:1280" -c:v libx264 -preset slow -crf 28 -an -movflags +faststart first-dance-mobile.mp4
ffmpeg -i first-dance-desktop.mp4 -frames:v 1 -q:v 4 first-dance-poster.jpg
```

## الرقصة اللي بتتبع الماوس (أفضل جودة)

بدل الفيديو، الموقع بيقدر يعرض الرقصة كسلسلة 48 صورة. مكان الماوس بيختار الصورة، فالعروسين بيلفّوا ويرقصوا مع حركة الإيد، وعلى الجوال بالسحب بالإصبع أو ميلان الجوال (أندرويد). بدون حركة بيرقصوا لحالهم بهدوء.

ليش صور وأحسن من فيديو؟ الفيديو لما ترجعه لقدّام وورا بيتقطّع وبتبين جودته سيئة، الصور كل وحدة كاملة بجودتها.

### برومبت الفيديو (image to video، من نفس صورة البداية فوق)

```
Locked-off camera, no camera movement. The bride and groom slowly turn together in place in a gentle first-dance spin, rotating about a quarter turn to the left over the whole clip, smooth and continuous, at a constant slow speed. Her gown and veil flow softly with the turn. Candle flames flicker gently, gold dust drifts slowly. No cuts, no zoom, no people entering, constant lighting. 6 seconds.
```

مهم: الكاميرا ثابتة، والحركة بطيئة ومستمرة باتجاه واحد، عشان الماوس يمشي فيها يمين وشمال بنعومة.

### تحويل الفيديو لصور

اعمل نسختين من الفيديو (طولية 9:16 وعرضية 16:9) وشغّل:

```
bash scripts/make-dance-frames.sh dance-vertical.mp4 dance-horizontal.mp4
```

بيطلع 48 صورة لكل شاشة بمجلد `public/media/moments/dance/` وصورة البداية `first-dance-poster.jpg`. الحجم تقريبًا 1.5 لـ2.5 ميغا لكل شاشة، وبتنزل بالتدريج لما الضيف يقرب من القسم.

بعدها بملف `invitation.config.ts` بقسم `firstDance`: خلّي `enabled: true` و`frames.enabled: true`.

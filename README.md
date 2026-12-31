# Ko'pkari — ot ustida uloq talashish 3D o'yini

### ▶ [Brauzerda oʻynash](https://kopkari-3d.pages.dev/)

[![Ko'pkari oʻyinidan kadr](rasm.jpg)](https://kopkari-3d.pages.dev/)

**Zaxira havola:** https://azizbek-170.github.io/kopkari-3d/

**Tillar / Languages / Языки:** O'zbekcha, English, Русский. Til menyudagi tugmalar bilan tanlanadi, matnlar `web/js/tarjima.js` da.

**Ishga tushirish:** PyCharm'da `main.py` ni oching va ▶ Run bosing. O'yin brauzerda ochiladi.
Hech narsa o'rnatish shart emas, internet ham kerak emas.

**PyCharm'siz:** Python 3 o'rnatilgan bo'lsa, shu papkada `python main.py` deb yozing.

**Qoida:** uloqni yerdan oling, bayroqni aylanib o'ting va oq doiraga (marraga) yetkazing. Shunda davra "halol" bo'ladi va sovrin sizniki. Boshqalar yo'lda uni tortib olishi mumkin. O'yin 5 davra, oxirgi sovrin eng qimmat. Durang bo'lsa, hal qiluvchi davra o'tkaziladi.

**Rejimlar:** bir kishi, bir-biriga qarshi (ikki kishi), ikki kishi birga (ochkolar qo'shiladi).

| | Bir kishi | 1-o'yinchi | 2-o'yinchi |
|---|---|---|---|
| Yurish | WASD yoki strelkalar | WASD | strelkalar |
| Olish (bosib turing), tortishish (tez-tez bosing) | Bo'shliq | Bo'shliq | K |
| Choptirish | Shift yoki Q | Shift yoki Q | I |
| Turtki | E | E | L |

P — pauza, M — ovoz. Shift'ni ketma-ket 5 marta bossangiz, Windows o'z oynasini chiqarishi mumkin, shunda Q ni ishlating.

**Otlar:** Qorabayir (hammasi teng), Laqay (tortishda kuchli), Axaltaka (tez), Qozoqi (kam charchaydi).

**Sirlar:** uloq og'ir, uni olgan ot sekinlashadi. Turtki quvlovchini uzoqlashtiradi va uloq egasining qo'lini bo'shashtiradi. "Birga" rejimida sherigingiz yonida olish tugmasini bossangiz, uloq unga emas, sizga o'tadi: charchagan otdan yangi otga uzating.

**Yulduzlar:** g'alaba, 2 ochko farq bilan yutish va bosh sovrinni olish uchun bittadan.

## Fayllar (`web/js`)

| Fayl | Ichida nima bor |
|---|---|
| `sozlama.js` | otlar, dalalar, sovrinlar, tezlik va kuch sonlari — **o'zgartirishni shu yerdan boshlang** |
| `mantiq.js` | ko'pkari qoidalari va raqiblar aqli (rasmsiz) |
| `model.js` | Blender'da tayyorlangan ot, chavandoz, uloq va tomoshabinni o'qiydi |
| `modellar.js` | daraxt, o't, o'tov, g'aram, tog' va yer rasmi (kod yasaydi) |
| `sahna.js` | fasllar, tog'lar, tomoshabinlar, kamera, sifat |
| `korinish.js` | otning yurishi va chopishi (suyaklar), chang, belgilar |
| `ovoz.js` | surnay, doira, tuyoq va olomon ovozi |
| `oyin.js` | menyu, boshqaruv, asosiy sikl |

## Modellar qanday yasalgan

`web/model` ichida tayyor modellar turadi, o'ynash uchun Blender kerak emas. Ularni `ustaxona` papkasidagi kod yasagan: shakllar formuladan haykal qilinadi, Blender (`bpy`) ularni yengillashtiradi, keyin rang va yumshoq soya bitta rasmga chiziladi. Otda 24 ta, chavandozda 9 ta suyak bor.

Qayta yasash uchun Python 3.13 kerak: `pip install bpy==5.3.1`, keyin `python ustaxona/yasash.py web/model` va `python ustaxona/tartib.py web/model`.

`eski` papkasida oldingi sodda ko'rinishning kodi saqlangan.

3D kutubxona: [Three.js](https://threejs.org) (MIT litsenziyasi), `web/kutubxona` ichida.

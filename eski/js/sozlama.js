// ───────────── SOZLAMALAR ─────────────
// O'yinni o'zgartirishni shu yerdan boshlang: otlar, maydonlar, raqiblar kuchi.
export const S = {
  yortish: 9, choptirish: 14.2,       // otning ikki tezligi
  sarf: 13, tiklanish: 10,            // choptirganda ketadigan va yortganda qaytadigan kuch (sekundiga)
  yuk: .77,                           // uloq og'ir: egasi shuncha marta sekinroq
  olish: 1.5,                         // yerdan uloqni ko'tarish tezligi
  tortish: .2, tortBos: .045,        // tortishish: tugmani ushlab turish va har bir bosish kuchi
  ushlash: .05, ushlaBos: .026,       // egasi mahkam ushlashi: ushlab turish va har bir bosish
  turtKuch: 14, turtKutish: 2.6,      // turtki uchun ketadigan kuch va kutish vaqti
  marra: 4.2, davraVaqti: 50,         // marra radiusi; shuncha sekunddan keyin marra kattalashadi
  sifat: 1.5,
};
// tez — tezlik, kuch — tortish, chida — chidam, bur — burilish
export const OTLAR = [
  { id: 'qorabayir', nom: 'Qorabayir', izoh: "O'zbek zoti, hammasi teng", rang: '#6b3f26', yol: '#1c1210', tez: 1, kuch: 1, chida: 1, bur: 1 },
  { id: 'laqay', nom: 'Laqay', izoh: 'Tortishda kuchli, sekinroq', rang: '#a9713c', yol: '#6d4120', tez: .95, kuch: 1.25, chida: 1, bur: 1 },
  { id: 'axaltaka', nom: 'Axaltaka', izoh: 'Eng tez, tortishda zaif', rang: '#d8b071', yol: '#8a6232', tez: 1.07, kuch: .84, chida: .95, bur: 1.08 },
  { id: 'qozoqi', nom: 'Qozoqi', izoh: 'Kam charchaydi, sekin buriladi', rang: '#8d8c8a', yol: '#3c3b3d', tez: .98, kuch: 1.05, chida: 1.4, bur: .9 },
];
// raqib — botlar soni, mahorat — ularning epchilligi (0..1), sovrin: [nomi, ochkosi]
export const DALALAR = [
  { nom: "Navro'z ko'pkarisi", korinish: 'bahor', raqib: 4, mahorat: .34, sovrin: [["To'n", 1], ['Gilam', 1], ["Qo'y", 2], ['Egar', 2], ['Tuya', 3]], dars: "Uloqqa yaqin borib, {ol} bosib turing" },
  { nom: "Soy bo'yi", korinish: 'soy', raqib: 5, mahorat: .5, sovrin: [["Do'ppi", 1], ["To'n", 1], ['Gilam', 2], ["Qo'y", 2], ['Buqa', 3]], dars: 'Soy otni sekinlatadi. Tosh kechuvdan o\'ting' },
  { nom: "Kuzgi to'y", korinish: 'kuz', raqib: 6, mahorat: .6, sovrin: [["To'n", 1], ['Egar', 1], ["Qo'y", 2], ['Tuya', 2], ['Tulpor', 4]], dars: "G'aramlar orasidan aylanib, quvlovchilarni adashtiring" },
  { nom: 'Qor ustida', korinish: 'qish', raqib: 7, mahorat: .72, sirpanish: true, sovrin: [["Telpak", 1], ['Gilam', 2], ['Tuya', 2], ['Tulpor', 3], ['Oltin egar', 5]], dars: 'Qorda ot sirpanadi: burilishni ertaroq boshlang' },
];
export const ISMLAR = ['Alpomish', 'Bobur', 'Jasur', 'Botir', 'Sardor', 'Temur', "Ergash", 'Shavkat'];

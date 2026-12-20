// Ortak kod: veri, dil, sunucu (Firebase Realtime Database REST), zaman, fotoğraf
"use strict";
const UYGULAMA_SURUM = "gz-17";

let VERI = null;
let DIL = ilkDil();

function ilkDil() {
  try {
    const d = localStorage.getItem("gz_dil");
    if (d === "ru" || d === "tr") return d;
  } catch (e) {}
  return (navigator.language || "").toLowerCase().startsWith("tr") ? "tr" : "ru";
}
function dilDegistir(d) {
  DIL = d;
  try { localStorage.setItem("gz_dil", d); } catch (e) {}
  document.documentElement.lang = d;
}

// ---------- Metinler ----------
const METIN = {
  ru: {
    takimSec: "Выберите свою команду", takim: "Команда", ilkNokta: "Старт: {x}",
    yoneticiLink: "Панель организатора", rota: "Ваш маршрут", baslangicN: "Старт", finalN: "Финал",
    kurallar: "На каждую точку — {d} минут: дорога и задание вместе. Таймер стартует, когда вы завершаете предыдущую точку. На точке лидер нажимает «Мы на точке», а после задания фотографирует команду с наградой.",
    takimAdi: "Название команды (необязательно)", konumPaylas: "Показывать организатору, где мы (GPS)",
    basla: "Начать квест", degistir: "Сменить команду",
    degistirOnay: "Сменить команду? Прогресс на этом телефоне будет удалён.",
    devamOnay: "Команда {n} уже начала квест на другом телефоне. Продолжить с того же места?",
    fazYol: "В пути", fazGorev: "Задание", fazFinal: "К финалу", fazBitti: "Финиш", fazBekle: "Раньше",
    bekleBaslik: "Вы закончили раньше — следующая точка уже открыта", bekleAcik: "Время по плану: {s}. Можно выходить сразу, но до этого времени на точке может быть другая команда. Если подождёте, в {s} телефон завибрирует, и {d} минут на точку начнутся тогда. А пока можно выполнить задания в пути (бонус).",
    yolaCik: "Пора выходить к следующей точке!", dBekle: "Раньше плана, дальше: {x}",
    toplam: "Всего", nokta: "Точка", konumaGit: "Как дойти", hikaye: "Легенда", gorevB: "Задание",
    artefakt: "Артефакт", kosul: "Условие",
    onizlemeAdim: "После старта здесь у лидера появятся кнопки: «{v}» — по прибытии, затем «{f}» — точка завершена.",
    yeniSurum: "Доступна новая версия приложения — нажмите, чтобы обновить", instaAc: "Скопировать подпись и открыть @{h}", instaYazi: "Подпись к публикации (вставьте её в Instagram под фото):", adimFoto: "Когда придёте на место, нажмите кнопку — это отметка о прибытии.", varisBtn: "Мы на точке", gorselBuyut: "Нажмите на фото, чтобы увеличить", gorselYakin: "нажмите на фото, чтобы приблизить", varisOnay: "Вы на точке?", varisUzak: "По GPS вы примерно в {m} м от точки.",
    adim1Baslik: "Прибытие на точку", adim2Baslik: "Фото с наградой", adim2Acik: "Задание выполнено? Сфотографируйте команду с наградой — фото завершит точку.",
    odulFoto: "Загрузить фото с наградой", fotoYok: "Завершить без фото", fotoYokOnay: "Завершить точку без фото?", kilitli: "Откроется после точки {n}",
    geri: "Назад", foto1: "Точка", foto2: "Награда", liderimBtn: "Я лидер",
    fotoDegistir: "Заменить фото", fotoHazirlaniyor: "Фото обрабатывается…",
    fotoHata: "Не удалось прочитать фото. Попробуйте ещё раз.",
    varis: "Прибытие {s}", tamamla: "Задание выполнено", tamamlaOnce: "Сначала отметьте прибытие на точку",
    artefaktAldik: "Мы получили артефакт: {a}", tamamlandi: "Выполнено · {s}", plan: "План",
    tumNoktalar: "Все точки маршрута", yolGorevleri: "Бонусные задания",
    onizlemeNot: "Нажмите на точку, чтобы прочитать её историю и задание. Ссылки на карту откроются после старта.",
    yolGorevAcik: "Можно выполнить по пути или после всех основных заданий — за них дают алмазы. В финале алмазы суммируются: ими можно восполнить недостающий артефакт.", fotoEkle: "Добавить фото", kediBulundu: "Найдено: {n} из {m}", kediYeniden: "Переснять",
    esyaB: "Фото покупок — каждый предмет отдельно", esyaSayac: "Сфотографировано: {n} из {m}",
    esyaNotOnizleme: "Когда команда нажмёт «{v}», у лидера рядом с каждым предметом появится кнопка «{f}»: сфотографируйте каждую покупку отдельно.",
    esyaNotVaris: "После «{v}» рядом с каждым предметом появится кнопка «{f}».", esyaNotUye: "Фото предметов добавляет лидер; добавленные появятся здесь.",
    oEsya: "фото покупки · {x}", fotoSayisi: "Фото: {n}",
    finalBaslik: "Все точки пройдены!", finaleVardik: "Мы в цистерне", bitisteSiniz: "Ваша последняя точка была в цистерне — вы уже на финише.",
    bitti: "Квест завершён!", toplamSure: "Общее время", artefaktlar: "Артефакты", puan: "Алмазы", elmasGir: "Алмазы (физ.)",
    mektupBaslik: "Письмо от Гевхерли", raporBtn: "Отчёт об игре", raporBaslik: "Отчёт об игре", raporTum: "Отчёт по всем командам",
    raporOzet: "Итоги игры", raporBaslangic: "Старт", raporBitis: "Финиш", raporNokta: "Точки", raporFotolar: "Фото на память",
    raporRota: "Маршрут", raporVaris: "прибытие", raporTamam: "выполнено", raporYazdir: "Сохранить PDF / печать", raporBitmedi: "квест не завершён",
    raporYok: "Эта команда ещё не начинала игру.", raporYukleniyor: "Загружаем отчёт…", raporHata: "Не удалось загрузить данные. Проверьте интернет и обновите страницу.",
    raporTakimlar: "Команды", raporFotoSay: "Фото", raporTumu: "Все команды", raporPanel: "‹ Панель", raporBiten: "Завершили квест",
    snkTamam: "сохранено", snkBekliyor: "отправка… ({n})", snkYok: "только на телефоне",
    sureDoldu: "Время вышло!", uzak: "{m} м от точки",
    sifirlandi: "Организатор сбросил данные вашей команды. Выберите команду заново.",
    zatenBasladi: "Квест этой команды уже начат на другом телефоне — продолжаем с того же места.",
    nasilB: "Как играть", alfabeB: "Алфавит символов", alfabeNot: "Такой же, как на карточке из конверта: под каждым символом — его русская буква.",
    cumleB: "Тайная фраза — {n} слов", cumleNot: "Такая же, как на карточке из конверта: под каждым турецким словом — как его произносить. Каждый говорит не больше одного слова, по порядку номеров.", cumleAnlam: "Смысл", cumleTam: "Вся фраза",
    onizlemeKedi: "После старта под каждым примером появится кнопка «{f}»: фото котов может добавить и лидер, и любой участник команды. Найденные породы отмечаются здесь.", onizlemeBonus: "После старта у лидера здесь появится кнопка «{f}».", uyeKedi: "Фото котов может добавить любой участник команды: нажмите «{f}» под найденной породой. Фото увидят лидер и координатор.", liderKedi: "Фото котов могут добавлять и другие участники команды со своих телефонов — все они появятся здесь.", uyeBonus: "Фото добавляет лидер команды со своего телефона.",
    uyeFotoRed: "Фото не отправлено: сервер его не принял. Попросите лидера добавить это фото.",
    ipucuB: "Подсказки", ipucuNo: "Подсказка {n} из {t}", ipucuIste: "Попросить подсказку {n} из {t}", ipucuNot: "Первая подсказка открыта. Если сумка оказалась не та — нажмите «Попросить подсказку»: откроется следующая (всего {t}). Нашли с первой попытки — алмаз.", ipucuOnizleme: "Первая подсказка — ниже; остальные откроются во время игры кнопкой «Попросить подсказку», по одной.", ipucuOnay: "Открыть подсказку {n} из {t}? Правило: следующую подсказку берут только после неудачной попытки.",
    veriYok: "Не удалось загрузить данные. Откройте страницу по ссылке (не как файл).",
    kilitBaslik: "Закрыто", kilitMetin: "Эта страница пока закрыта. Введите код доступа.", kilitKod: "Код", kilitBtn: "Открыть", kilitYanlis: "Неверный код.", kilitBekle: "Проверяем…", kilitDestek: "Этот браузер не может открыть страницу. Откройте ссылку в Safari или Chrome.",
    sirada: "Дальше", gecikme: "опоздание",
    // yönetici
    pinBaslik: "Вход для организатора", giris: "Войти", pinHata: "Неверный PIN", cikis: "Выйти",
    canli: "Онлайн", siralama: "Рейтинг", rapor: "Отчёт", ayarlar: "Настройки",
    sBasladi: "Стартовали", sBitirdi: "Финиш", sGecikme: "Опаздывают", sFoto: "Фото",
    dBaslamadi: "Не стартовала", dYol: "Идёт к: {x}", dGorev: "На точке: {x}", dFinal: "Идёт на финал", dBitti: "Финишировала",
    once: "{x} назад", azOnce: "только что", dk: "мин", sn: "с",
    akis: "Лента событий", akisBos: "Пока событий нет.",
    oBasla: "начала квест", oVaris: "прибыла · {x}", oBitis: "выполнила · {x}", oBonus: "бонус-фото · {x}", oFinal: "финишировала в цистерне",
    kNokta: "Точка", kPlan: "План", kVaris: "Прибытие", kBitis: "Готово", kYol: "В пути", kGorev: "На точке",
    sifirla: "Сбросить команду", sifirlaOnay: "Удалить все данные команды {n} (время, фото)? Это нельзя отменить.",
    tumunuSifirla: "Удалить данные всех команд", tumunuOnay: "Удалить данные ВСЕХ команд? Это нельзя отменить.",
    konumlar: "Координаты точек",
    dogrula: "уточните место",
    dbYok: "Общая база не настроена (data.json → senkron_url). Видны только данные этого устройства.",
    bagli: "онлайн", kopuk: "нет связи", kapat: "Закрыть", takimEkrani: "← Экран команды",
    sira: "#", tamamNokta: "Точки", sure: "Время", gpsYok: "нет GPS", haritadaAc: "Открыть карту",
    konumAciklama: "Координаты закреплены и здесь не меняются — только просмотр. «Открыть на карте» показывает точку в Google Maps.",
    baslaOnay: "Начать квест? Таймер команды запустится сразу.", geriAl: "Отменить", geriAlOnay: "Отменить последнюю отметку команды {n}: «{x}»?",
    sureDolduUyari: "Время на эту точку вышло — заканчивайте и идите дальше.",
    pinNot: "PIN меняется в data.json (yonetici_pin).", pinNotGuvenli: "PIN и коды лидеров хранятся в Firebase Authentication; чтобы изменить — напишите разработчику.", ozet: "Сводка", dakikaFmt: "{m} мин",
    izleAcik: "Выберите свою команду, чтобы следить за маршрутом, заданиями и таймером. Отмечает точки только лидер команды по своей личной ссылке.",
    liderMisin: "Вы лидер команды?", liderAcik: "Откройте личную ссылку лидера, которую дал организатор, или введите код.",
    kodGir: "Ввести код лидера", kod: "Код лидера", liderOl: "Войти как лидер", kodHata: "Неверный код для этой команды.",
    linkHata: "Ссылка лидера недействительна. Попросите у организатора новую.",
    yukleBaslik: "Квест как приложение", yukleAcik: "Иконка на главном экране, открывается на весь экран — без адресной строки.", yukleBtn: "Установить приложение",
    yukleIos: "В Safari нажмите «Поделиться» (квадрат со стрелкой) и выберите «На экран „Домой“».",
    yukleApk: "Скачать APK для Android", yukleApkNot: "Нет кнопки установки? Скачайте APK-файл и разрешите установку из этого источника.",
    izleyiciBant: "Вы участник команды · фото на точках загружает лидер", liderBant: "Вы лидер: только вы отмечаете точки этой команды.",
    bekleniyor: "Ждём старта — лидер команды нажмёт «Начать квест». Экран обновится сам.",
    liderFotoBekle: "Когда команда придёт, лидер отметит прибытие.", liderBitirecek: "Лидер отметит выполнение задания.",
    guncellendi: "обновлено {x}", izleme: "участник", liderCikis: "Выйти из режима лидера",
    liderCikisOnay: "Выйти из режима лидера на этом телефоне? Данные команды сохранятся; войти снова можно по ссылке лидера.",
    linkler: "Ссылки", ortakLink: "Общая ссылка для всех участников", ortakAcik: "Участники выбирают свою команду и только смотрят маршрут, задания и таймер.",
    liderLinkleri: "Личные ссылки лидеров", liderUyari: "Давайте каждую ссылку только лидеру этой команды: кто её откроет, сможет отмечать точки.",
    kopyala: "Копировать", kopyalandi: "Скопировано ✓", yazdir: "🖨 Печать", liderLink: "лидер",
    linkAcik: "Распечатайте или отправьте: общую ссылку — всем, личную ссылку — только лидеру своей команды.",
    baskiPaketi: "📄 Все карточки для печати",
    kolListe: "Список артефактов", kazandiniz: "Вы получили!", kutArtefakt: "Артефакт получен!", kutGorev: "Задание выполнено", kutDevam: "Дальше",
    kutAlt: "«{x}» · артефактов: {n} из {m}", dinle: "Слушать легенду", durdur: "Остановить", lanetKalkti: "Проклятие снято",
    kartKaydet: "Сохранить открытку", kartHazirlaniyor: "Готовим открытку…", organizator: "Организатор квеста", atla: "Пропустить",
    tabakB: "Тарелочки · {n}", tabakNo: "Блюдо {n}",
    tadimY: "Дегустация: ответы · {n} блюд", tadimUyari: "Только для организатора и координаторов: участникам не показывайте — они пробуют с завязанными глазами. Номера совпадают с «Блюдо 1…» в приложении.",
    fvBaslik: "Послание от Гевхерли Ханым", fvOynat: "Смотреть со звуком", fvTekrar: "Видеопослание Гевхерли Ханым",
    fotolarimiz: "Наши фото", kutBonus: "Бонусное фото добавлено", ekranLink: "Экран для финала",
    guvenlik: "Безопасность", acikMod: "Открытый режим: коды и PIN проверяются на телефоне.", guvenliMod: "Защищённый режим: коды и PIN проверяет Firebase.",
    kurulumBtn: "Настроить защищённый режим", kurulumTamam: "Аккаунты созданы. Теперь вставьте правила ниже в Firebase и сообщите, что готово.",
    kurallarKopyala: "Скопировать правила", kurallarGoster: "Правила базы данных (Firebase)", kurallarNot: "Firebase → Realtime Database → Rules: вставьте весь текст вместо старого и нажмите Publish. Версия 11.12: участники команды могут добавлять фото котов.", girisHata: "Не удалось войти. Проверьте интернет.",
    ekBaslat: "Начать показ", ekTamEkran: "Полный экран", ekFinalVideo: "Финальное видео", ekSiralama: "Таблица команд", ekFotolar: "Фото квеста", ekFotoYok: "Ждём первые фото…",
    ekOlaylar: "Последние события", ekArtefakt: "{n} получила артефакт", ekFinal: "{n} вернулась в цистерну!", ekBasladi: "с начала квеста",
    refLink: "Наши игры и отзывы",
    kapaliBaslik: "Игра завершена", kapaliMetin: "Спасибо всем командам! Сейчас активной игры нет — следующий квест откроется по этой же ссылке.",
    kapaliYaz: "Хотите квест для своей команды?", kapaliTelegram: "Написать в Telegram", kapaliAnaSayfa: "На главную",
    siteNot: "Выберите команду — и вперёд! Каждая команда играет с одного телефона: прогресс и фото сохраняются на нём.",
    kurallarSite: "На каждую точку — {d} минут: дорога и задание вместе. Таймер стартует, когда вы завершаете предыдущую точку. На точке нажмите «Мы на точке», а после задания сфотографируйте команду с наградой.",
    onizlemeAdimSite: "После старта здесь появятся кнопки: «{v}» — по прибытии, затем «{f}» — точка завершена.",
    esyaNotOnizlemeSite: "Когда вы нажмёте «{v}», рядом с каждым предметом появится кнопка «{f}»: сфотографируйте каждую покупку отдельно.",
    onizlemeKediSite: "После старта под каждым примером появится кнопка «{f}». Найденные породы отмечаются здесь.",
    onizlemeBonusSite: "После старта здесь появится кнопка «{f}».",
    vgLink: "Вход для видеографа", vgBaslik: "Видеограф", vgKod: "Код видеографа", vgKodHata: "Неверный код.",
    vgPinAcik: "Только для видеографа. Введите свой код — панель покажет, где сейчас каждая команда и на каком она задании.",
    vgNot: "Панель только показывает, где каждая команда и что она делает, — ничего не меняет. «Маршрут» откроет путь пешком до точки.",
    vgLinkAcik: "Открывается по отдельному коду. Код сообщите видеографу лично.",
    vgTakimlar: "Команды", vgNoktalar: "Точки", vgNokta: "Точка {n}", vgNoktaya: "Маршрут", vgTakimaGit: "Где команда", vgHaritada: "На карте",
    vgSonra: "Дальше: {x}", vgVaris: "пришла в {s}", vgIlk: "Первая точка: {x}", vgBaslangic: "На старте: {x}", vgFinalYer: "Финал: {x}",
    vgSimdi: "Сейчас", vgKimseYok: "Сейчас здесь нет команды", vgSira: "Очередь команд", vgFinalBaslik: "Старт и финал",
    vgFinaleGiden: "Идут на финал", vgBitiren: "Финишировали", vgBaslamayan: "Ещё не стартовали",
    vgBen: "Где я", vgBenAcik: "Я на карте", vgUzak: "≈ {m} от вас", vgKonumIzin: "Нет доступа к геолокации телефона.", vgM: "м", vgKm: "км",
    tarifB: "Рецепт: {n} специй", tarifNot: "Как на бумажной карточке. Один участник — одна специя: отмерьте на весах и отметьте ✓. Турецкое название — для продавца. Итого ровно {g}\u00a0г.",
    tarifBaharat: "Специя", tarifGram: "Вес", tarifToplam: "Итого", gramK: "г", tarifIsaret: "Отмерено: {x}"
  },
  tr: {
    takimSec: "Takımınızı seçin", takim: "Takım", ilkNokta: "İlk nokta: {x}",
    yoneticiLink: "Yönetici paneli", rota: "Rotanız", baslangicN: "Başlangıç", finalN: "Final",
    kurallar: "Her nokta için {d} dakika: yol ve görev birlikte. Sayaç önceki noktayı bitirdiğiniz an başlar. Noktaya varınca lider «Noktaya vardık» düğmesine basar; görev bitince ödülle takım fotoğrafı çekilir.",
    takimAdi: "Takım adı (isteğe bağlı)", konumPaylas: "Yöneticiye konumumuzu göster (GPS)",
    basla: "Questi başlat", degistir: "Takımı değiştir",
    degistirOnay: "Takımı değiştirmek istiyor musunuz? Bu telefondaki ilerleme silinir.",
    devamOnay: "Takım {n} questi başka bir telefonda başlatmış. Kaldığı yerden devam edilsin mi?",
    fazYol: "Yolda", fazGorev: "Görev", fazFinal: "Finale", fazBitti: "Bitti", fazBekle: "Erken",
    bekleBaslik: "Erken bitirdiniz — sıradaki nokta açık", bekleAcik: "Plan saatiniz: {s}. İsterseniz hemen yola çıkabilirsiniz, ama o saate kadar noktada başka bir takım olabilir. Beklerseniz o saatte telefon titreşir ve noktanın {d} dakikası o zaman başlar. Bu arada yol görevlerini (bonus) yapabilirsiniz.",
    yolaCik: "Sıradaki noktaya yola çıkma zamanı!", dBekle: "Erken bitirdi, sıradaki: {x}",
    toplam: "Toplam", nokta: "Nokta", konumaGit: "Konuma git", hikaye: "Hikâye", gorevB: "Görev",
    artefakt: "Artefakt", kosul: "Koşul",
    onizlemeAdim: "Oyun başlayınca burada liderin ekranında düğmeler çıkar: varınca «{v}», görev bitince «{f}» — nokta tamamlanır.",
    yeniSurum: "Uygulamanın yeni sürümü var — yenilemek için dokunun", instaAc: "Yazıyı kopyala ve @{h} hesabını aç", instaYazi: "Paylaşım yazısı (Instagram'da gönderinin açıklamasına yapıştırın):", adimFoto: "Noktaya varınca düğmeye basın — bu varış kaydınızdır.", varisBtn: "Noktaya vardık", gorselBuyut: "Büyütmek için fotoğrafa dokunun", gorselYakin: "yakınlaştırmak için fotoğrafa dokunun", varisOnay: "Noktaya vardınız mı?", varisUzak: "Konumunuz noktaya yaklaşık {m} m uzak görünüyor.",
    adim1Baslik: "Noktaya varış", adim2Baslik: "Ödül fotoğrafı", adim2Acik: "Görev bitti mi? Takımı ödülle birlikte fotoğraflayın — nokta bu fotoğrafla tamamlanır.",
    odulFoto: "Ödül fotoğrafını yükle", fotoYok: "Fotoğrafsız bitir", fotoYokOnay: "Nokta fotoğrafsız tamamlansın mı?", kilitli: "{n}. noktadan sonra açılır",
    geri: "Geri", foto1: "Nokta", foto2: "Ödül", liderimBtn: "Liderim",
    fotoDegistir: "Fotoğrafı değiştir", fotoHazirlaniyor: "Fotoğraf hazırlanıyor…",
    fotoHata: "Fotoğraf okunamadı. Tekrar deneyin.",
    varis: "Varış {s}", tamamla: "Görev tamamlandı", tamamlaOnce: "Önce noktaya vardığınızı işaretleyin",
    artefaktAldik: "Artefaktı aldık: {a}", tamamlandi: "Tamamlandı · {s}", plan: "Plan",
    tumNoktalar: "Rotadaki tüm noktalar", yolGorevleri: "Bonus görevler",
    onizlemeNot: "Bir noktaya dokunup hikâyesini ve görevini inceleyebilirsiniz. Konum bağlantıları oyun başlayınca açılır.",
    yolGorevAcik: "Yolda ya da bütün ana görevlerden sonra yapılabilir; elmas kazandırır. Finalde elmaslar toplanır: eksik bir artefaktın yerine sayılabilir.", fotoEkle: "Fotoğraf ekle", kediBulundu: "Bulunan: {n}/{m}", kediYeniden: "Yeniden çek",
    esyaB: "Alınan eşyaların fotoğrafları — her biri ayrı", esyaSayac: "Fotoğraflanan: {n}/{m}",
    esyaNotOnizleme: "«{v}»a basınca liderin ekranında her eşyanın yanında «{f}» düğmesi çıkar: aldığınız her şeyi ayrı ayrı fotoğraflayın.",
    esyaNotVaris: "«{v}»a bastıktan sonra her eşyanın yanında «{f}» düğmesi çıkar.", esyaNotUye: "Eşyaların fotoğraflarını lider ekler; eklenenler burada görünür.",
    oEsya: "eşya fotoğrafı · {x}", fotoSayisi: "{n} fotoğraf",
    finalBaslik: "Tüm noktalar tamam!", finaleVardik: "Sarnıca vardık", bitisteSiniz: "Son noktanız Sarnıç'taydı; zaten bitiş noktasındasınız.",
    bitti: "Quest tamamlandı!", toplamSure: "Toplam süre", artefaktlar: "Artefaktlar", puan: "Elmas", elmasGir: "Elmas (fiziksel)",
    mektupBaslik: "Gevherli'den mektup", raporBtn: "Oyun raporu", raporBaslik: "Oyun raporu", raporTum: "Tüm takımların raporu",
    raporOzet: "Oyun özeti", raporBaslangic: "Başlangıç", raporBitis: "Bitiş", raporNokta: "Nokta", raporFotolar: "Hatıra fotoğrafları",
    raporRota: "Rota", raporVaris: "varış", raporTamam: "tamamlandı", raporYazdir: "PDF kaydet / yazdır", raporBitmedi: "quest tamamlanmadı",
    raporYok: "Bu takım henüz oyuna başlamadı.", raporYukleniyor: "Rapor yükleniyor…", raporHata: "Veriler yüklenemedi. İnternete bakıp sayfayı yenileyin.",
    raporTakimlar: "Takımlar", raporFotoSay: "Fotoğraf", raporTumu: "Tüm takımlar", raporPanel: "‹ Panel", raporBiten: "Tamamlayan",
    snkTamam: "kaydedildi", snkBekliyor: "gönderiliyor… ({n})", snkYok: "yalnızca bu telefonda",
    sureDoldu: "Süre doldu!", uzak: "noktaya {m} m",
    sifirlandi: "Yönetici takımınızın verilerini sıfırladı. Takımı yeniden seçin.",
    zatenBasladi: "Bu takımın oyunu başka bir telefonda zaten başlatıldı — kaldığı yerden devam ediliyor.",
    nasilB: "Nasıl oynanır", alfabeB: "Simge alfabesi", alfabeNot: "Zarftaki kartın aynısı: her simgenin altında onun Rus harfi var.",
    cumleB: "Şifreli cümle — {n} kelime", cumleNot: "Zarftaki kartın aynısı: her Türkçe kelimenin altında okunuşu var. Herkes en fazla bir kelime söyler, numara sırasıyla.", cumleAnlam: "Anlamı", cumleTam: "Cümlenin tamamı",
    onizlemeKedi: "Oyun başlayınca her örneğin altında «{f}» düğmesi çıkar: kedi fotoğraflarını lider de, takımın diğer oyuncuları da ekleyebilir. Bulunan türler burada işaretlenir.", onizlemeBonus: "Oyun başlayınca liderin ekranında burada «{f}» düğmesi çıkar.", uyeKedi: "Kedi fotoğraflarını takımdaki herkes ekleyebilir: bulduğunuz türün altındaki «{f}» düğmesine dokunun. Fotoğrafı lider ve koordinatör de görür.", liderKedi: "Kedi fotoğraflarını takımın diğer oyuncuları da kendi telefonlarından ekleyebilir; hepsi burada görünür.", uyeBonus: "Fotoğrafı takım lideri kendi telefonundan ekler.",
    uyeFotoRed: "Fotoğraf gönderilemedi: sunucu kabul etmedi. Bu fotoğrafı liderin eklemesini isteyin.",
    ipucuB: "İpuçları", ipucuNo: "İpucu {n}/{t}", ipucuIste: "İpucu iste ({n}/{t})", ipucuNot: "İlk ipucu açık. Seçtiğiniz çanta yanlış çıkarsa «İpucu iste»ye basın: sıradaki ipucu açılır (toplam {t}). İlk denemede bulursanız elmas.", ipucuOnizleme: "İlk ipucu aşağıda; ötekiler oyun sırasında «İpucu iste» düğmesiyle birer birer açılır.", ipucuOnay: "{n}. ipucu açılsın mı? Kural: sıradaki ipucu yalnızca başarısız bir denemeden sonra alınır.",
    veriYok: "Veriler yüklenemedi. Sayfayı dosya olarak değil, bağlantıdan açın.",
    kilitBaslik: "Kapalı", kilitMetin: "Bu sayfa şimdilik kapalı. Giriş kodunu yaz.", kilitKod: "Kod", kilitBtn: "Aç", kilitYanlis: "Kod yanlış.", kilitBekle: "Kontrol ediliyor…", kilitDestek: "Bu tarayıcı sayfayı açamıyor. Bağlantıyı Safari ya da Chrome ile aç.",
    sirada: "Sırada", gecikme: "gecikme",
    pinBaslik: "Yönetici girişi", giris: "Giriş", pinHata: "PIN yanlış", cikis: "Çıkış",
    canli: "Canlı", siralama: "Sıralama", rapor: "Rapor", ayarlar: "Ayarlar",
    sBasladi: "Başlayan", sBitirdi: "Bitiren", sGecikme: "Gecikmede", sFoto: "Fotoğraf",
    dBaslamadi: "Başlamadı", dYol: "Yolda: {x}", dGorev: "Noktada: {x}", dFinal: "Finale gidiyor", dBitti: "Bitirdi",
    once: "{x} önce", azOnce: "az önce", dk: "dk", sn: "sn",
    akis: "Olay akışı", akisBos: "Henüz olay yok.",
    oBasla: "questi başlattı", oVaris: "vardı · {x}", oBitis: "tamamladı · {x}", oBonus: "bonus fotoğraf · {x}", oFinal: "sarnıca vardı (final)",
    kNokta: "Nokta", kPlan: "Plan", kVaris: "Varış", kBitis: "Bitiş", kYol: "Yol", kGorev: "Görev",
    sifirla: "Takımı sıfırla", sifirlaOnay: "Takım {n} için tüm veriler (zamanlar, fotoğraflar) silinsin mi? Geri alınamaz.",
    tumunuSifirla: "Tüm takımların verilerini sil", tumunuOnay: "TÜM takımların verileri silinsin mi? Geri alınamaz.",
    konumlar: "Nokta konumları",
    dogrula: "konumu doğrulayın",
    dbYok: "Ortak veritabanı ayarlı değil (data.json → senkron_url). Yalnızca bu cihazdaki veriler görünür.",
    bagli: "canlı", kopuk: "bağlantı yok", kapat: "Kapat", takimEkrani: "← Takım ekranı",
    sira: "#", tamamNokta: "Nokta", sure: "Süre", gpsYok: "GPS yok", haritadaAc: "Haritada aç",
    konumAciklama: "Konumlar kilitli, burada değiştirilemez — yalnız görüntülenir. «Haritada aç» noktayı Google Maps'te gösterir.",
    baslaOnay: "Quest başlasın mı? Takımın sayacı hemen başlar.", geriAl: "Geri al", geriAlOnay: "Takım {n} için son işaret geri alınsın mı: «{x}»?",
    sureDolduUyari: "Bu noktanın süresi doldu — bitirip devam edin.",
    pinNot: "PIN, data.json içindeki yonetici_pin alanından değiştirilir.", pinNotGuvenli: "PIN ve lider kodları Firebase Authentication'da; değiştirmek için geliştiriciye yazın.", ozet: "Özet", dakikaFmt: "{m} dk",
    izleAcik: "Rotayı, görevleri ve sayacı izlemek için takımınızı seçin. Noktaları yalnızca takım lideri kendi özel linkiyle işaretler.",
    liderMisin: "Takım lideri misiniz?", liderAcik: "Organizatörün verdiği lider linkini açın veya kodu girin.",
    kodGir: "Lider kodunu gir", kod: "Lider kodu", liderOl: "Lider olarak gir", kodHata: "Bu takım için kod yanlış.",
    linkHata: "Lider linki geçersiz. Organizatörden yenisini isteyin.",
    yukleBaslik: "Uygulama olarak yükle", yukleAcik: "Ana ekranda simge olur, adres çubuğu olmadan tam ekran açılır.", yukleBtn: "Uygulamayı yükle",
    yukleIos: "Safari'de «Paylaş» düğmesine (oklu kare) basıp «Ana Ekrana Ekle»yi seçin.",
    yukleApk: "Android için APK indir", yukleApkNot: "Yükle düğmesi yok mu? APK dosyasını indirip bu kaynaktan yüklemeye izin verin.",
    izleyiciBant: "Takım üyesisiniz · noktalarda fotoğrafı lider yükler", liderBant: "Liderisiniz: bu takımın noktalarını yalnızca siz işaretlersiniz.",
    bekleniyor: "Başlangıç bekleniyor — takım lideri «Questi başlat»a basacak. Ekran kendiliğinden güncellenir.",
    liderFotoBekle: "Takım noktaya varınca lider işaretleyecek.", liderBitirecek: "Görev bitince lider işaretleyecek.",
    guncellendi: "güncellendi {x}", izleme: "takım üyesi", liderCikis: "Lider modundan çık",
    liderCikisOnay: "Bu telefonda lider modundan çıkılsın mı? Takımın verileri korunur; lider linkiyle tekrar girebilirsiniz.",
    linkler: "Linkler", ortakLink: "Tüm katılımcılar için ortak link", ortakAcik: "Katılımcılar takımını seçer; rotayı, görevleri ve sayacı yalnızca izler.",
    liderLinkleri: "Lider linkleri", liderUyari: "Her linki yalnızca o takımın liderine verin: linki açan herkes noktaları işaretleyebilir.",
    kopyala: "Kopyala", kopyalandi: "Kopyalandı ✓", yazdir: "🖨 Yazdır", liderLink: "lider",
    linkAcik: "Yazdırın veya gönderin: ortak linki herkese, lider linkini yalnızca o takımın liderine.",
    baskiPaketi: "📄 Tüm baskı kartları",
    kolListe: "Artefakt listesi", kazandiniz: "Kazandınız!", kutArtefakt: "Artefakt kazanıldı!", kutGorev: "Görev tamamlandı", kutDevam: "Devam",
    kutAlt: "«{x}» · artefakt: {n}/{m}", dinle: "Hikâyeyi dinle", durdur: "Durdur", lanetKalkti: "Lanet kaldırıldı",
    kartKaydet: "Hatıra kartını kaydet", kartHazirlaniyor: "Kart hazırlanıyor…", organizator: "Quest organizatörü", atla: "Geç",
    tabakB: "Tabaklar · {n}", tabakNo: "Yemek {n}",
    tadimY: "Tadım cevapları · {n} yemek", tadimUyari: "Yalnız organizatör ve koordinatörler için: oyunculara göstermeyin, gözleri bağlı tadıyorlar. Numaralar uygulamadaki «Yemek 1…» ile aynı.",
    fvBaslik: "Gevherli Hanım'dan bir mesaj", fvOynat: "Sesli izle", fvTekrar: "Gevherli Hanım'ın video mesajı",
    fotolarimiz: "Fotoğraflarımız", kutBonus: "Bonus fotoğraf eklendi", ekranLink: "Final ekranı",
    guvenlik: "Güvenlik", acikMod: "Açık mod: kodlar ve PIN telefonda kontrol edilir.", guvenliMod: "Güvenli mod: kodları ve PIN'i Firebase kontrol eder.",
    kurulumBtn: "Güvenli modu kur", kurulumTamam: "Hesaplar oluşturuldu. Şimdi aşağıdaki kuralları Firebase'e yapıştırın ve bana haber verin.",
    kurallarKopyala: "Kuralları kopyala", kurallarGoster: "Veritabanı kuralları (Firebase)", kurallarNot: "Firebase → Realtime Database → Rules: metnin tamamını eskisinin yerine yapıştırıp Publish'e basın. 11 Aralık sürümü: takım oyuncuları kedi fotoğrafı ekleyebilir.", girisHata: "Giriş yapılamadı. İnterneti kontrol edin.",
    ekBaslat: "Gösterimi başlat", ekTamEkran: "Tam ekran", ekFinalVideo: "Final videosu", ekSiralama: "Takım sıralaması", ekFotolar: "Quest fotoğrafları", ekFotoYok: "İlk fotoğraflar bekleniyor…",
    ekOlaylar: "Son olaylar", ekArtefakt: "{n} artefakt kazandı", ekFinal: "{n} sarnıca döndü!", ekBasladi: "başlangıçtan beri",
    refLink: "Referans oyunlar",
    kapaliBaslik: "Oyun sona erdi", kapaliMetin: "Tüm takımlara teşekkürler! Şu an aktif bir oyun yok; bir sonraki quest yine bu adreste açılacak.",
    kapaliYaz: "Ekibiniz için bir quest ister misiniz?", kapaliTelegram: "Telegram'dan yazın", kapaliAnaSayfa: "Ana sayfa",
    siteNot: "Takımınızı seçin ve başlayın! Her takım tek telefondan oynar: ilerleme ve fotoğraflar o telefonda saklanır.",
    kurallarSite: "Her nokta için {d} dakika: yol ve görev birlikte. Sayaç önceki noktayı bitirdiğiniz an başlar. Noktaya varınca «Noktaya vardık» düğmesine basın; görev bitince ödülle takım fotoğrafını çekin.",
    onizlemeAdimSite: "Oyun başlayınca burada düğmeler çıkar: varınca «{v}», görev bitince «{f}» — nokta tamamlanır.",
    esyaNotOnizlemeSite: "«{v}»a basınca her eşyanın yanında «{f}» düğmesi çıkar: aldığınız her şeyi ayrı ayrı fotoğraflayın.",
    onizlemeKediSite: "Oyun başlayınca her örneğin altında «{f}» düğmesi çıkar. Bulunan türler burada işaretlenir.",
    onizlemeBonusSite: "Oyun başlayınca burada «{f}» düğmesi çıkar.",
    vgLink: "Videograf girişi", vgBaslik: "Videograf", vgKod: "Videograf kodu", vgKodHata: "Kod yanlış.",
    vgPinAcik: "Yalnız videograf için. Kodunuzu girin: panel her takımın şu an nerede ve hangi görevde olduğunu gösterir.",
    vgNot: "Panel yalnız gösterir: her takım nerede ve ne yapıyor. Hiçbir şeyi değiştirmez. «Yol tarifi» noktaya yürüyüş yolunu açar.",
    vgLinkAcik: "Ayrı bir kodla açılır. Kodu videografa kendiniz söyleyin.",
    vgTakimlar: "Takımlar", vgNoktalar: "Noktalar", vgNokta: "Nokta {n}", vgNoktaya: "Yol tarifi", vgTakimaGit: "Takımın konumu", vgHaritada: "Haritada",
    vgSonra: "Sonra: {x}", vgVaris: "varış {s}", vgIlk: "İlk nokta: {x}", vgBaslangic: "Başlangıçta: {x}", vgFinalYer: "Final: {x}",
    vgSimdi: "Şimdi", vgKimseYok: "Şu an burada takım yok", vgSira: "Takımların sırası", vgFinalBaslik: "Başlangıç ve final",
    vgFinaleGiden: "Finale gidenler", vgBitiren: "Bitirenler", vgBaslamayan: "Henüz başlamayanlar",
    vgBen: "Neredeyim", vgBenAcik: "Ben haritada", vgUzak: "≈ {m} uzakta", vgKonumIzin: "Telefonun konum izni yok.", vgM: "m", vgKm: "km",
    tarifB: "Tarif: {n} baharat", tarifNot: "Basılı karttaki gibi. Bir oyuncu — bir baharat: terazide tartın ve ✓ ile işaretleyin. Toplam tam {g}\u00a0g.",
    tarifBaharat: "Baharat", tarifGram: "Gram", tarifToplam: "Toplam", gramK: "g", tarifIsaret: "Tartıldı: {x}"
  }
};
// Site sürümünde «…Site» adlı metin varsa o kullanılır (lider/takım üyesi geçmeyen, tek telefonlu anlatım)
// Oyuna özel metinler: data.json → metin.{tr,ru}.<anahtar> varsa motorun metninin yerine geçer (ör. «Artefakt» → «Delil»)
function t(k, v) {
  const o = VERI && VERI.metin ? VERI.metin[DIL] || VERI.metin.tr : null;
  let s;
  if (o && o[k] != null && o[k] !== "") s = o[k];
  else {
    if (typeof siteSurumu === "function" && siteSurumu() && METIN.tr[k + "Site"] != null) k += "Site";
    s = (METIN[DIL] && METIN[DIL][k]) ?? METIN.tr[k] ?? k;
  }
  if (v) for (const a in v) s = s.split("{" + a + "}").join(v[a]);
  return s;
}
// Çok dilli alan: {ru:"..", tr:".."}
function TL(o) {
  if (o == null) return "";
  if (typeof o === "string" || Array.isArray(o)) return o;
  return o[DIL] ?? o.tr ?? o.ru ?? "";
}
// Alt öğeli bonus (ör. kedi türleri): fotoğraf kaydındaki değer öğenin id'si; eski kayıtlarda true (öğesiz)
// Alt öğeli fotoğraflar: kedi bonusunun türleri (yol_gorevleri.X.kediler) ve Kaderle Pazarlık'ın eşyaları
// (istasyonlar.X.esyalar). Kayıt her ikisinde de bonus/X/<zaman> = öğe id; fotoğraf anahtarı b_X_<zaman>.
function bonusKaynak(bid) { const V = VERI || {}; return (V.yol_gorevleri || {})[bid] || (V.istasyonlar || {})[bid] || {}; }
function bonusOge(bid, v) {
  const g = bonusKaynak(bid);
  return typeof v === "string" ? (g.kediler || g.esyalar || []).find((x) => x.id === v) || null : null;
}
// «Mahallenin Koruyucuları · Tekir», «Kaderle Pazarlık · Tatlı bir şey»
function bonusEtiket(bid, v) { const o = bonusOge(bid, v); return TL(bonusKaynak(bid).baslik) + (o ? " · " + TL(o.ad) : ""); }
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
// İsteğe bağlı müşteri logosu: data.json → etkinlik.musteri = {"ad": "Şirket", "logo": "medya/musteri/logo.webp"}.
// Tanımlı değilse (varsayılan) hiçbir yerde görünmez. Görünür: kapak, bitiş ekranı, paylaşım görseli, final ekranı, rapor.
function musteri() { const m = ((VERI || {}).etkinlik || {}).musteri; return m && typeof m.logo === "string" && m.logo ? m : null; }
function musteriLogo(sinif) { const m = musteri(); return m ? '<img src="' + esc(m.logo) + '" alt="' + esc(m.ad || "") + '" class="' + esc(sinif || "musteri-logo") + '">' : ""; }
const $ = (id) => document.getElementById(id);

// ---------- Veri ----------
// İçerik güvencesi: data.json bozuk ya da eksik kaydedilirse telefonlar son sağlam sürümle
// çalışmaya devam eder; yönetici panelinde kırmızı uyarı çıkar.
const A_VERI = "gz_veri_saglam";
let VERI_SORUN = null; // { hatalar: [...], yedek: true/false }
function veriDenetle(v) {
  const h = [];
  if (!v || typeof v !== "object") return ["dosya boş"];
  if (!v.etkinlik || !v.etkinlik.ad) h.push("etkinlik.ad eksik");
  if (!v.baslangic || !isFinite(v.baslangic.lat) || !isFinite(v.baslangic.lng)) h.push("baslangic konumu eksik");
  const ist = v.istasyonlar && typeof v.istasyonlar === "object" ? v.istasyonlar : null;
  if (!ist || !Object.keys(ist).length) h.push("istasyonlar eksik");
  else for (const id in ist) {
    const n = ist[id] || {};
    if (!isFinite(n.lat) || !isFinite(n.lng)) h.push(id + ": konum (lat/lng) hatalı");
    if (n.gorsel !== undefined && typeof n.gorsel !== "string") h.push(id + ": gorsel bir dosya yolu olmalı");
    if (n.tabak !== undefined && !(Number.isInteger(n.tabak) && n.tabak > 0 && n.tabak <= 30)) h.push(id + ": tabak 1–30 arası tam sayı olmalı");
    for (const a of ["baslik", "gorev"]) for (const d of ["ru", "tr"]) if (!n[a] || !n[a][d] || !n[a][d].length) h.push(id + ": " + a + "." + d + " eksik");
  }
  const r = v.rotalar;
  if (!r || typeof r !== "object" || !Object.keys(r).length) h.push("rotalar eksik");
  else for (const t in r) {
    const x = r[t];
    if (!Array.isArray(x) || !x.length) { h.push("rota " + t + " boş"); continue; }
    x.forEach((id) => { if (!ist || !ist[id]) h.push("rota " + t + ": \"" + id + "\" adında nokta yok"); });
    if (new Set(x).size !== x.length) h.push("rota " + t + ": aynı nokta iki kez");
  }
  return h;
}
// Yeni sürüm uyarısı: açık kalan sayfa (arka planda bekleyen uygulama) eski kodla çalışmaya devam eder.
// sw.js'teki sürüm (?v=…) bu sayfanınkinden farklıysa altta «yenile» şeridi çıkar. Kendiliğinden yenilemez
// (fotoğraf yüklenirken sayfa gitmesin); dokununca yenilenir. Ağ yoksa sessizce geçer.
let surumSon = 0;
async function surumKontrol() {
  if (document.hidden || Date.now() - surumSon < 60000 || document.getElementById("surumSerit")) return;
  surumSon = Date.now();
  try {
    const r = await fetch("sw.js?surum=" + Date.now(), { cache: "no-store" });
    if (!r.ok) return;
    const m = (await r.text()).match(/\?v=([\w.-]+)/);
    if (!m || m[1] === UYGULAMA_SURUM || document.getElementById("surumSerit")) return;
    const s = document.createElement("button");
    s.type = "button";
    s.id = "surumSerit";
    s.className = "surum-serit";
    s.textContent = "⟳ " + t("yeniSurum");
    s.onclick = () => { s.disabled = true; location.reload(); };
    document.body.appendChild(s);
  } catch (e) {}
}
function surumIzle() {
  setTimeout(surumKontrol, 5000);
  setInterval(surumKontrol, 5 * 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) surumKontrol(); });
}
// Kapalı mod (oyunlar arası): data.json → etkinlik.kapali = true iken oyuncu sayfaları «Oyun sona erdi» gösterir;
// sunucuya bağlanmaz, konum almaz. Yönetici paneli, baskı ve referans sayfası açık kalır.
const ILETISIM_TELEGRAM = "https://t.me/invibeglobalistanbul";
// Site sürümü (data.json → etkinlik.site_surumu: true; questinvibe.com kopyası): lider kodu, takım üyesi izleme, ortak veritabanı,
// yönetici/rapor/videograf bağlantıları yok. Takımı seçen telefon oyunu oynar; ilerleme ve fotoğraflar o telefonda kalır.
function siteSurumu() { return !!(VERI && VERI.etkinlik && VERI.etkinlik.site_surumu === true); }
// Tek oyunculu oyun (data.json → etkinlik.tek_oyuncu = {takim, ad}): takım seçimi yok, telefon doğrudan oyuncunun
function tekOyuncu() { const x = VERI && VERI.etkinlik && VERI.etkinlik.tek_oyuncu; return x && x.takim ? x : null; }
// Süre baskısı yok (etkinlik.sure_yok): plan saati, geri sayım ve «süre doldu» uyarısı çıkmaz
function sureYok() { return !!(VERI && VERI.etkinlik && VERI.etkinlik.sure_yok === true); }
// Gizem modu (etkinlik.gizem): sıradaki duraklar gizli, cevaplı görevler ve mesajlar
function gizemModu() { return !!(VERI && VERI.etkinlik && VERI.etkinlik.gizem === true); }
// Finalin yeri: data.json → bitis (yoksa başlangıçla aynı yer, 1001'deki gibi)
function bitisNokta() { return (VERI && VERI.bitis) || VERI.baslangic; }
// Cevap karşılaştırma: büyük/küçük harf, Türkçe/Rusça harf farkları, boşluk ve noktalama önemsiz
function cevapNormal(x) {
  return String(x == null ? "" : x).toLocaleLowerCase("tr").replace(/[ıi̇]/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
    .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9а-я]/g, "");
}
function cevapDogru(n, x) {
  const c = cevapNormal(x);
  if (!c || !n || !n.cevap) return false;
  // kabul edilen cevap yazılanın içinde geçiyorsa da doğru (ör. «Eski Saat Kulesi» → saat kulesi); kısa cevaplarda birebir
  return (n.cevap.kabul || []).some((k) => { const a = cevapNormal(k); return a && (a === c || (a.length >= 4 && c.includes(a))); });
}
function oyunKapali() { return !!(VERI && VERI.etkinlik && VERI.etkinlik.kapali === true); }
// Basit sürüm (videograf, takım raporu): ana sayfaya yönlendiren kart
function kapaliKart() {
  return '<main class="kapali-sayfa"><div class="kart kapali-kart"><h2>' + esc(t("kapaliBaslik")) + "</h2><p>" + esc(t("kapaliMetin")) + "</p>" +
    '<a class="btn ana" href="./">' + esc(t("kapaliAnaSayfa")) + "</a></div></main>";
}
async function veriYukle() {
  let v = null, hatalar = [], icerik = false;
  try {
    const r = await fetch("veri.json?t=" + Date.now());
    if (!r.ok) throw new Error("HTTP " + r.status);
    const txt = await r.text();
    icerik = true;
    try {
      let j = JSON.parse(txt);
      // şifreli içerik: anahtar yoksa ya da tutmuyorsa kilit ekranı (app.js)
      if (typeof kilitZarfMi === "function" && kilitZarfMi(j)) {
        const acik = kilitDestek() ? await kilitAc(j) : null;
        if (acik == null) { const h = new Error("kilitli"); h.kilit = { zarf: j, destek: kilitDestek() }; throw h; }
        j = JSON.parse(acik);
      }
      v = j;
      hatalar = veriDenetle(v);
    } catch (e) {
      if (e.kilit) throw e;
      v = null; hatalar = ["yazım hatası (virgül, tırnak, parantez): " + e.message];
    }
  } catch (e) {
    if (e.kilit) throw e;
    hatalar = ["indirilemedi: " + e.message];
  }
  if (v && !hatalar.length) {
    VERI_SORUN = null;
    try { localStorage.setItem(A_VERI, JSON.stringify(v)); } catch (e) {}
  } else {
    let yedek = null;
    try { yedek = JSON.parse(localStorage.getItem(A_VERI) || "null"); } catch (e) {}
    if (yedek && !veriDenetle(yedek).length) v = yedek;
    if (!v) throw new Error("veri.json: " + hatalar.join("; "));
    VERI_SORUN = icerik ? { hatalar, yedek: v === yedek } : null;
  }
  VERI = v;
  return VERI;
}
function nokta(id) {
  if (!VERI) return null;
  if (id === VERI.baslangic.id) return VERI.baslangic;
  if (VERI.bitis && id === VERI.bitis.id) return VERI.bitis;
  return VERI.istasyonlar[id] || null;
}
function noktaAdi(id) {
  const n = nokta(id);
  if (!n) return id;
  return n.baslik ? TL(n.baslik) : TL(n.ad);
}
function rotaAl(takim, kayit) {
  const r = kayit && Array.isArray(kayit.rota) ? kayit.rota : VERI.rotalar[takim];
  return (r || []).filter((id) => VERI.istasyonlar[id]);
}
function takimNolari() {
  return Object.keys(VERI.rotalar).sort((a, b) => a - b);
}
// Takım renkleri: yağmurlukların renkleri (organizatörün 9 Aralık fotoğraflarından). Takım n = TAKIM_RENK[n-1].
// yazi: rengin üstündeki yazı (açık renklerde koyu). Ad: «1. Sarı takım» / «1. Жёлтая команда»; takım kendi adını da yazabilir.
const TAKIM_RENK = [
  { hex: "#d9a21f", yazi: "#241b06", tr: "Sarı", ru: "Жёлтая" },
  { hex: "#c8302a", yazi: "#ffffff", tr: "Kırmızı", ru: "Красная" },
  { hex: "#1a66b0", yazi: "#ffffff", tr: "Mavi", ru: "Синяя" },
  { hex: "#5e6130", yazi: "#ffffff", tr: "Yeşil", ru: "Зелёная" },
  { hex: "#46309a", yazi: "#ffffff", tr: "Mor", ru: "Фиолетовая" },
  { hex: "#cc86be", yazi: "#2a1426", tr: "Pembe", ru: "Розовая" },
  { hex: "#6b2233", yazi: "#ffffff", tr: "Bordo", ru: "Бордовая" },
  { hex: "#262a45", yazi: "#ffffff", tr: "Lacivert", ru: "Тёмно-синяя" },
  { hex: "#575a5f", yazi: "#ffffff", tr: "Gri", ru: "Серая" },
  { hex: "#18191a", yazi: "#ffffff", tr: "Siyah", ru: "Чёрная" }
];
function takimRenk(n) {
  const i = parseInt(n, 10) - 1, k = TAKIM_RENK.length;
  return TAKIM_RENK[((i % k) + k) % k] || TAKIM_RENK[0];
}
function renkStil(n) { const c = takimRenk(n); return "--renk:" + c.hex + ";--renk-yazi:" + c.yazi; }
// renk adıyla takım: «Sarı takım» / «Жёлтая команда»; numaralı: «1. Sarı takım»
function takimRenkAdi(n, dil) { const c = takimRenk(n); return (dil || DIL) === "tr" ? c.tr + " takım" : c.ru + " команда"; }
function takimEtiket(n, dil) { return n + ". " + takimRenkAdi(n, dil); }
// takım kendi adını yazdıysa ardına eklenir; numara rozeti yanında numarasız (takimRenkTamAd)
function takimTamAd(n, ad, dil) { return takimEtiket(n, dil) + (ad ? " · " + ad : ""); }
function takimRenkTamAd(n, ad, dil) { return takimRenkAdi(n, dil) + (ad ? " · " + ad : ""); }

// ---------- Güvenli mod (Firebase Authentication REST) ----------
// data.json → etkinlik.firebase_api_key + guvenli:true olunca aktif. Yoksa açık mod (eski davranış).
const GUVEN = {
  anahtar: "gz_oturum",
  kurulum: false,
  oturum: null,
  key() { return ((VERI && VERI.etkinlik.firebase_api_key) || "").trim(); },
  aktif() { return !siteSurumu() && !!this.key() && (!!VERI.etkinlik.guvenli || this.kurulum); },
  alan() { return VERI.etkinlik.hesap_alani || "invibequest.app"; },
  oku() { if (this.oturum) return this.oturum; try { this.oturum = JSON.parse(localStorage.getItem(this.anahtar)); } catch (e) {} return this.oturum; },
  yaz(o) { this.oturum = o; try { o ? localStorage.setItem(this.anahtar, JSON.stringify(o)) : localStorage.removeItem(this.anahtar); } catch (e) {} },
  async post(url, govde, form) {
    const r = await fetch(url + "?key=" + encodeURIComponent(this.key()), {
      method: "POST",
      headers: { "Content-Type": form ? "application/x-www-form-urlencoded" : "application/json" },
      body: form ? new URLSearchParams(govde).toString() : JSON.stringify(govde)
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error((j.error && j.error.message) || "HTTP " + r.status); e.kod = e.message; throw e; }
    return j;
  },
  idUrl(yol) { return (VERI.etkinlik.auth_url || "https://identitytoolkit.googleapis.com") + "/v1/" + yol; },
  kaydet(j, email) {
    const o = { email: email || j.email || "", idToken: j.idToken || j.id_token, refreshToken: j.refreshToken || j.refresh_token,
      exp: Date.now() + (+(j.expiresIn || j.expires_in || 3600)) * 1000 - 120000 };
    this.yaz(o);
    return o;
  },
  async giris(email, sifre) { return this.kaydet(await this.post(this.idUrl("accounts:signInWithPassword"), { email, password: sifre, returnSecureToken: true }), email); },
  async kayit(email, sifre) { return this.post(this.idUrl("accounts:signUp"), { email, password: sifre, returnSecureToken: true }); },
  // aynı anda gelen istekler tek anonim hesap paylaşır
  anonim() {
    if (!this._anon) this._anon = this.post(this.idUrl("accounts:signUp"), { returnSecureToken: true })
      .then((j) => {
        // bu arada lider/yönetici giriş yaptıysa onun oturumu korunur (anonim onu asla ezmez)
        const o = this.oku();
        return o && o.email ? o : this.kaydet(j, "");
      }).finally(() => { this._anon = null; });
    return this._anon;
  },
  async yenile(o) {
    const url = (VERI.etkinlik.token_url || "https://securetoken.googleapis.com") + "/v1/token";
    return this.kaydet(await this.post(url, { grant_type: "refresh_token", refresh_token: o.refreshToken }, true), o.email);
  },
  // İzleyici hesap açmadan okur (Firebase aynı IP'den saatte 100 yeni hesap sınırı koyar;
  // 150 kişi aynı Wi-Fi'de olabilir). Kurallar okumak için giriş isterse istek() bir kez anonime düşer.
  async token() {
    if (!this.aktif()) return null;
    let o = this.oku();
    if (!o || !o.refreshToken) return null;
    if (Date.now() > o.exp) {
      try { o = await this.yenile(o); } catch (e) { if (!o.email) { this.yaz(null); return null; } throw e; }
    }
    return o.idToken;
  },
  cikis() { this.yaz(null); },
  eposta(rol, n) { return (rol === "yonetici" ? "yonetici" : "takim" + n) + "@" + this.alan(); },
  sifre(rol, deger) { return rol === "yonetici" ? "quest#" + String(deger).trim() : String(deger).replace(/\s+/g, "").toUpperCase(); }
};
// PIN formu: sayfa hazır olmadan gönderilirse (yavaş bağlantı) kaybolmaz, hazır olunca işlenir;
// doğrulama sürerken düğme kilitli kalır (çift basma yok)
function pinFormuBagla(form, isle) {
  const btn = form.querySelector("button");
  form.onsubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (btn && btn.disabled) return;
    if (btn) btn.disabled = true;
    try { await isle(); } finally { if (btn) btn.disabled = false; }
  };
  if (window.pinBekliyor) { window.pinBekliyor = false; form.onsubmit(); }
}
// Lider kodunu doğrular (güvenli modda Firebase'e giriş yaparak)
async function liderDogrula(n, kod) {
  if (!GUVEN.aktif()) {
    const k = (VERI.lider_kodlari || {})[n];
    return !!k && String(kod || "").replace(/\s+/g, "").toUpperCase() === String(k).toUpperCase();
  }
  try { await GUVEN.giris(GUVEN.eposta("lider", n), GUVEN.sifre("lider", kod)); return true; }
  catch (e) { if (/INVALID|PASSWORD|NOT_FOUND|CREDENTIAL/.test(e.kod || "")) return false; throw e; }
}
// Yönetici PIN'ini doğrular; başarılıysa lider kodlarını da yükler
async function yoneticiDogrula(pin) {
  if (!GUVEN.aktif()) {
    const ok = String(pin || "").trim() === String(VERI.etkinlik.yonetici_pin);
    if (ok) try { localStorage.setItem("gz_yonetici", String(pin).trim()); } catch (e) {}
    return ok;
  }
  try { await GUVEN.giris(GUVEN.eposta("yonetici"), GUVEN.sifre("yonetici", pin)); }
  catch (e) { if (/INVALID|PASSWORD|NOT_FOUND|CREDENTIAL/.test(e.kod || "")) return false; throw e; }
  await liderKodlariYukle();
  return true;
}
// Daha önce giriş yapılmış mı (sayfa yenilenince PIN sormamak için)
async function yoneticiOturumu() {
  if (!GUVEN.aktif()) {
    let k = null;
    try { k = localStorage.getItem("gz_yonetici"); } catch (e) {}
    return String(k || "").trim() === String(VERI.etkinlik.yonetici_pin);
  }
  const o = GUVEN.oku();
  if (!o || o.email !== GUVEN.eposta("yonetici")) return false;
  try { await GUVEN.token(); await liderKodlariYukle(); return true; } catch (e) { return false; }
}
async function liderKodlariYukle() {
  if (GUVEN.aktif()) { try { VERI.lider_kodlari = (await DB.get("gizli/kodlar")) || {}; } catch (e) { VERI.lider_kodlari = VERI.lider_kodlari || {}; } }
}
function yoneticiCikis() {
  try { localStorage.removeItem("gz_yonetici"); } catch (e) {}
  if (GUVEN.aktif()) GUVEN.cikis();
}

// ---------- Sunucu (Firebase Realtime Database REST API) ----------
const DB = {
  url() {
    if (siteSurumu()) return null; // site sürümü ortak veritabanına hiç yazmaz/okumaz
    const u = (VERI && VERI.etkinlik.senkron_url || "").trim().replace(/\/+$/, "");
    return u || null;
  },
  var() { return !!this.url(); },
  // sure: zayıf şebekede asılı kalan istek kuyruğu kilitlemesin diye zaman sınırı (ms)
  async istek(method, yol, govde, sure) {
    const u = this.url();
    if (!u) throw new Error("sunucu yok");
    const ac = typeof AbortController === "function" ? new AbortController() : null;
    const opt = { method, headers: {}, signal: ac ? ac.signal : undefined };
    if (govde !== undefined) { opt.body = JSON.stringify(govde); opt.headers["Content-Type"] = "application/json"; }
    const tk = await GUVEN.token();
    const z = ac ? setTimeout(() => ac.abort(), sure || 20000) : 0;
    try {
      const r = await fetch(u + "/" + yol + ".json" + (tk ? "?auth=" + encodeURIComponent(tk) : ""), opt);
      if (r.status === 401 && !tk && GUVEN.aktif()) {
        clearTimeout(z);
        // anonim giriş Firebase'de kapalıysa (ya da reddedilirse) izin hatası olarak döner: kuyruk takılmasın; ağ hatası aynen fırlar
        try { await GUVEN.anonim(); } catch (e) { if (e.kod) throw new Error("HTTP 401 " + e.kod); throw e; }
        return this.istek(method, yol, govde, sure);
      }
      if (!r.ok) throw new Error("HTTP " + r.status);
      const txt = await r.text();
      return txt ? JSON.parse(txt) : null;
    } finally { clearTimeout(z); }
  },
  get(yol) { return this.istek("GET", yol); },
  put(yol, v) { return this.istek("PUT", yol, v); },
  patch(yol, v) { return this.istek("PATCH", yol, v); },
  sil(yol) { return this.istek("DELETE", yol); },

  // Canlı izleme: önce EventSource (akış), olmazsa 10 sn'de bir sorgu
  izle(yol, cb, durumCb) {
    let agac = null, es = null, zaman = null, hataSay = 0, kapali = false;
    const bildir = () => cb(agac);
    const sorgula = async () => {
      try { agac = await this.get(yol); durumCb && durumCb(true); bildir(); }
      catch (e) { durumCb && durumCb(false); }
    };
    const yokla = () => { clearInterval(zaman); sorgula(); zaman = setInterval(sorgula, 10000); };
    if (typeof EventSource === "undefined") { yokla(); return { kapat() { clearInterval(zaman); } }; }
    const ac = async () => {
      if (kapali) return;
      let tk = null;
      try { tk = await GUVEN.token(); } catch (e) { durumCb && durumCb(false); setTimeout(ac, 10000); return; }
      es = new EventSource(this.url() + "/" + yol + ".json" + (tk ? "?auth=" + encodeURIComponent(tk) : ""));
      const isle = (patch) => (ev) => {
        try {
          const m = JSON.parse(ev.data);
          if (!m) return;
          hataSay = 0;
          agac = agacUygula(agac, m.path, m.data, patch);
          durumCb && durumCb(true);
          bildir();
        } catch (e) {}
      };
      es.addEventListener("put", isle(false));
      es.addEventListener("patch", isle(true));
      es.addEventListener("keep-alive", () => durumCb && durumCb(true));
      // jeton süresi dolunca Firebase akışı keser: yenileyip yeniden bağlan
      const yeniden = () => { es.close(); const o = GUVEN.oku(); if (o) { o.exp = 0; GUVEN.yaz(o); } setTimeout(ac, 500); };
      es.addEventListener("auth_revoked", yeniden);
      es.addEventListener("cancel", yeniden);
      let anonDenendi = false;
      es.onerror = async () => {
        durumCb && durumCb(false);
        // kurallar okumak için giriş istiyorsa bir kez anonim oturumla yeniden bağlan
        if (!tk && GUVEN.aktif() && !anonDenendi) { anonDenendi = true; es.close(); try { await GUVEN.anonim(); } catch (e) {} setTimeout(ac, 300); return; }
        if (++hataSay >= 4) { es.close(); yokla(); }
      };
    };
    ac();
    return { kapat() { kapali = true; es && es.close(); clearInterval(zaman); } };
  }
};
// Akıştan gelen put/patch olaylarını yerel ağaca uygular
function agacUygula(kok, yol, veri, patch) {
  const p = String(yol || "/").split("/").filter(Boolean);
  if (patch) {
    for (const k in veri || {}) kok = agacKoy(kok, p.concat(k.split("/").filter(Boolean)), veri[k]);
    return kok;
  }
  return agacKoy(kok, p, veri);
}
function agacKoy(kok, p, v) {
  if (!p.length) return v;
  const o = kok && typeof kok === "object" ? Array.isArray(kok) ? Object.assign({}, kok) : kok : {};
  const [b, ...geri] = p;
  const yeni = agacKoy(o[b], geri, v);
  if (yeni === null || yeni === undefined) delete o[b]; else o[b] = yeni;
  return Object.keys(o).length ? o : null;
}

// ---------- Zaman ----------
function saat(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleTimeString(DIL === "tr" ? "tr-TR" : "ru-RU", { hour: "2-digit", minute: "2-digit" });
}
// Elmas: yönetici, koordinatörün bildirdiği fiziksel elmas sayısını girer; ekranlarda dijital karşılığı gösterilir (1 elmas = 1.000)
const ELMAS_KAT = 1000;
function elmasYaz(n) {
  const v = Math.round((+n || 0) * ELMAS_KAT);
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, DIL === "ru" ? "\u00a0" : ".");
}
function sureYaz(ms) {
  const neg = ms < 0;
  let s = Math.floor(Math.abs(ms) / 1000);
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  const pad = (x) => String(x).padStart(2, "0");
  return (neg ? "+" : "") + (h ? h + ":" + pad(m) : pad(m)) + ":" + pad(s);
}
function dakika(ms) { return ms == null ? "—" : Math.max(0, Math.round(ms / 60000)) + " " + t("dk"); }
function onceYaz(ts, simdi = Date.now()) {
  if (!ts) return "—";
  const d = Math.floor((simdi - ts) / 1000);
  if (d < 45) return t("azOnce");
  if (d < 3600) return t("once", { x: Math.round(d / 60) + " " + t("dk") });
  return t("once", { x: Math.floor(d / 3600) + ":" + String(Math.floor((d % 3600) / 60)).padStart(2, "0") });
}
// Her nokta için tek süre: yol + görev birlikte (önceki nokta bitince başlar)
function noktaDk() { const e = VERI.etkinlik; return e.nokta_dk || ((e.yol_dk || 10) + (e.gorev_dk || 5)); }
function noktaMs() { return noktaDk() * 60000; }
// i. istasyonun planlanan zaman dilimi (başlangıçtan itibaren)
function planDilim(baslangic, i) {
  const bas = baslangic + i * noktaMs();
  return [bas, bas + noktaMs()];
}

// Bir takımın anlık durumu (takım ekranı ve yönetici aynı hesabı kullanır)
function slotBekle() { return !(VERI && VERI.etkinlik && VERI.etkinlik.slot_bekle === false); }
function durumHesapla(k, rota, simdi = Date.now()) {
  if (!k || !k.baslangic) return { faz: "baslamadi", tamam: 0 };
  const ad = k.adimlar || {};
  let onceki = k.baslangic;
  for (let i = 0; i < rota.length; i++) {
    const a = ad[rota[i]] || {};
    if (!a.bitis) {
      // Erken biten takım sıradaki noktaya plan saatinden önce gitmez: o nokta o saate kadar başka
      // takımda (rotalar her dilimde 10 takımı 10 ayrı noktaya koyar). Süresi plan saatinde başlar.
      const plan = k.baslangic + i * noktaMs();
      if (slotBekle() && onceki < plan) {
        if (!a.varis && simdi < plan) return { faz: "bekle", i, id: rota[i], bas: onceki, plan, limit: plan - onceki, kalan: plan - simdi, tamam: i };
        // Erken varan takımın süresi de plan saatinde başlar: kendi dilimi (Plan HH:MM–HH:MM) bitmeden «gecikme» yazmaz
        // (eskiden varıştan başlıyordu: 14:09'da varan takım, dilimi 14:31'de başlarken «+7 dk gecikme» görüyordu)
        return { faz: a.varis ? "gorev" : "yol", i, id: rota[i], bas: plan, limit: noktaMs(), kalan: noktaMs() - (simdi - plan), tamam: i };
      }
      return { faz: a.varis ? "gorev" : "yol", i, id: rota[i], bas: onceki, limit: noktaMs(), kalan: noktaMs() - (simdi - onceki), tamam: i };
    }
    onceki = a.bitis;
  }
  if (!k.final) return { faz: "final", i: rota.length, bas: onceki, limit: noktaMs(), kalan: noktaMs() - (simdi - onceki), tamam: rota.length };
  return { faz: "bitti", tamam: rota.length, toplam: k.final - k.baslangic };
}

// ---------- Konum ----------
function haritaLink(lat, lng) {
  return "https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=" + lat + "," + lng;
}
function mesafe(a, b) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(x)));
}

// ---------- Fotoğraf ----------
// Telefondan gelen büyük fotoğrafı küçültür: {buyuk, kucuk} (JPEG data URL)
async function fotoHazirla(dosya) {
  const url = URL.createObjectURL(dosya);
  try {
    const img = await new Promise((ok, hata) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = hata;
      i.src = url;
    });
    const ciz = (max, q) => {
      const o = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.naturalWidth * o));
      c.height = Math.max(1, Math.round(img.naturalHeight * o));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", q);
    };
    return { buyuk: ciz(1280, 0.72), kucuk: ciz(320, 0.6) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ---------- Oyun sonu: Gevherli'nin teşekkür mektubu (bitiş ekranı ve rapor sayfası) ----------
function tesekkurMetni(n, ad) {
  const m = VERI && VERI.tesekkur;
  if (!m) return null;
  const takim = takimRenkAdi(n) + (ad ? " «" + ad + "»" : "");
  return { hitap: TL(m.hitap || {}).replace("{n}", takim), paragraflar: m[DIL] || m.ru || [], imza: TL(m.imza || {}) };
}
function tesekkurHTML(n, ad) {
  const m = tesekkurMetni(n, ad);
  if (!m) return "";
  return '<div class="mektup-kart"><p class="mk-ust">' + esc(t("mektupBaslik")) + '</p><p class="mk-hitap">' + esc(m.hitap) + "</p>" +
    m.paragraflar.map((p) => "<p>" + esc(p) + "</p>").join("") + '<p class="mk-imza">' + esc(m.imza) + "</p></div>";
}

// ---------- Ortak arayüz ----------
function dilDugmeleri(kutu, sonra) {
  kutu.innerHTML = "";
  ["ru", "tr"].forEach((d) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = d.toUpperCase();
    b.className = "dil-btn" + (d === DIL ? " secili" : "");
    b.setAttribute("aria-pressed", d === DIL);
    b.onclick = () => { dilDegistir(d); dilDugmeleri(kutu, sonra); sonra(); };
    kutu.appendChild(b);
  });
}
// yakin: görev fotoğrafı gibi ayrıntı aranan resimlerde dokununca o noktaya yakınlaşır, parmakla gezilir
function fotoGoster(src, baslik, yakin) {
  let k = $("lightbox");
  if (!k) {
    k = document.createElement("div");
    k.id = "lightbox";
    k.className = "lightbox";
    k.innerHTML = '<button type="button" class="lb-kapat" aria-label="×">×</button><img alt=""><p></p>';
    k.onclick = (e) => { if (e.target === k || e.target.classList.contains("lb-kapat")) k.classList.remove("acik", "yakin"); };
    const img = k.querySelector("img");
    img.onclick = (e) => {
      if (!k.classList.contains("yakinlasir")) return;
      const r = img.getBoundingClientRect(), ox = (e.clientX - r.left) / r.width, oy = (e.clientY - r.top) / r.height;
      if (k.classList.toggle("yakin")) requestAnimationFrame(() => {
        k.scrollLeft = ox * img.offsetWidth - k.clientWidth / 2;
        k.scrollTop = oy * img.offsetHeight - k.clientHeight / 2;
      });
    };
    document.body.appendChild(k);
  }
  k.querySelector("img").src = src;
  k.querySelector("p").textContent = baslik || "";
  k.classList.remove("yakin");
  k.classList.toggle("yakinlasir", !!yakin);
  k.classList.add("acik");
  return k.querySelector("img");
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { const k = $("lightbox"); if (k) k.classList.remove("acik", "yakin"); }
});

// ---------- Sesli anlatım (tarayıcının kendi sesi) ----------
function sesVar() { return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined"; }
function dinleBtn(metin) {
  if (!sesVar()) return "";
  return '<button type="button" class="dinle-btn" data-metin="' + esc(metin) + '">' + (typeof ikon === "function" ? ikon("ses") : "") + "<span>" + esc(t("dinle")) + "</span></button>";
}
let sesBtn = null;
function dinleBagla(kok) {
  (kok || document).querySelectorAll(".dinle-btn").forEach((b) => {
    b.onclick = (e) => {
      e.preventDefault();
      const ss = window.speechSynthesis;
      if (sesBtn === b && ss.speaking) { ss.cancel(); return; }
      ss.cancel();
      const u = new SpeechSynthesisUtterance(b.dataset.metin);
      const dil = DIL === "tr" ? "tr" : "ru";
      u.lang = dil === "tr" ? "tr-TR" : "ru-RU";
      const ses = ss.getVoices().find((v) => (v.lang || "").toLowerCase().startsWith(dil));
      if (ses) u.voice = ses;
      u.rate = 0.95;
      const ayarla = (calisiyor) => { b.classList.toggle("calisiyor", calisiyor); b.querySelector("span").textContent = t(calisiyor ? "durdur" : "dinle"); };
      if (sesBtn && sesBtn !== b) { sesBtn.classList.remove("calisiyor"); sesBtn.querySelector("span").textContent = t("dinle"); }
      sesBtn = b;
      u.onend = u.onerror = () => ayarla(false);
      ayarla(true);
      ss.speak(u);
    };
  });
}
function swKaydet() {
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(() => {});
}

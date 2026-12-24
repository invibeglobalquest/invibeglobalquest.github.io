"""Privacy / KVKK notice (tr, en, ru) and the legal-entity line of the footer.

Company data is read from _src/legal.json (ticari unvan, vergi dairesi, vergi no, MERSIS). Empty fields are simply left out
of the page and the footer, so nothing invented is ever published. Fill the file in and rebuild.
Body items: a str is a paragraph, a list is a bullet list. '{CONTROLLER}' is replaced by the company line.
"""
LABELS = {
    'tr': {'unvan': 'Ticari unvan', 'vd': 'Vergi dairesi', 'vn': 'Vergi no', 'mersis': 'MERSİS no', 'isletme': 'İşletme adı', 'esnaf': 'Esnaf ve Sanatkâr Sicil No', 'oda': 'Oda'},
    'en': {'unvan': 'Company name', 'vd': 'Tax office', 'vn': 'Tax no.', 'mersis': 'MERSIS no.', 'isletme': 'Trade name', 'esnaf': 'Tradesmen register no.', 'oda': 'Chamber'},
    'ru': {'unvan': 'Наименование', 'vd': 'Налоговый орган', 'vn': 'Налоговый номер', 'mersis': 'MERSIS №', 'isletme': 'Название предприятия', 'esnaf': 'Esnaf реестр №', 'oda': 'Палата'},
}
ADDRESS = 'Küçükbakkalköy Mah. Kayışdağı Cad. Allianz Plaza No: 1/108, Ataşehir / İstanbul'
EMAIL = 'i@invibeglobal.ru'
PHONE = '+90 533 018 97 70'

TEXT = {
 'tr': {
  'crumb': 'Gizlilik ve KVKK', 'seo': 'Gizlilik ve KVKK Aydınlatma Metni',
  'desc': 'InvibeGlobal web sitesi ve iletişim formu için gizlilik politikası ve 6698 sayılı KVKK kapsamında aydınlatma metni.',
  'h1': 'Gizlilik ve KVKK aydınlatma metni',
  'lead': 'İletişim formunu kullandığınızda kişisel verilerinizin nasıl işlendiğini ve haklarınızı burada bulabilirsiniz.',
  'updated': 'Son güncelleme: 24 Aralık 2026',
  'body': [
   ('1. Veri sorumlusu', [
     '6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) uyarınca veri sorumlusu InvibeGlobal\'dır.',
     '{CONTROLLER}',
     'Adres: ' + ADDRESS + '. Telefon: ' + PHONE + '. E-posta: ' + EMAIL + '.']),
   ('2. İşlenen kişisel veriler', [
     'İletişim formunda sizin girdiğiniz bilgiler: ad soyad, şirket, telefon veya Telegram bilgisi, e-posta, şehir, katılımcı sayısı, yaklaşık tarih ve talep metni.',
     'WhatsApp, Telegram veya e-posta ile yazarsanız, bu kanalda paylaştığınız bilgiler (ad, numara/kullanıcı adı, mesaj içeriği).',
     'Siteyi ziyaret ettiğinizde barındırma altyapısı tarafından güvenlik ve performans için teknik veriler (IP adresi, tarayıcı türü, istek zamanı) işlenebilir.']),
   ('3. İşleme amaçları ve hukuki sebepler', [[
     'Talebinizi yanıtlamak, teklif hazırlamak ve sizinle iletişim kurmak (KVKK m.5/2-c: sözleşmenin kurulması için gerekli olması; m.5/2-f: meşru menfaat).',
     'Etkinlik hizmetinin planlanması ve yürütülmesi (m.5/2-c).',
     'Sitenin güvenliğinin ve kötüye kullanımın (spam, bot) önlenmesi (m.5/2-f).',
     'Yasal yükümlülüklerin yerine getirilmesi (m.5/2-ç).']]),
   ('4. Verilerin aktarılması', [
     'Verileriniz satılmaz ve pazarlama amacıyla üçüncü kişilerle paylaşılmaz. Aşağıdaki hizmet sağlayıcılar yalnızca hizmetin sunulması için kullanılır:',
     ['Cloudflare: site barındırma, güvenlik, form iletiminin ve e-posta yönlendirmesinin yapılması (yurt dışında sunucular bulunabilir).',
      'E-posta sağlayıcımız: formdan gelen talebin e-posta kutumuza ulaşması.',
      'WhatsApp veya Telegram: yalnızca sizin bu kanallardan yazmanız halinde, ilgili hizmetin kendi koşullarıyla.'],
     'Yurt dışına aktarım, KVKK m.9 uyarınca açık rızanız veya kanunda öngörülen diğer şartlar çerçevesinde gerçekleşir. Form göndermeniz, talebinizin bu altyapı üzerinden iletilmesi anlamına gelir.']),
   ('5. Saklama süresi', [
     'Talep ve yazışmalarınız, amaç için gerekli olduğu süre ve yasal saklama yükümlülüklerimiz boyunca saklanır; süre sonunda silinir, yok edilir veya anonim hale getirilir.']),
   ('6. Çerezler ve benzeri teknolojiler', [
     'Sitemiz reklam veya takip amaçlı çerez kullanmaz. Dil tercihiniz yalnızca tarayıcınızın yerel depolamasında saklanır ve sunucuya gönderilmez. Barındırma altyapısı güvenlik ve performans için zorunlu teknik kayıtlar tutabilir. Ayrıca Cloudflare Web Analytics ile sayfa görüntüleme, performans, ülke ve tarayıcı türü gibi toplu ziyaret istatistikleri ölçülür; Cloudflare\'in belgelerine göre bu ölçüm çerez veya tarayıcı depolaması kullanmaz ve ziyaretçiyi siteler arasında takip etmez.']),
   ('7. Haklarınız (KVKK m.11)', [
     'Veri sorumlusuna başvurarak şunları talep edebilirsiniz:',
     ['Kişisel verilerinizin işlenip işlenmediğini öğrenme ve bilgi talep etme',
      'İşlenme amacını ve amaca uygun kullanılıp kullanılmadığını öğrenme',
      'Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme',
      'Eksik veya yanlış işlenmişse düzeltilmesini isteme',
      'KVKK m.7 kapsamında silinmesini veya yok edilmesini isteme',
      'Düzeltme, silme ve aktarım işlemlerinin aktarılan üçüncü kişilere bildirilmesini isteme',
      'Münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonuç çıkmasına itiraz etme',
      'Kanuna aykırı işlenmesi nedeniyle zarara uğramanız halinde zararın giderilmesini talep etme']]),
   ('8. Başvuru', [
     'Taleplerinizi ' + EMAIL + ' adresine veya yukarıdaki posta adresine yazılı olarak iletebilirsiniz. Başvurunuz en geç 30 gün içinde sonuçlandırılır. Kişisel Verileri Koruma Kurulu\'na şikâyet hakkınız saklıdır.']),
  ],
 },
 'en': {
  'crumb': 'Privacy', 'seo': 'Privacy Notice and Data Protection',
  'desc': 'Privacy notice for the InvibeGlobal website and contact form, including your rights under Turkish Law No. 6698 (KVKK).',
  'h1': 'Privacy notice',
  'lead': 'How we handle your personal data when you use the contact form, and the rights you have.',
  'updated': 'Last updated: 24 December 2026',
  'body': [
   ('1. Data controller', [
     'The data controller under Turkish Personal Data Protection Law No. 6698 (KVKK) is InvibeGlobal.',
     '{CONTROLLER}',
     'Address: ' + ADDRESS + '. Phone: ' + PHONE + '. E-mail: ' + EMAIL + '.']),
   ('2. Data we process', [
     'Information you enter in the contact form: name, company, phone or Telegram details, e-mail, city, number of participants, approximate date and your message.',
     'If you write to us on WhatsApp, Telegram or e-mail, the details you share there (name, number or username, message).',
     'When you visit the site, our hosting infrastructure may process technical data (IP address, browser type, time of request) for security and performance.']),
   ('3. Purposes and legal bases', [[
     'Answering your request, preparing a proposal and contacting you (KVKK Art. 5/2-c: necessary for entering into a contract; Art. 5/2-f: legitimate interest).',
     'Planning and delivering the event service (Art. 5/2-c).',
     'Protecting the site and preventing abuse such as spam and bots (Art. 5/2-f).',
     'Meeting legal obligations (Art. 5/2-ç).']]),
   ('4. Sharing and transfers', [
     'We do not sell your data and do not share it with third parties for marketing. The providers below are used only to deliver the service:',
     ['Cloudflare: hosting, security, and delivery of the form and e-mail forwarding (servers may be located outside Turkey).',
      'Our e-mail provider: so that your request reaches our inbox.',
      'WhatsApp or Telegram: only if you contact us through those channels, under their own terms.'],
     'Transfers abroad take place under KVKK Art. 9, with your explicit consent or another condition the law provides. Sending the form means your request is passed through this infrastructure.']),
   ('5. Retention', [
     'We keep requests and correspondence for as long as needed for the purpose and as required by law, then delete, destroy or anonymise them.']),
   ('6. Cookies', [
     'This site does not use advertising or tracking cookies. Your language choice is kept only in your browser\'s local storage and is not sent to our server. The hosting infrastructure may keep strictly necessary technical logs for security and performance. We also use Cloudflare Web Analytics to measure aggregate visit statistics such as page views, performance, country and browser type; according to Cloudflare\'s documentation this measurement does not use cookies or browser storage and does not track visitors across sites.']),
   ('7. Your rights (KVKK Art. 11)', [
     'You may contact the controller to:',
     ['Find out whether your data is processed and request information',
      'Learn the purpose and whether it is used accordingly',
      'Know the third parties it is transferred to, in Turkey or abroad',
      'Ask for correction of incomplete or inaccurate data',
      'Ask for deletion or destruction under KVKK Art. 7',
      'Ask that those corrections and deletions be notified to recipients',
      'Object to a result against you produced solely by automated analysis',
      'Claim compensation if you suffer damage from unlawful processing']]),
   ('8. How to apply', [
     'Send your request in writing to ' + EMAIL + ' or to the postal address above. We answer within 30 days. You may also complain to the Turkish Personal Data Protection Board.']),
  ],
 },
 'ru': {
  'crumb': 'Конфиденциальность', 'seo': 'Политика конфиденциальности и защита данных',
  'desc': 'Уведомление о конфиденциальности сайта InvibeGlobal и формы обратной связи, ваши права по закону Турции № 6698 (KVKK).',
  'h1': 'Политика конфиденциальности',
  'lead': 'Как мы обрабатываем ваши персональные данные при использовании формы связи и какие права у вас есть.',
  'updated': 'Последнее обновление: 24 декабря 2026',
  'body': [
   ('1. Оператор данных', [
     'Оператором персональных данных по закону Турции № 6698 (KVKK) является InvibeGlobal.',
     '{CONTROLLER}',
     'Адрес: ' + ADDRESS + '. Телефон: ' + PHONE + '. E-mail: ' + EMAIL + '.']),
   ('2. Какие данные мы обрабатываем', [
     'Данные, которые вы вводите в форме: имя, компания, телефон или Telegram, e-mail, город, число участников, примерная дата и текст запроса.',
     'Если вы пишете нам в WhatsApp, Telegram или по e-mail, то данные, которые вы там сообщаете (имя, номер или имя пользователя, сообщение).',
     'При посещении сайта хостинг-инфраструктура может обрабатывать технические данные (IP-адрес, тип браузера, время запроса) для безопасности и производительности.']),
   ('3. Цели и правовые основания', [[
     'Ответ на ваш запрос, подготовка предложения и связь с вами (KVKK ст. 5/2-c: необходимость для заключения договора; ст. 5/2-f: законный интерес).',
     'Планирование и проведение мероприятия (ст. 5/2-c).',
     'Защита сайта и предотвращение злоупотреблений, таких как спам и боты (ст. 5/2-f).',
     'Исполнение требований закона (ст. 5/2-ç).']]),
   ('4. Передача данных', [
     'Мы не продаём данные и не передаём их третьим лицам в маркетинговых целях. Перечисленные поставщики используются только для оказания услуги:',
     ['Cloudflare: хостинг, безопасность, доставка формы и пересылка почты (серверы могут находиться за пределами Турции).',
      'Наш почтовый провайдер: чтобы запрос попал в наш почтовый ящик.',
      'WhatsApp или Telegram: только если вы пишете нам через эти каналы, на их собственных условиях.'],
     'Передача за границу осуществляется по ст. 9 KVKK: с вашего явного согласия или на иных основаниях, предусмотренных законом. Отправляя форму, вы соглашаетесь, что запрос будет передан через эту инфраструктуру.']),
   ('5. Срок хранения', [
     'Мы храним запросы и переписку столько, сколько нужно для цели и требуется по закону, затем удаляем, уничтожаем или обезличиваем их.']),
   ('6. Cookie', [
     'Сайт не использует рекламные и отслеживающие cookie. Выбранный язык хранится только в локальном хранилище вашего браузера и не отправляется на сервер. Хостинг-инфраструктура может вести обязательные технические журналы для безопасности и производительности. Кроме того, мы используем Cloudflare Web Analytics для сводной статистики посещений (просмотры страниц, производительность, страна и тип браузера); по документации Cloudflare этот сервис не использует cookie и хранилище браузера и не отслеживает посетителей между сайтами.']),
   ('7. Ваши права (KVKK ст. 11)', [
     'Вы можете обратиться к оператору, чтобы:',
     ['узнать, обрабатываются ли ваши данные, и запросить информацию',
      'узнать цель обработки и использование данных по назначению',
      'узнать третьих лиц, которым данные переданы в Турции или за рубежом',
      'потребовать исправления неполных или неверных данных',
      'потребовать удаления или уничтожения по ст. 7 KVKK',
      'потребовать уведомить получателей об исправлении и удалении',
      'возразить против решения, принятого исключительно на основе автоматизированного анализа',
      'потребовать возмещения вреда при незаконной обработке']]),
   ('8. Как обратиться', [
     'Направьте запрос письменно на ' + EMAIL + ' или на почтовый адрес выше. Мы ответим в течение 30 дней. Вы также вправе обратиться с жалобой в Совет по защите персональных данных Турции.']),
  ],
 },
}

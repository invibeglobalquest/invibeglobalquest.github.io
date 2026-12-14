"""Home page FAQ.

The Turkish text lives here (one place to edit); the English and Russian versions are in strings.json under the same
key plus "q" (question) and "a" (answer), e.g. fq1q / fq1a. The same texts feed the visible accordion and the
FAQPage structured data, so the two can never drift apart. Keep answers plain text (no HTML, no & or < characters).
"""

# (key, question, answer)
FAQ = [
    ('fq1', 'Hangi tür etkinlikleri organize ediyorsunuz?',
     'Ürün ve marka lansmanları, kongre ve konferanslar, bayi ve yönetim toplantıları, ödül ve gala geceleri, incentive gezileri, '
     'team building ve kutlamalar, kültür ve şehir deneyimleri ile etkinlik filmi çekimi. Bu listede olmayan bir talebiniz varsa da '
     'yazın; birlikte nasıl kurgulayabileceğimize bakalım.'),
    ('fq2', 'Hangi şehirlerde çalışıyorsunuz?',
     'Merkez ofisimiz İstanbul\'da. İstanbul, Ankara, Antalya, Kapadokya, Bodrum ve İzmir başta olmak üzere Türkiye\'nin her şehrinde, '
     'yerel ortaklarımızla aynı standartta çalışırız.'),
    ('fq3', 'Yurt dışından gelen şirketlere de hizmet veriyor musunuz?',
     'Evet. Yurt dışındaki şirketlerin Türkiye\'deki toplantı, teşvik ve etkinlik programlarını ulaşım ve konaklamadan mekân ve saha '
     'yönetimine kadar tek ekiple yürütürüz. Ekibimiz Türkçe, İngilizce ve Rusça çalışır.'),
    ('fq4', 'Süreç nasıl işliyor?',
     'Önce ihtiyacınızı dinleriz (brief). Ardından şehir, mekân, program ve bütçeyi içeren net bir teklif ve konsept hazırlarız. '
     'Onayınızla hazırlığa geçer, etkinlik gününde sahada tüm ekibi biz yönetir ve sonunda özet rapor sunarız. Tüm tedarikçilerle '
     'biz muhatap oluruz; sizin tek muhatabınız ekibimiz olur.'),
    ('fq5', 'Etkinliğe ne kadar kala başvurmalıyım?',
     'Ne kadar erken başlarsak seçenekler o kadar geniş olur; özellikle yoğun sezonda mekân ve otel müsaitliği hızla daralır. '
     'Tarihiniz yakınsa da yazın: 24 saat içinde dönüş yapar, neyin mümkün olduğunu birlikte değerlendiririz.'),
    ('fq6', 'Fiyatlandırma nasıl yapılıyor?',
     'Her etkinlik şehre, katılımcı sayısına, süreye ve programın kapsamına göre planlanır. Brief\'inizi aldıktan sonra şehir, mekân, '
     'program ve bütçeyi içeren net bir teklif hazırlarız.'),
    ('fq7', 'Hangi dillerde çalışıyorsunuz?',
     'Ekibimiz Türkçe, İngilizce ve Rusça çalışır; yazışmaları, teklifleri ve etkinlik programını bu dillerde yürütebiliriz. '
     'Kongre ve toplantılarda tercüme hizmetini de organize ederiz.'),
    ('fq8', 'Referansları ve gizliliği nasıl yönetiyorsunuz?',
     'Çalıştığımız birçok markayla gizlilik anlaşmalarımız (NDA) var; bu nedenle özel etkinliklerin adlarını açıkça paylaşamıyoruz. '
     'Markanızın adı yalnızca sizin onayınızla anılır, referans detayları talep üzerine paylaşılır.'),
    ('fq9', 'Invibe Quest nedir, programa eklenebilir mi?',
     'Invibe Quest, Invibe Global\'in kendi şehir quest markasıdır. Takımlar hikâye, harita ve görevlerle şehri telefonla keşfeder; '
     'organizatör paneli puanı canlı gösterir. Team building ve incentive programlarına eklenebilir, her şehre uyarlanır.'),
]


def keys():
    """every translation key used by the accordion"""
    out = []
    for k, _q, _a in FAQ:
        out += [k + 'q', k + 'a']
    return out


def render():
    """accordion html with data-k markers (the build turns them into the page language); the first item starts open"""
    items = ''
    for i, (k, q, a) in enumerate(FAQ):
        items += ('<details class="fq" name="faq"%s><summary><span data-k="%sq">%s</span></summary>'
                  '<div class="fa"><p data-k="%sa">%s</p></div></details>') % (' open' if i == 0 else '', k, q, k, a)
    return '<div class="faql rv">%s</div>' % items


def pairs(lang, strings):
    """[(question, answer)] in the page language, for the FAQPage structured data"""
    out = []
    for k, q, a in FAQ:
        if lang == 'tr':
            out.append((q, a))
        else:
            out.append((strings[lang].get(k + 'q', q), strings[lang].get(k + 'a', a)))
    return out

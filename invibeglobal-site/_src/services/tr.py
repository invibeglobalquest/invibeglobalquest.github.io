"""Turkish texts of the service pages (plain text, no HTML).

h1     page heading            seo    <title> without the brand (the build adds " | InvibeGlobal"; keep it under ~47 characters)
desc   meta description (120-160 characters)    lead   sentence under the heading    intro   paragraph above the scope list
scope  6 x (title, text)       tips   4 x (title, text)       faq   3 x (question, answer)
"""
TEXT = {
    'launch': dict(
        h1="Türkiye'de ürün ve marka lansmanı organizasyonu",
        seo="Lansman Organizasyonu: Ürün ve Marka Lansmanı",
        desc="İstanbul ve Türkiye genelinde ürün ve marka lansmanı organizasyonu: sahne, ses-ışık, basın ve konuk yönetimi, canlı yayın. Tek ekip, tek muhatap.",
        lead="Yeni bir ürünü, markayı ya da hizmeti doğru kitleyle doğru anda buluşturmak için konsepti, mekânı, sahneyi ve konuk deneyimini baştan sona biz kurgularız.",
        intro="Lansman, hem mesajınızın hem de markanızın seviyesinin aynı akşam birlikte görüldüğü bir andır. Konsept, mekân, sahne, medya ve konuk akışı tek bir bütün gibi "
              "çalışmalıdır; bu yüzden hepsini tek ekiple ve tek takvimle yönetiriz. İstanbul merkezli ekibimiz, Türkiye'nin her şehrinde yerel ortaklarımızla çalışır.",
        scope=[
            ("Konsept ve yaratıcı yönetim", "Markanızın mesajını, hedef kitlenizi ve günün akışını birlikte netleştirir; tema, dekor ve programı buna göre kurgularız."),
            ("Mekân seçimi ve kurulum", "İhtiyacınıza uygun mekânı bulur, yerleşim planını hazırlar; sahne, ekran, dekor ve ışık kurulumunu tedarikçi ekiplerle koordine ederiz."),
            ("Sahne, ses ve ışık", "Sahne tasarımı, LED ekran, ses ve ışık sistemleri ile dakika dakika sahne akışı; prova ve teknik kontroller etkinlik gününden önce yapılır."),
            ("Basın ve konuk yönetimi", "Davetli listesi, davetiye ve karşılama; basın mensupları ve konuklar için akreditasyon, yönlendirme ve ağırlama."),
            ("Sunucu, program ve içerik", "Sunucu ve konuşmacı brifingleri, sunum ve video akışı, sahne performansları ile yiyecek-içecek programı tek bir senaryoda birleşir."),
            ("Canlı yayın ve görüntü kaydı", "Canlı yayın, fotoğraf ve video çekimi; lansmandan sonra kullanabileceğiniz görsel içerik elinizde kalır."),
        ],
        tips=[
            ("Tarihi erken sabitleyin", "Yoğun sezonda mekân, sahne ekipmanı ve konuşmacı takvimleri hızla dolar. Lansman tarihini ve bir yedek tarihi erken netleştirmek seçeneklerinizi korur."),
            ("Mesajı tek cümleye indirin", "Gecenin sonunda konukların hatırlamasını istediğiniz tek şeyi belirleyin; program, sahne ve içerik kararlarını bu cümleye göre verin."),
            ("Teknik provayı atlamayın", "Ses, ışık, video ve sahne geçişleri etkinlik gününden önce gerçek program akışıyla denenmeli; konuşmacılar sahneyi önceden görmelidir."),
            ("Yedek plan hazırlayın", "Açık hava ya da şehir dışı lansmanlarda hava durumu, ulaşım ve teknik aksaklıklar için alternatif senaryoları önceden belirleriz."),
        ],
        faq=[
            ("Lansman organizasyonu ne kadar sürede hazırlanır?",
             "Süre; etkinliğin ölçeğine, şehre ve mekân müsaitliğine göre değişir. Ne kadar erken başlarsak seçenekler o kadar geniş olur. "
             "Tarihiniz yakınsa da yazın: 24 saat içinde dönüş yapar, neyin mümkün olduğunu birlikte değerlendiririz."),
            ("Lansmanı İstanbul dışında başka bir şehirde yapabilir miyiz?",
             "Evet. İstanbul'dan Ankara, Antalya, Kapadokya, Bodrum ve İzmir'e kadar Türkiye'nin her şehrinde yerel ortaklarımızla çalışır; "
             "mekân, ulaşım ve konaklamayı tek programda yönetiriz."),
            ("Yurt dışından gelen bir marka olarak Türkiye'de lansman yapabilir miyiz?",
             "Evet. Ekibimiz Türkçe, İngilizce ve Rusça çalışır; mekân, tedarikçi ve saha yönetimini sizin adınıza yürütür, süreç boyunca tek muhatabınız olur."),
        ],
    ),
    'congress': dict(
        h1="Türkiye'de kongre ve konferans organizasyonu",
        seo="Kongre ve Konferans Organizasyonu İstanbul",
        desc="İstanbul ve Türkiye genelinde kongre ve konferans organizasyonu: delege kaydı, salon ve teknik kurulum, simultane tercüme, konuşmacı ve moderasyon yönetimi.",
        lead="Delege kaydından salon düzenine, tercümeden konuşmacı yönetimine kadar kongrenizin tüm lojistiğini tek ekiple yürütürüz.",
        intro="Kongre ve konferanslarda başarı; programın saatinde akması, delegelerin karşılandığını hissetmesi ve konuşmacıların hazırlıklı olmasıyla ölçülür. "
              "Bu yüzden kayıt masasından teknik kuruluma, konaklamadan ulaşıma kadar her ayrıntıyı tek planda toplar, etkinlik gününde sahada koordinasyonu üstleniriz.",
        scope=[
            ("Delege kaydı ve karşılama", "Kayıt süreci, yaka kartları ve karşılama masası; delege listesi ve katılım bilgilerinin düzenli takibi."),
            ("Salon ve yerleşim planı", "Katılımcı sayısına ve oturum tipine uygun salon seçimi; tiyatro, sınıf ya da yuvarlak masa düzeninde yerleşim planı."),
            ("Teknik kurulum", "Ses, projeksiyon ve LED ekran, mikrofon, tercüme kabinleri ve kayıt altyapısı; oturumlar başlamadan teknik kontrol ve prova."),
            ("Tercüme hizmetleri", "Simultane veya ardıl tercüme için tercüman ve ekipman organizasyonu; başta Türkçe, İngilizce ve Rusça olmak üzere programınızın diline uygun."),
            ("Konuşmacı ve moderasyon yönetimi", "Konuşmacıların karşılanması ve brifingi, sunum dosyalarının toplanması, oturum sürelerinin takibi ve moderatör koordinasyonu."),
            ("Konaklama, ulaşım ve sosyal program", "Delegeler için otel ve ulaşım planı; kahve araları, yemekler, akşam programları ve şehir deneyimleri."),
        ],
        tips=[
            ("Salonu katılımcı sayısına göre seçin", "Dolu bir salon, yarı boş büyük bir salondan daha canlı görünür. Kesinleşen kayıt sayısına göre esnek bir yerleşim planı hazırlamak hem bütçeyi hem atmosferi korur."),
            ("Programı araları da hesaba katarak planlayın", "Programın en çok kaydığı yerler kahve araları ve salon geçişleridir. Oturumlar arasında yeterli boşluk bırakmak günün saatinde bitmesini sağlar."),
            ("Tercüme ihtiyacını erkenden netleştirin", "Dil çiftleri, kabin sayısı ve konuşmacıların materyalleri tercüme planını belirler. Materyalleri tercümanlarla önceden paylaşmak kaliteyi artırır."),
            ("Konuşmacıların teknik ihtiyaçlarını önceden toplayın", "Sunum formatı, ses-video ihtiyacı ve sahne tercihleri etkinlikten önce toplanırsa salonda sürpriz teknik sorun yaşama ihtimali azalır."),
        ],
        faq=[
            ("Kongre için delege kaydını da siz yönetiyor musunuz?",
             "Evet. Kayıt sürecini, karşılama masasını ve delege listesinin takibini biz yürütürüz. Kapsamı etkinliğinize göre birlikte netleştiririz."),
            ("Yabancı delegeler için tercüme ve çok dilli destek sağlıyor musunuz?",
             "Ekibimiz Türkçe, İngilizce ve Rusça çalışır. Kongre ve toplantılarda tercüman ve tercüme ekipmanı organizasyonunu da üstleniriz; "
             "ihtiyaç duyulan dil çiftlerini brief aşamasında birlikte belirleriz."),
            ("Kongreyi otel dışında bir mekânda yapabilir miyiz?",
             "Evet. Kongre merkezleri, oteller ve özel mekânlar arasından programınıza ve katılımcı sayınıza en uygun seçeneği öneririz; "
             "konaklama ve ulaşımı aynı plan içinde yönetiriz."),
        ],
    ),
    'corporate': dict(
        h1="Kurumsal program, incentive ve gala organizasyonu",
        seo="Kurumsal Etkinlik ve Incentive Organizasyonu",
        desc="Türkiye'de bayi toplantısı, incentive gezisi, gala gecesi, team building ve eğitim organizasyonu. Uçuştan konaklamaya tek program, tek muhatap.",
        lead="Bayi toplantılarından ödül gezilerine, gala gecelerinden ekip programlarına: şirketinizin hedefine uygun kurumsal programı uçuştan konaklamaya tek planda kurgularız.",
        intro="Kurumsal program, yalnızca bir etkinlik değil; ekibinizi, bayilerinizi ya da müşterilerinizi markanızla buluşturan bir deneyimdir. "
              "Her programın amacı farklıdır: motive etmek, ödüllendirmek, bilgilendirmek ya da bir araya getirmek. Biz de önce amacı belirler, şehri, mekânı ve içeriği ona göre seçeriz.",
        scope=[
            ("Bayi ve yönetim toplantıları", "Yönetim kurulu, bayi ve yıllık değerlendirme toplantıları; salon, teknik kurulum, konaklama ve yemek organizasyonu dâhil."),
            ("Incentive ve ödül gezileri", "Birden fazla günü ve şehri kapsayan gezilerde uçuş, konaklama, ulaşım ve özel deneyimler tek programda toplanır."),
            ("Gala ve ödül geceleri", "Ödül töreni, gala yemeği, canlı müzik ve sahne programıyla şirketiniz için akılda kalacak bir gece."),
            ("Team building programları", "Oyun, atölye ve açık hava programlarıyla ekipleri bir araya getiririz; isterseniz Invibe Quest şehir oyununu programa ekleriz."),
            ("Eğitim ve workshop", "Kurumsal eğitim, uygulamalı atölye ve uzman konuşmacı oturumları için mekân, ekipman ve ikram organizasyonu."),
            ("Ulaşım, konaklama ve saha yönetimi", "Uçuş ve otel rezervasyonları, havalimanı karşılama, araç organizasyonu ve etkinlik gününde saha ekibi."),
        ],
        tips=[
            ("Önce amacı yazın", "Motivasyon, satış hedefi, marka bağlılığı ya da ekip birliği: amaç netleşince mekân, program ve bütçe kararları kolaylaşır; sonunda neyin değerlendirileceği de belli olur."),
            ("Katılımcıları tanıyın", "Yönetim kadrosunun, bayilerin ve tüm çalışanların beklentisi farklıdır. Yaş aralığı, ilgi alanları ve beklentiler programın temposunu belirler."),
            ("Programa boş zaman ekleyin", "Yoğun bir program her zaman daha iyi bir deneyim demek değildir. Serbest zaman ve esnek bloklar katılımcıların programı sindirmesini sağlar."),
            ("Mevsimi ve şehri birlikte düşünün", "Aynı program farklı şehirlerde ve mevsimlerde çok farklı bir deneyime dönüşür. Sezon yoğunluğu otel ve mekân seçeneklerini de doğrudan etkiler."),
        ],
        faq=[
            ("Incentive gezisi tek bir şehirde mi olmak zorunda?",
             "Hayır. Program tek bir şehirde de, birden fazla şehri kapsayan bir rotada da kurgulanabilir; uçuş, konaklama ve ulaşım tek planda yönetilir."),
            ("Team building programına Invibe Quest ekleyebilir miyiz?",
             "Evet. Invibe Quest, Invibe Global'in kendi şehir quest markasıdır. Takımlar hikâye ve görevlerle şehri telefonla keşfeder; programı şehre ve grubunuza göre uyarlarız."),
            ("Yurt dışındaki şirketimiz için Türkiye'de incentive programı hazırlıyor musunuz?",
             "Evet. Yurt dışındaki şirketlerin Türkiye'deki program ve etkinliklerini ulaşım ve konaklamadan mekân ve saha yönetimine kadar tek ekiple yürütürüz. "
             "Yazışma ve teklif Türkçe, İngilizce ya da Rusça olabilir."),
        ],
    ),
    'culture': dict(
        h1="İstanbul'da kültür ve şehir deneyimleri",
        seo="İstanbul'da Sema ve Şehir Deneyimi Programları",
        desc="İstanbul'da kurumsal gruplar için tarihi mekânlarda özel gösteriler, sema programı, şehir turları ve Boğaz'da tekne programları. Gruba özel kurgulanır.",
        lead="Konuklarınızı İstanbul'un tarihi ve kültürüyle yakından tanıştıran, kurumsal gruplarınıza özel kurgulanmış programlar.",
        intro="İstanbul, kurumsal gruplara sunulabilecek kültür deneyimleri açısından çok zengin bir şehir. Tarihi yarımadanın mekânlarından Boğaz kıyısına, geleneksel gösterilerden "
              "şehri oyunla keşfetmeye kadar pek çok seçenek arasından grubunuzun profiline, süresine ve ilgi alanına uygun programı seçer ve kurgularız.",
        scope=[
            ("Tarihi mekânlarda özel gösteriler", "Seçili tarihi mekânlarda yalnızca grubunuz için kurgulanan müzik ve sahne programları; mekân koordinasyonunu biz yürütürüz."),
            ("Sema programı", "Mevlevi sema ayini, konuklarınız önceden bilgilendirilerek ve kültürel arka planı anlatan kısa bir girişle saygıyla sunulur."),
            ("Tarihi yarımada turları", "İstanbul'un tarihi semtlerinde, grubunuzun temposuna uygun rotalarla rehber eşliğinde yürüyüş programı."),
            ("Boğaz ve tekne programları", "Boğaz'da özel tekne turu, deniz üzerinde yemek ve müzik programı; konuk sayısına uygun tekne seçimi."),
            ("Invibe Quest şehir oyunu", "Takımların hikâye, harita ve görevlerle şehri telefonla keşfettiği, puanın organizatör panelinde canlı izlendiği oyun; her şehre uyarlanır."),
            ("Özel akşam yemekleri", "Tarihi mekânlarda, teraslarda ve bahçelerde; yemek, müzik ve sunum bir konsept etrafında kurgulanan özel geceler."),
        ],
        tips=[
            ("Rotayı grup profiline göre seçin", "Yürüyüş mesafesi, program temposu ve mekân kapasitesi grubun yaşına ve hareket durumuna göre değişir. Rotayı buna göre planlamak herkesin keyif almasını sağlar."),
            ("Sema gibi gösterileri bilgilendirerek sunun", "Sema, dinî bir ritüelden doğan kültürel bir mirastır. Konuklara önceden kısa bir bilgilendirme yapmak ve gösterim sırasında sessizliği kararlaştırmak, deneyimin saygılı ve etkili geçmesini sağlar."),
            ("Mevsimi ve saatleri hesaba katın", "Gün batımı, yaz sıcağı ve kış havası açık alan programlarının zamanlamasını doğrudan etkiler; tarihi mekânların giriş saatleri de sınırlı olabilir."),
            ("İzin ve rezervasyon süreçlerini erken başlatın", "Tarihi mekânlar ve özel tekneler için müsaitlik ve izin süreçleri zaman alabilir; tarihi ne kadar erken bildirirseniz seçenekler o kadar artar."),
        ],
        faq=[
            ("Kurumsal bir etkinliğe sema gösterisi ekleyebilir miyiz?",
             "Evet. Sema programını gruplara özel olarak organize ediyoruz. Konuklarınızı önceden bilgilendirir, ayinin kültürel çerçevesine saygılı bir akış kurgularız."),
            ("Bu programlar yalnızca İstanbul'da mı yapılıyor?",
             "Çoğu İstanbul'da gerçekleşiyor; merkezimiz burada. Ancak Kapadokya, Antalya, Bodrum ve İzmir gibi şehirlerde de yerel ortaklarımızla gruplara özel deneyimler kurgulayabiliriz."),
            ("Yabancı gruplar için rehberli program yapıyor musunuz?",
             "Evet. Rehberli programları Türkçe, İngilizce ve Rusça olarak organize edebiliriz. Grubunuz için dil seçeneklerini brief aşamasında birlikte netleştiririz."),
        ],
    ),
    'video': dict(
        h1="Etkinlik filmi ve video prodüksiyon",
        seo="Etkinlik Filmi ve After Movie Prodüksiyonu",
        desc="Etkinlik filmi, after movie, tanıtım videosu ve canlı yayın: senaryo, çekim, montaj ve grafik tek ekipte. İstanbul ve Türkiye genelinde video prodüksiyon.",
        lead="Etkinliğiniz bittiğinde hikâyesi bitmesin: senaryodan montaja, sosyal medya kesitlerinden etkinlik filmine kadar görüntüyü biz üretiriz.",
        intro="İyi bir etkinlik filmi, o günün atmosferini yeniden yaşatır ve markanız için yıllarca kullanabileceğiniz bir içeriğe dönüşür. "
              "Etkinliği organize eden ekip görüntüyü de planladığı için kamera, sahne ve program akışı birbiriyle uyum içinde çalışır.",
        scope=[
            ("Senaryo ve çekim planı", "Etkinliğin akışına göre hangi anların, hangi açılardan ve hangi ekipmanla çekileceğini önceden planlarız."),
            ("Etkinlik çekimi", "Sahne, konuşmacı, konuk ve mekân çekimleri; konukları ve programı aksatmadan çalışan bir ekiple."),
            ("Montaj ve renk", "Etkinlik filmi, özet video ve sosyal medya için ayrı formatlarda montaj, renk ve ses düzenlemesi."),
            ("Grafik ve hareketli tasarım", "Logo animasyonu, alt yazı, başlık ve sahne ekranları için video içerikleri; markanızın görsel diline uygun tasarım."),
            ("After-movie ve tanıtım videosu", "Etkinlik sonrası kullanabileceğiniz kısa ve dinamik özet filmler ile bir sonraki etkinliğiniz için tanıtım videoları."),
            ("Canlı yayın ve çoklu kamera", "Etkinliğin canlı yayını, çoklu kamera geçişleri ve uzaktaki katılımcılar için yayın altyapısı."),
        ],
        tips=[
            ("Videonun amacını belirleyin", "Satış, marka, kurum içi iletişim ya da sosyal medya: her amaç farklı bir uzunluk, ton ve format gerektirir. Önce hedefi, sonra çekim planını yazın."),
            ("Kritik anları listeleyin", "Ödül anı, açılış konuşması, sürpriz performans gibi mutlaka çekilmesi gereken anları önceden paylaşmak ekibin doğru yerde olmasını sağlar."),
            ("Yayın kalitesini ayrıca planlayın", "Canlı yayında internet altyapısı, ses ve ışık, görüntü kalitesi kadar önemlidir. Mekânın bağlantı altyapısı etkinlikten önce test edilmelidir."),
            ("İzin ve gizlilik konularını baştan konuşun", "Konukların görüntülerinin kullanımı ve gizlilik anlaşması olan etkinliklerdeki çekim kuralları önceden netleştirilmelidir."),
        ],
        faq=[
            ("Hangi videoları üretiyorsunuz?",
             "Etkinlik filmi, after-movie, kısa sosyal medya kesitleri, tanıtım videosu ve canlı yayın. Hangi format ve uzunluğun amacınıza uygun olduğunu brief aşamasında birlikte belirleriz."),
            ("Canlı yayın yapabiliyor musunuz?",
             "Evet. Etkinliğin canlı yayınını ve çoklu kamera çekimini organize ediyoruz. Mekânın internet altyapısını etkinlikten önce test etmenizi öneririz; bu konuda da destek oluruz."),
            ("Videolarda markamızın görsel kimliği kullanılıyor mu?",
             "Evet. Logo, renk ve yazı tipi gibi marka unsurlarınızı kullanarak başlık, alt yazı ve geçiş grafiklerini görsel dilinize uygun tasarlarız; bu materyalleri brief aşamasında sizden isteriz."),
        ],
    ),
    'private': dict(
        h1="Özel etkinlik ve davet organizasyonu",
        seo="Özel Etkinlik ve Kutlama Organizasyonu",
        desc="Kutlama, ekip buluşması ve özel davet organizasyonu: kişiye özel konsept, mekân, dekor ve eğlence. İstanbul ve Türkiye genelinde, gizliliğe saygılı.",
        lead="Kutlamalar, ekip buluşmaları ve özel davetler: her biri kişiye özel kurgulanır; gizlilik ve ayrıntı bizim işimizdir.",
        intro="Özel etkinliklerde ölçü, davetlilerin kendini özel hissetmesidir. Konuk listesi küçük de olsa büyük de olsa konsepti, mekânı, dekoru ve programı size göre kurgularız; "
              "gizlilik gerektiren etkinliklerde bilgilerinizi yalnızca izninizle paylaşırız.",
        scope=[
            ("Kutlama ve yıl dönümü etkinlikleri", "Şirket yıl dönümü, yılbaşı, sezon açılışı ve kişisel kutlamalar için konsept ve program."),
            ("Ekip buluşmaları", "Ekip içi buluşmalar ve ödüllendirme geceleri için mekân, yemek ve eğlence programı."),
            ("Özel davetler", "Sınırlı konuk listesiyle yapılan resepsiyon ve akşam yemeklerinde davet, karşılama ve ağırlama."),
            ("Konsept, dekor ve ışık", "Temaya uygun dekor, çiçek, ışık ve sahne tasarımı; mekâna özel yerleşim planı."),
            ("Yiyecek-içecek ve eğlence", "Menü planlaması, ikram ve bar organizasyonu; canlı müzik, DJ ve sahne gösterileri."),
            ("Gizlilik ve konuk yönetimi", "Konuk listesi, giriş kontrolü ve bilgi paylaşımı etkinliğin gizlilik düzeyine göre yönetilir; gerektiğinde gizlilik anlaşmasıyla çalışırız."),
        ],
        tips=[
            ("Konuk listesini erken netleştirin", "Mekân ve menü planı kesinleşen konuk sayısına bağlıdır. Yaklaşık bir sayıyla başlayıp tarihe yaklaştıkça netleştirmek en pratik yoldur."),
            ("Konsept için tek bir fikir seçin", "Çok fazla tema bir arada karmaşık görünür. Dekoru, müziği ve menüyü tek bir fikir etrafında birleştirmek geceyi daha şık ve akılda kalıcı yapar."),
            ("Konuk deneyimini baştan sona düşünün", "Karşılama, yönlendirme, oturma düzeni ve ayrılış bile deneyimin parçasıdır. Giriş ve çıkış akışını planlamak geceyi sorunsuz kılar."),
            ("Hava durumu planı hazırlayın", "Açık havadaki davetlerde kapalı alan alternatifi ya da çadır, ısıtıcı gibi çözümler baştan hazırlanmalıdır."),
        ],
        faq=[
            ("Küçük bir davet için de hizmet veriyor musunuz?",
             "Evet. Özel etkinlikleri konuk sayısına göre değil, ihtiyaca göre planlarız. Kapsamı brief aşamasında birlikte belirler, size uygun bir öneri hazırlarız."),
            ("Gizlilik gerektiren etkinlikleri nasıl yönetiyorsunuz?",
             "Çalıştığımız birçok markayla gizlilik anlaşmalarımız (NDA) var. Etkinlik bilgileri yalnızca sizin onayınızla paylaşılır; konuk listesi ve giriş akışı da gizlilik düzeyine göre yönetilir."),
            ("Özel etkinliği açık havada ya da şehir dışında yapabilir miyiz?",
             "Evet. Bahçe, tarihi mekân, sahil ya da otel: programınıza uygun mekânı öneririz. Açık hava etkinliklerinde hava durumuna karşı yedek planı da baştan hazırlarız."),
        ],
    ),
}

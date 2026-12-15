---
title: Eduroam ve Kampüs Wi-Fi Kurulum Rehberi
description: Gazi Üniversitesi kampüslerinde iOS, macOS, Android ve Windows cihazlar için adım adım Eduroam kablosuz ağ kurulumu ve bağlantı bilgileri.
category: kampus
officialUrl: https://bidb.gazi.edu.tr/view/page/296962/eduroam-baglanti-ayarlari
tags:
  - eduroam
  - wifi
  - internet
  - bidb
  - kampus
updatedAt: '2026-12-15'
---

## Bağlanmadan Önce Gerekli Bilgiler

Gazi Üniversitesi yerleşkelerinde ve Eduroam üyesi diğer üniversitelerde kablosuz internete bağlanmak için aktif bir kurumsal e-posta hesabınız olmalıdır:

- **Kullanıcı Adı / Kimlik:** Tam kurumsal e-posta adresiniz (`@gazi.edu.tr` uzantısı dahil).
- **Şifre / Parola:** Kurumsal e-posta parolanız.

Henüz `@gazi.edu.tr` e-posta hesabınızı oluşturmadıysanız veya parolanızı bilmiyorsanız, önce [E-Posta Talep Sistemi](https://epostatalep.gazi.edu.tr) üzerinden OBS numaranız ve şifrenizle hesabınızı aktifleştirmeniz gerekir.

## iOS (iPhone / iPad) ve macOS Kurulumu

Apple cihazlarda kurulum, Bilgi İşlem Daire Başkanlığı (BİDB) tarafından sunulan yapılandırma profili ile yapılır:

1. Cihazınızda hücresel veri gibi geçici bir internet bağlantısı varken **Safari** tarayıcısını açın.
2. [BİDB Eduroam Bağlantı Ayarları](https://bidb.gazi.edu.tr/view/page/296962/eduroam-baglanti-ayarlari) sayfasındaki `eduroam.mobileconfig` dosyasını indirin.
3. **Ayarlar** uygulamasında indirilen profili açın ve **Yükle** butonuna dokunun (imzasız/imzalanmamış uyarısı görülse de kuruluma devam edin).
4. **Welcome to Gazi University Eduroam Profile installation** ekranında **Sonraki** adımına geçin.
5. Kimlik doğrulama ekranında `@gazi.edu.tr` dahil tam e-posta adresinizi ve ardından e-posta parolanızı girin.
6. Profil kurulumunu **Bitti** ile tamamladıktan sonra **Ayarlar > Wi-Fi** menüsünden `eduroam` ağına bağlanın.

## Android Kurulumu

1. **Ayarlar > Wi-Fi** menüsünü açın ve kullanılabilir ağlar listesinden **eduroam** seçeneğine dokunun.
2. Bağlantı parametrelerini aşağıdaki gibi ayarlayın:
   - **EAP Yöntemi:** `TTLS`
   - **Faz 2 Yetkilendirmesi:** `PAP`
   - **Kimlik:** Tam `@gazi.edu.tr` e-posta adresiniz
   - **Şifre:** Kurumsal e-posta parolanız
3. **Bağlan** butonuna dokunun.
4. Cihazınız sunucu sertifikası isterse [BİDB Eduroam Bağlantı Ayarları](https://bidb.gazi.edu.tr/view/page/296962/eduroam-baglanti-ayarlari) sayfasındaki `ca.pem` sertifikasını indirip telefonun güvenlik/sertifika yükleme ayarlarından kurun ve bağlantıyı yeniden deneyin.

## Windows Kurulumu

Daha önce hatalı bağlantı denemesi yaptıysanız önce **Ayarlar > Ağ ve İnternet > Wi-Fi > Bilinen ağları yönet** bölümünden eski `eduroam` profilini **Unut** seçeneğiyle kaldırın.

1. Görev çubuğundaki ağ simgesine sağ tıklayıp **Ağ ve Paylaşım Merkezi** ekranını açın.
2. **Yeni bağlantı veya ağ kurun > Kablosuz ağa el ile bağlan** seçeneğini izleyin.
3. **Ağ adı** alanına `eduroam`, **Güvenlik türü** alanına `WPA2-Kuruluş` yazıp **İleri** butonuna tıklayın.
4. Açılan ekranda **Bağlantı ayarlarını değiştir** seçeneğine girin ve **Güvenlik** sekmesine geçin.
5. Ağ kimlik doğrulama yöntemini **Microsoft: EAP-TTLS** olarak seçin ve **Ayarlar** butonuna tıklayın.
6. **Kimlik gizliliğini etkinleştir** seçeneğindeki işareti kaldırıp pencereyi **Tamam** ile kapatın.
7. Wi-Fi listesinden `eduroam` ağına tıklayın ve açılan oturum ekranında tam `@gazi.edu.tr` e-posta adresiniz ile parolanızı girerek bağlanın.

## Gazi Öğrenci Kablosuz Ağı ve Sorun Giderme

- Kampüs içi alternatif öğrenci ağı ayarları için [Gazi Öğrenci Kablosuz Bağlantı Ayarları](https://bidb.gazi.edu.tr/view/page/296963/gazi-ogrenci-kablosuz-baglanti-ayarlari) sayfasını inceleyebilirsiniz.
- Bağlantı hatası alıyorsanız önce [Gazi E-Posta](https://mail.gazi.edu.tr) adresinde e-posta kullanıcı adı ve parolanızın doğru çalıştığını doğrulayın; üst üste hatalı denemeler hesabınızı geçici olarak bloke edebilir.
- Sorun devam ederse [BİDB Destek Merkezi Portalı](https://bidb.gazi.edu.tr/view/page/291668/destek-merkezi-portali) üzerinden destek talebi oluşturabilirsiniz.

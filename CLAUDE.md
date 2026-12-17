# Laycora

Brokerler için laytime/demuraj, mail ayrıştırma, eşleştirme ve recap platformu. Demo tek dosya: `index.html`.
Proje raporu: https://claude.ai/artifact/Mx2XmCrZqf7XQ3wtnQCGC2

## Testler

`node --test` (laytime motoru, `tests/laytime.test.js`). Her değişiklikten sonra çalıştır.

## Yayına çıkmadan önce: kullanıcıya hatırlat

Yayın, satış, deploy, "canlıya alalım" ya da müşteriye açma konuşulduğunda bu listeyi kullanıcıya göster ve açık maddeleri sor. Liste bitmeden yayın yok.

- [ ] UN/LOCODE verisi için UNECE'den ticari kullanım ve yeniden dağıtım onayı (yazılı). Demo için gerekmez, satış için şart.
- [ ] Verilen sözler: Gözde Türkeş ve Yaroslav Zaitsev'e ilk 6 ay ücretsiz; Alp Erdoğdu ilk kullanıcılar arasında.
- [ ] Brokerlerden gelen SOF ve timesheet'ler test bitince silindi.
- [ ] Laytime motoru gerçek SOF'larla doğrulandı; her biri teste dönüştürüldü.
- [ ] SHINC'te "kötü hava laytime'ı durdurur" varsayılanı düzeltildi (şu an açık geliyor, ~1139 ve ~1559. satırlar).
- [ ] Mail ayrıştırıcıdaki "Today is 2026-10-25" sabit tarihi kaldırıldı (~2665. satır).
- [ ] Liman listesi (44 liman) UN/LOCODE'a geçti; "Antwerp-Rotterdam range" gibi bölgeler için tablo var.
- [ ] Örnek veriler ve "bu rapor demo amaçlıdır" notu gerçek kullanıcı ekranından ayrıldı.
- [ ] `laytime-tests` dalı ana dala birleştirildi; testler GitHub'da her değişiklikte çalışıyor.
- [ ] Laycora adı aranınca bir sayfa çıkıyor, logo var. O zamana kadar dış mesajlarda isim kullanılmıyor.
- [ ] Broker güvence isterse tek sayfalık gizlilik sözleşmesi (NDA) hazır.

## Dikkat

- Laycora'nın logosu yok; rapor ve sayfalara logo uydurma.
- Örnek veriler kurgusal; gerçek şirket ya da kişi verisi koyma.

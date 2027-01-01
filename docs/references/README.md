# Referanslar

Bu klasör tasarım referansını ve marka kaynak dosyalarını arşivler. Buradaki dosyalar **site
tarafından servis edilmez** (`public/` dışındadır).

| Dosya | Açıklama |
| --- | --- |
| `homepage-reference.png` | Onaylı Zeno Interactive ana sayfa referans görseli (1672×941). Kompozisyon (header düzeni, siyah/antrasit palet, kırmızı vurgular, hero'daki büyük Z geometrisi, açılı oyun kartları, alttaki stüdyo prensipleri — Stüdyo Prensipleri bölümü REV06 ile kaldırılmıştır) birebir korunur. **Tamamı tek parça arka plan olarak kullanılmaz.** |
| `source-assets/zeno-logo-original.jpg` | Kullanıcının orijinal Zeno Interactive logosu (2752×1536). Değiştirilmeden saklanır. |
| `source-assets/zeno-logo-white-extracted.png` | Orijinal logo dosyasından içe aktarılan beyaz yatay kilit (şeffaf PNG). Header/Footer'daki logonun kaynağıdır. |
| `source-assets/zeno-mark-extracted.png` | Aynı orijinalden içe aktarılan bağımsız "Z" sembolü (şeffaf PNG). Hero'daki büyük Z geometrisi ve favicon'lar bu dosyadan türetilir — **yeni bir Z sembolü çizilmemiştir.** |

## Marka kuralları (özet)

- Orijinal logo yeniden çizilmez, oranları, tipografisi veya renkleri değiştirilmez.
- Hero'daki büyük Z yalnızca orijinal sembol dosyasının CSS katmanı olarak gösterimidir.
- Logo dosyasını değiştirmek için `docs/asset-manifest.md` → "Placeholder değiştirme rehberi".
- Kurumsal kimlik hiçbir oyunun görsel kimliğine bağlı değildir.

/**
 * Mock AI Service - Simulates AI responses without external API
 * This replaces the Google Gemini integration for offline demo
 */

export interface AIResponse {
  text: string;
  timestamp: Date;
}

// Simulated AI responses based on keywords
const getMockResponse = (userMessage: string): string => {
  const msg = userMessage.toLowerCase();

  // Diet-related keywords
  if (msg.includes('diet') || msg.includes('beslenme') || msg.includes('yemek')) {
    return `🥗 **Beslenme Tavsiyeleri**

Dengeli bir beslenme planı için:

1. **Protein İhtiyacı**: Günde vücut ağırlığınızın kilogram başına 1.6-2g protein hedefleyin
2. **Karbonhidrat Zamanlama**: Antrenman öncesi ve sonrası karmaşık karbonhidratlar tüketin
3. **Hidrasyon**: Günde minimum 2.5-3 litre su için
4. **Öğün Sıklığı**: 3-5 ana öğün arasında dengeli dağıtım

Spesifik bir hedef için (kilo verme/alma) beslenme programınızı bir diyetisyenle planlamanızı öneririm. Randevu oluşturabilir miyim?`;
  }

  // Workout/Training keywords
  if (msg.includes('antrenman') || msg.includes('egzersiz') || msg.includes('workout') || msg.includes('spor')) {
    return `💪 **Antrenman Önerileri**

Etkili bir antrenman programı için:

• **Haftalık Plan**: 4-5 gün direnç, 2-3 gün kardiyovasküler
• **Progressive Overload**: Her hafta küçük artışlar (ağırlık/tekrar)
• **Dinlenme**: Kas grupları arası 48 saat recovery
• **Form > Ağırlık**: Doğru form her zaman öncelikli

Kişiselleştirilmiş program için uzmanlarımızdan biriyle görüşebilirsiniz. "Uzmanlar" sayfasına göz atmak ister misiniz?`;
  }

  // Mental health/Psychology keywords
  if (msg.includes('motivasyon') || msg.includes('stres') || msg.includes('kaygı') || msg.includes('psikoloji')) {
    return `🧠 **Zihinsel Sağlık & Motivasyon**

Sürdürülebilir başarı için:

1. **SMART Hedefler**: Spesifik, ölçülebilir, ulaşılabilir hedefler belirleyin
2. **Pozitif Alışkanlıklar**: Küçük, günlük rutinler oluşturun
3. **Self-Compassion**: Hatalarınızı kabul edin, kendinize karşı nazik olun
4. **Sosyal Destek**: Yolculuğunuzu paylaşacağınız bir topluluk bulun

Daha derinlemesine destek için psikolog uzmanlarımızla görüşebilirsiniz.`;
  }

  // Goal setting keywords
  if (msg.includes('hedef') || msg.includes('amaç') || msg.includes('başla')) {
    return `🎯 **Hedef Belirleme**

Başarılı bir dönüşüm için:

**Kısa Vadeli (4 hafta)**
- Haftada 3x antrenman rutini oluşturmak
- Su tüketimini artırmak (2.5L/gün)
- Uyku düzenini optimize etmek (7-8 saat)

**Orta Vadeli (12 hafta)**
- Vücut kompozisyonunda gözle görülür değişim
- Kuvvet artışı (%15-20)
- Alışkanlık otomasyonu

**Uzun Vadeli (6+ ay)**
- Sürdürülebilir yaşam tarzı değişikliği
- Hedef vücut komposizyonuna ulaşmak
- Koçluk olmadan bağımsız devam edebilme

Hangi hedef sizin için öncelikli?`;
  }

  // Package/Pricing keywords
  if (msg.includes('paket') || msg.includes('fiyat') || msg.includes('ücret')) {
    return `💰 **Hizmet Paketlerimiz**

🔹 **Tek Seans** - 500₺
→ İlk değerlendirme için ideal

⭐ **4 Haftalık Plan** - 1,800₺ (EN POPÜLER)
→ Düzenli takip + WhatsApp desteği
→ Çoğu danışanımızın tercihi

🚀 **12 Haftalık Değişim** - 5,000₺
→ Kapsamlı dönüşüm programı
→ En iyi sonuçlar için önerilen süre

Uzmanlarımız kişisel ihtiyaçlarınıza göre paket önerebilir. Profillere göz atmak ister misiniz?`;
  }

  // General/Default response
  return `👋 Merhaba! Size nasıl yardımcı olabilirim?

Ben PtYaninda'nın yapay zeka asistanıyım. Şu konularda size yardımcı olabilirim:

🥗 **Beslenme** - Diet, kilo kontrolü, sağlıklı beslenme
💪 **Antrenman** - Egzersiz programları, form teknikleri
🧠 **Motivasyon** - Zihinsel sağlık, hedef belirleme
📦 **Paketler** - Hizmet paketleri ve fiyatlandırma

Veya doğrudan uzmanlarımızdan biriyle görüşmek isterseniz, "Uzmanlar" sekmesinden randevu oluşturabilirsiniz.

Sizi en çok hangi konu ilgilendiriyor?`;
};

/**
 * Simulate AI chat with delay
 */
export const chatWithAICoach = async (message: string): Promise<AIResponse> => {
  // Simulate network delay (500ms - 1500ms)
  const delay = 500 + Math.random() * 1000;
  
  await new Promise(resolve => setTimeout(resolve, delay));

  return {
    text: getMockResponse(message),
    timestamp: new Date(),
  };
};

/**
 * Generate a session plan (for coaches)
 */
export const generateSessionPlan = async (
  clientName: string, 
  goal: string
): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 1200));

  return `# ${clientName} için Koçluk Seansı Planı

## 🎯 Hedef
${goal}

## 📋 Seans Akışı

### 1️⃣ Açılış & Check-in (5 dk)
- Genel durum değerlendirmesi
- Haftalık ilerleme kontrolü
- Enerji seviyesi ve motivasyon ölçümü

### 2️⃣ Ana Aktivite (30 dk)
${goal.toLowerCase().includes('kilo') 
  ? '- Vücut ölçümü ve analiz\n- Beslenme günlüğü incelemesi\n- Haftalık öğün planı ayarlaması'
  : '- Antrenman tekniği geliştirme\n- Progressive overload uygulama\n- Form kontrolü ve düzeltmeler'
}

### 3️⃣ Motivasyon & Mindset (7 dk)
- Karşılaşılan zorluklar üzerine konuşma
- Küçük başarıların kutlanması
- Gelecek hafta için zihinsel hazırlık

### 4️⃣ Aksiyon Planı (3 dk)
- Gelecek hafta hedefleri belirleme
- Günlük checklist oluşturma
- Sonraki seans tarihi planlama

## 📊 Başarı Kriterleri
- ✅ Haftalık 3 antrenman tamamlama
- ✅ Günlük su hedefine ulaşma (2.5L)
- ✅ Beslenme planına %80+ uyum
- ✅ Uyku kalitesi artışı (7+ saat)

## 🔜 Sonraki Adımlar
1. Haftalık ilerleme fotoğrafı çekmek
2. Günlük aktivite logunu tutmak
3. Zorlandığınızda WhatsApp destek hattını kullanmak

---
*Bu plan, ${clientName}'in kişisel ihtiyaçlarına göre oluşturulmuştur.*`;
};

/**
 * Get nutrition advice
 */
export const getNutritionAdvice = async (dietType: string): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 800));

  const adviceMap: Record<string, string> = {
    'vegan': 'Protein için kuru baklagiller, tofu, tempeh tercih edin. B12 desteği alın.',
    'keto': 'Günlük karbonhidratı 50g altında tutun. Sağlıklı yağları artırın.',
    'balanced': 'Makro oranı: %40 karbonhidrat, %30 protein, %30 yağ dengesi idealdir.',
    'default': 'Dengeli beslenme için her öğünde protein, kompleks karb ve sebze bulundurun.',
  };

  return adviceMap[dietType.toLowerCase()] || adviceMap['default'];
};

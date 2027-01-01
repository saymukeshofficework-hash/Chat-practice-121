import { InfoPage } from "@/components/ui/InfoPage";
import { dict, tr } from "@/i18n/dictionary";
import { getLang } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Privacy Policy", description: "How TETTESTHUB collects, uses and protects your information.", path: "/privacy-policy" });

export default async function PrivacyPage() {
  const lang = await getLang();
  return (
    <InfoPage lang={lang} title={tr(dict.nav.privacy, lang)} path="/privacy-policy">
      {lang === "hi" ? (
        <>
          <p>अंतिम अपडेट: 1 Jan 2027</p>
          <h2>हम कौन-सी जानकारी लेते हैं</h2>
          <ul>
            <li>संपर्क फ़ॉर्म में आप जो जानकारी देते हैं — नाम, ईमेल, फ़ोन और संदेश।</li>
            <li>भाषा की पसंद, जिसे एक कुकी में सहेजा जाता है।</li>
            <li>खाता और खरीद सुविधा शुरू होने पर: खाता विवरण और ऑर्डर इतिहास। कार्ड/UPI विवरण हम स्वयं संग्रहीत नहीं करते — भुगतान प्रदाता उन्हें संभालता है।</li>
          </ul>
          <h2>विज़िट और ऑर्डर कहाँ से आए</h2>
          <p>tettesthub.in और shiksha.buzz पर हम नोट करते हैं कि आप कहाँ से आए (जैसे Google, Instagram, WhatsApp, विज्ञापन, कोई दूसरी साइट या सीधे), ताकि पता चले कि विद्यार्थी किस रास्ते से आते हैं।</p>
          <ul>
            <li>हर विज़िट पर: स्रोत, लिंक का कैंपेन टैग, खोला गया पेज, साइट, समय, और यह ब्राउज़र हमारे लिए नया है या नहीं। इस रिकॉर्ड में नाम, फ़ोन नंबर, ईमेल या खाते की जानकारी नहीं होती।</li>
            <li>आपके ब्राउज़र में: आप पहली बार कहाँ से आए, उसका कैंपेन टैग, पहला पेज और समय, तथा पिछली विज़िट का समय याद रखा जाता है। पहला स्रोत 90 दिन बाद बदला जा सकता है। shiksha.buzz से tettesthub.in के लिंक पर यह स्रोत साथ जाता है।</li>
            <li>भुगतान शुरू करने पर: वही पहला स्रोत, टैग, पेज और समय आपके ऑर्डर नंबर के साथ सेव होते हैं। इसलिए यह आपके ऑर्डर और उसमें दिए गए संपर्क विवरण से जुड़ता है, भुगतान पूरा न हो तब भी।</li>
            <li>यह जानकारी Supabase में रखी जाती है और बेची नहीं जाती। TETTESTHUB Android ऐप के अंदर की विज़िट नहीं गिनी जातीं।</li>
            <li>किसी ब्राउज़र में इसे बंद करने के लिए, हर साइट पर एक बार किसी पेज के पते के अंत में <code>?notrack=1</code> जोड़कर खोलें। ब्राउज़र का डेटा साफ़ करने पर याद रखी गई जानकारी और यह बंद करने की सेटिंग, दोनों हट जाती हैं।</li>
          </ul>
          <h2>Meta Pixel</h2>
          <p>shiksha.buzz पर Meta Pixel नहीं चलता। tettesthub.in वेबसाइट विज्ञापन के लिए विज़िट और खरीद की कुछ जानकारी Meta (Facebook/Instagram) को भेजती है। पूरी जानकारी <a href="https://tettesthub.in/examhelp/privacy-policy/?utm_source=shiksha.buzz">tettesthub.in की गोपनीयता नीति</a> में है।</p>
          <h2>उपयोग</h2>
          <p>आपके प्रश्नों का उत्तर देने, खरीदी गई सामग्री तक पहुँच देने और सेवा सुधारने के लिए। हम आपकी व्यक्तिगत जानकारी बेचते नहीं हैं।</p>
          <h2>एनालिटिक्स</h2>
          <p>यदि सक्षम किया गया, तो हम साइट उपयोग समझने के लिए Google Analytics जैसे टूल का उपयोग कर सकते हैं।</p>
          <h2>संपर्क</h2>
          <p>गोपनीयता संबंधी प्रश्नों के लिए संपर्क पृष्ठ का उपयोग करें।</p>
        </>
      ) : (
        <>
          <p>Last updated: 1 Jan 2027</p>
          <h2>What we collect</h2>
          <ul>
            <li>What you enter in the contact form — name, email, phone and message.</li>
            <li>Your language choice, stored in a cookie.</li>
            <li>Once accounts and purchases launch: account details and order history. We do not store card/UPI details ourselves — the payment provider handles them.</li>
          </ul>
          <h2>Where visits and orders come from</h2>
          <p>On tettesthub.in and shiksha.buzz we note where you came from (for example Google, Instagram, WhatsApp, an ad, another site or a direct visit), so we know how students find us.</p>
          <ul>
            <li>Each visit: the source, the campaign tag in the link, the page you opened, the site, the time, and whether this browser is new to us. This record has no name, phone number, email or account details.</li>
            <li>In your browser: we remember where you first came from, its campaign tag, the first page and time, and the time of your last visit. The first source can be replaced after 90 days. Links from shiksha.buzz to tettesthub.in carry it across.</li>
            <li>When you start a payment: that first source, tag, page and time are saved with your order number. So they are linked to your order and the contact details given for it, even if the payment is not completed.</li>
            <li>This is stored with Supabase and is not sold. Visits inside the TETTESTHUB Android app are not counted.</li>
            <li>To switch it off in a browser, open any page with <code>?notrack=1</code> at the end of its address, once on each site. Clearing your browser data removes what was remembered, and this off setting too.</li>
          </ul>
          <h2>Meta Pixel</h2>
          <p>shiksha.buzz does not use Meta Pixel. The tettesthub.in website does send Meta (Facebook and Instagram) some visit and purchase information for advertising. See the <a href="https://tettesthub.in/examhelp/privacy-policy/?utm_source=shiksha.buzz">tettesthub.in privacy policy</a>.</p>
          <h2>How we use it</h2>
          <p>To answer your questions, give access to purchased content and improve the service. We do not sell your personal information.</p>
          <h2>Analytics</h2>
          <p>If enabled, we may use tools such as Google Analytics to understand how the site is used.</p>
          <h2>Contact</h2>
          <p>For privacy questions, use the contact page.</p>
        </>
      )}
    </InfoPage>
  );
}

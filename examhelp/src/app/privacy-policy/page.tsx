import { InfoPage } from "@/components/ui/InfoPage";
import { dict, tr } from "@/i18n/dictionary";
import { getLang } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMeta({ title: "Privacy Policy", description: "How TETTESTHUB collects, uses and protects your information.", path: "/privacy-policy" });

const UPDATED = "1 Jan 2027";
const DELETE_URL = "https://tettesthub.in/examhelp/delete-account/";

// Both languages are always shown (Play reviewers read English). Keep in sync with the Play Data safety form.
function Hindi() {
  return (
    <>
      <p>अंतिम अपडेट: {UPDATED}। यह नीति tettesthub.in वेबसाइट और TETTESTHUB Android ऐप (in.tettesthub.app) दोनों पर लागू है।</p>
      <h2>हम कौन-सी जानकारी लेते हैं</h2>
      <ul>
        <li>खाता: नाम, ईमेल या मोबाइल नंबर और लॉगिन जानकारी (Supabase के ज़रिए)।</li>
        <li>टेस्ट के परिणाम, प्रगति और खरीदी गई सामग्री की एक्सेस।</li>
        <li>खरीद: ऑर्डर ID, राशि और तारीख। भुगतान Razorpay संभालता है; कार्ड/UPI विवरण हम संग्रहीत नहीं करते।</li>
        <li>सूचनाएँ (push): अगर आप अनुमति देते हैं, तो डिवाइस का push सब्सक्रिप्शन टोकन, ताकि रोज़ के करेंट अफेयर्स और ज़रूरी अपडेट भेजे जा सकें। आप फ़ोन की सेटिंग में इसे कभी भी बंद कर सकते हैं।</li>
        <li>ऐप रेटिंग: ऐप में दी गई स्टार रेटिंग और आपका लिखा नाम (वैकल्पिक)।</li>
        <li>संपर्क फ़ॉर्म/WhatsApp पर आप जो जानकारी भेजते हैं, और भाषा की पसंद (कुकी)।</li>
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
      <h2>Meta Pixel (Facebook/Instagram विज्ञापन)</h2>
      <p>tettesthub.in वेबसाइट Meta (Facebook और Instagram की कंपनी) का Meta Pixel इस्तेमाल करती है, ताकि हमारे विज्ञापनों का असर नापा जा सके और वे सही लोगों को दिखें। आपके ब्राउज़र से Meta को सीधे यह जानकारी जाती है:</p>
      <ul>
        <li>आपने कौन-सा पेज खोला (पेज का पूरा पता, उसमें लगे टैग सहित), आपका IP पता, ब्राउज़र और डिवाइस की जानकारी, और Meta की कुकी पहचान।</li>
        <li>कुछ काम, जैसे रजिस्टर का बटन दबाना, भुगतान की विंडो खोलना और भुगतान पूरा होना, साथ में प्रोडक्ट का नाम, राशि और भुगतान ID। Pixel पेज पर दबाए गए बटन अपने आप भी नोट कर सकता है।</li>
        <li>इन घटनाओं के साथ हम आपका नाम, ईमेल या फ़ोन नंबर नहीं भेजते। फिर भी Meta इस जानकारी को आपके Facebook या Instagram खाते से जोड़ सकता है और अपनी डेटा नीति के अनुसार इस्तेमाल करता है।</li>
        <li>TETTESTHUB Android ऐप के अंदर यह Pixel नहीं चलता, और shiksha.buzz पर भी नहीं। <code>?notrack=1</code> से यह बंद नहीं होता। इसे रोकने के लिए ब्राउज़र का tracking blocker या अपने Facebook खाते की विज्ञापन सेटिंग इस्तेमाल करें।</li>
      </ul>
      <h2>उपयोग</h2>
      <p>लॉगिन, खरीदी गई सामग्री तक पहुँच, टेस्ट परिणाम दिखाने, सूचनाएँ भेजने, सहायता देने और सेवा सुधारने के लिए। हम अपनी साइट पर कोई विज्ञापन नहीं दिखाते और आपकी जानकारी बेचते नहीं हैं। हमारी वेबसाइट विज्ञापन के लिए विज़िट और खरीद की कुछ जानकारी Meta को भेजती है, जैसा ऊपर Meta Pixel में बताया गया है।</p>
      <h2>सेवा प्रदाता</h2>
      <p>Supabase (खाता और डेटाबेस), Razorpay (भुगतान, केवल वेबसाइट पर) और GitHub Pages (होस्टिंग) हमारी ओर से डेटा प्रोसेस करते हैं। सारा डेटा HTTPS से एन्क्रिप्ट होकर भेजा जाता है।</p>
      <h2>डेटा रखना और हटाना</h2>
      <p>खाता डिलीट करने के लिए <a href={DELETE_URL}>{DELETE_URL}</a> पर अनुरोध भेजें। 30 दिनों के भीतर डेटा हटा दिया जाता है; कर और भुगतान रिकॉर्ड कानून के अनुसार अधिकतम 7 वर्ष तक रखे जा सकते हैं।</p>
      <h2>बच्चे</h2>
      <p>यह सेवा 18 वर्ष और उससे अधिक उम्र के परीक्षार्थियों के लिए है।</p>
      <h2>संपर्क</h2>
      <p>गोपनीयता संबंधी प्रश्नों के लिए <a href="/examhelp/contact/">संपर्क पेज</a>{site.contact.email ? <> या <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></> : null} का उपयोग करें।</p>
    </>
  );
}

function English() {
  return (
    <>
      <p>Last updated: {UPDATED}. This policy covers the tettesthub.in website and the TETTESTHUB Android app (in.tettesthub.app).</p>
      <h2>What we collect</h2>
      <ul>
        <li>Account: name, email or mobile number and login details (via Supabase).</li>
        <li>Test results, progress and access to purchased content.</li>
        <li>Purchases: order ID, amount and date. Payments are handled by Razorpay; we do not store card/UPI details.</li>
        <li>Notifications (push): if you allow them, your device&apos;s push subscription token, used to send daily current affairs and important updates. You can turn this off in your phone settings at any time.</li>
        <li>App rating: the star rating you give in the app and the name you type (optional).</li>
        <li>What you send through the contact form or WhatsApp, and your language choice (cookie).</li>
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
      <h2>Meta Pixel (Facebook and Instagram advertising)</h2>
      <p>The tettesthub.in website uses Meta Pixel, a tool from Meta (the company behind Facebook and Instagram), to measure our ads and to show them to suitable people. Your browser sends Meta directly:</p>
      <ul>
        <li>The pages you open (the full page address, including any tags in it), your IP address, browser and device details, and Meta&apos;s cookie identifiers.</li>
        <li>Actions such as pressing a register button, opening the payment window and completing a payment, with the product name, amount and payment ID. The pixel may also note button presses on a page by itself.</li>
        <li>We do not send your name, email or phone number with these events. Meta may still connect the information to your Facebook or Instagram account, and uses it under its own data policy.</li>
        <li>The pixel does not run inside the TETTESTHUB Android app or on shiksha.buzz. <code>?notrack=1</code> does not switch it off. To limit it, use your browser&apos;s tracking blocker or the ad settings in your Facebook account.</li>
      </ul>
      <h2>How we use it</h2>
      <p>To log you in, give access to purchased content, show test results, send notifications, provide support and improve the service. We show no ads on our site and do not sell your information. Our website does send Meta some visit and purchase information for advertising, as described above under Meta Pixel.</p>
      <h2>Service providers</h2>
      <p>Supabase (accounts and database), Razorpay (payments, website only) and GitHub Pages (hosting) process data on our behalf. All data is encrypted in transit over HTTPS.</p>
      <h2>Data retention and deletion</h2>
      <p>To delete your account, send a request at <a href={DELETE_URL}>{DELETE_URL}</a>. Data is deleted within 30 days; tax and payment records may be kept for up to 7 years as required by law.</p>
      <h2>Children</h2>
      <p>This service is meant for exam candidates aged 18 and over.</p>
      <h2>Contact</h2>
      <p>For privacy questions, use the <a href="/examhelp/contact/">contact page</a>{site.contact.email ? <> or <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></> : null}.</p>
    </>
  );
}

export default async function PrivacyPage() {
  const lang = await getLang();
  return (
    <InfoPage lang={lang} title={tr(dict.nav.privacy, lang)} path="/privacy-policy">
      {lang === "hi" ? (<><Hindi /><hr /><English /></>) : (<><English /><hr /><Hindi /></>)}
    </InfoPage>
  );
}

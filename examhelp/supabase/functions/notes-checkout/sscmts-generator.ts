// Original SSC MTS practice-paper generator. Paper number is part of every deterministic
// parameter sequence so question prompts remain distinct across Tests 2–25.
type Bilingual = { hi: string; en: string };
type Question = { s: string; d: "m"; a: number; q: Bilingual; o: { hi: string[]; en: string[] }; sol: Bilingual };
const makeQ = (s: string, hi: string, en: string, answer: string | number, wrong: (string | number)[], shi: string, sen: string, seed: number): Question => {
  const a = String(answer);
  const opts = [a, ...wrong.map(String).filter((x, i, all) => x !== a && all.indexOf(x) === i)].slice(0, 4);
  const textFillers = ["none of these", "all of these", "not applicable", "cannot be determined"];
  while (opts.length < 4) {
    const numeric = Number(a);
    const filler = Number.isFinite(numeric) ? String(numeric + 11 + opts.length + seed) : textFillers.find((x) => !opts.includes(x))!;
    opts.push(filler);
  }
  const shift = seed % 4;
  const ordered = opts.slice(shift).concat(opts.slice(0, shift));
  return { s, d: "m", a: ordered.indexOf(a), q: { hi, en }, o: { hi: ordered, en: ordered }, sol: { hi: shi, en: sen } };
};
const factBank: [string, string, string, string][] = [
  ["भारत का संविधान कब लागू हुआ?", "On which date did the Constitution of India come into force?", "26 जनवरी 1950", "26 January 1950"],
  ["भारतीय संविधान की प्रारूप समिति के अध्यक्ष कौन थे?", "Who chaired the Drafting Committee of the Indian Constitution?", "डॉ. बी. आर. आंबेडकर", "Dr B. R. Ambedkar"],
  ["दहन में सहायक गैस कौन-सी है?", "Which gas supports combustion?", "ऑक्सीजन", "Oxygen"],
  ["विश्व का सबसे बड़ा महासागर कौन-सा है?", "Which is the largest ocean in the world?", "प्रशांत महासागर", "Pacific Ocean"],
  ["विश्व का सबसे बड़ा महाद्वीप कौन-सा है?", "Which is the largest continent in the world?", "एशिया", "Asia"],
  ["रतौंधी किस विटामिन की कमी से होती है?", "Night blindness is caused by deficiency of which vitamin?", "विटामिन A", "Vitamin A"],
  ["मानव शरीर में रक्त को छानने वाला प्रमुख अंग कौन-सा है?", "Which organ primarily filters blood in the human body?", "वृक्क (गुर्दे)", "Kidneys"],
  ["विटामिन C की कमी से कौन-सा रोग होता है?", "Deficiency of vitamin C causes which disease?", "स्कर्वी", "Scurvy"],
  ["प्रकाश संश्लेषण में पौधे कौन-सी गैस ग्रहण करते हैं?", "Which gas do plants absorb during photosynthesis?", "कार्बन डाइऑक्साइड", "Carbon dioxide"],
  ["जल का रासायनिक सूत्र क्या है?", "What is the chemical formula of water?", "H₂O", "H₂O"],
  ["बल की SI इकाई क्या है?", "What is the SI unit of force?", "न्यूटन", "Newton"],
  ["ध्वनि किस माध्यम में संचरित नहीं हो सकती?", "Through which medium can sound not travel?", "निर्वात", "Vacuum"],
  ["विद्युत धारा की SI इकाई क्या है?", "What is the SI unit of electric current?", "एम्पियर", "Ampere"],
  ["भारतीय अंतरिक्ष अनुसंधान संगठन का मुख्यालय कहाँ है?", "Where is ISRO headquarters located?", "बेंगलुरु", "Bengaluru"],
  ["उदासीन विलयन का pH मान कितना होता है?", "What is the pH value of a neutral solution?", "7", "7"],
  ["तापमान की SI इकाई क्या है?", "What is the SI unit of temperature?", "केल्विन", "Kelvin"],
  ["राज्यसभा का पदेन सभापति कौन होता है?", "Who is the ex-officio Chairman of the Rajya Sabha?", "उपराष्ट्रपति", "Vice-President"],
  ["मौलिक कर्तव्य संविधान के किस भाग में हैं?", "In which Part of the Constitution are Fundamental Duties listed?", "भाग IVA", "Part IVA"],
  ["भारत में हरित क्रांति का प्रमुख संबंध किससे है?", "The Green Revolution in India is chiefly associated with whom?", "एम. एस. स्वामीनाथन", "M. S. Swaminathan"],
  ["श्वेत क्रांति का संबंध किससे है?", "The White Revolution is associated with which sector?", "दुग्ध उत्पादन", "Milk production"],
  ["वायुमंडलीय दाब मापने का यंत्र क्या है?", "Which instrument measures atmospheric pressure?", "बैरोमीटर", "Barometer"],
  ["सांची स्तूप किस राज्य में स्थित है?", "Sanchi Stupa is located in which state?", "मध्य प्रदेश", "Madhya Pradesh"],
  ["खजुराहो के मंदिर किस राज्य में हैं?", "The Khajuraho temples are in which state?", "मध्य प्रदेश", "Madhya Pradesh"],
  ["भारत की पहली महिला प्रधानमंत्री कौन थीं?", "Who was India's first woman Prime Minister?", "इंदिरा गांधी", "Indira Gandhi"],
  ["भारतीय रिजर्व बैंक की स्थापना किस वर्ष हुई?", "In which year was the Reserve Bank of India established?", "1935", "1935"],
  ["जापान की मुद्रा क्या है?", "What is the currency of Japan?", "येन", "Yen"],
  ["अंतरराष्ट्रीय योग दिवस कब मनाया जाता है?", "When is International Yoga Day observed?", "21 जून", "21 June"],
  ["ओजोन परत मुख्यतः वायुमंडल की किस परत में है?", "The ozone layer is mainly found in which atmospheric layer?", "समताप मंडल", "Stratosphere"],
  ["पृथ्वी का प्राकृतिक उपग्रह कौन-सा है?", "What is Earth's natural satellite?", "चंद्रमा", "The Moon"],
  ["मानव हृदय में कितने कक्ष होते हैं?", "How many chambers are in the human heart?", "चार", "Four"],
  ["रक्त का लाल रंग किसके कारण होता है?", "What gives blood its red colour?", "हीमोग्लोबिन", "Haemoglobin"],
  ["किस ग्रह को लाल ग्रह कहा जाता है?", "Which planet is called the Red Planet?", "मंगल", "Mars"],
  ["भारत का राष्ट्रीय वृक्ष कौन-सा है?", "What is India's national tree?", "बरगद", "Banyan"],
  ["भारत का राष्ट्रीय फूल कौन-सा है?", "What is India's national flower?", "कमल", "Lotus"],
  ["भारत का राष्ट्रीय पक्षी कौन-सा है?", "What is India's national bird?", "मोर", "Peacock"],
  ["भारतीय संसद के कितने सदन हैं?", "How many Houses does the Indian Parliament have?", "दो", "Two"],
  ["पंचायती राज से संबंधित संविधान संशोधन कौन-सा है?", "Which Constitutional Amendment relates to Panchayati Raj?", "73वाँ", "73rd"],
  ["नगरपालिकाओं से संबंधित संविधान संशोधन कौन-सा है?", "Which Constitutional Amendment relates to municipalities?", "74वाँ", "74th"],
  ["भारत का निर्वाचन आयोग किस अनुच्छेद के अंतर्गत है?", "Which Article provides for the Election Commission of India?", "अनुच्छेद 324", "Article 324"],
  ["मौलिक अधिकार संविधान के किस भाग में हैं?", "Fundamental Rights are in which Part of the Constitution?", "भाग III", "Part III"],
  ["नीति निदेशक तत्व किस भाग में हैं?", "Directive Principles of State Policy are in which Part?", "भाग IV", "Part IV"],
  ["भारत का राष्ट्रीय गीत किसने लिखा?", "Who wrote India's national song?", "बंकिमचंद्र चट्टोपाध्याय", "Bankim Chandra Chatterjee"],
  ["भारत का राष्ट्रगान किसने लिखा?", "Who wrote India's national anthem?", "रवीन्द्रनाथ टैगोर", "Rabindranath Tagore"],
  ["दांडी मार्च किस वर्ष हुआ?", "In which year did the Dandi March take place?", "1930", "1930"],
  ["भारत छोड़ो आंदोलन किस वर्ष शुरू हुआ?", "In which year did the Quit India Movement begin?", "1942", "1942"],
  ["जलियांवाला बाग हत्याकांड किस वर्ष हुआ?", "In which year did the Jallianwala Bagh massacre occur?", "1919", "1919"],
  ["भारतीय राष्ट्रीय कांग्रेस की स्थापना किस वर्ष हुई?", "In which year was the Indian National Congress founded?", "1885", "1885"],
  ["भारत का सबसे ऊँचा पर्वत शिखर (भारत में) कौन-सा है?", "Which is the highest mountain peak in India?", "कंचनजंघा", "Kangchenjunga"],
  ["थार मरुस्थल मुख्यतः किस राज्य में है?", "The Thar Desert is mainly located in which state?", "राजस्थान", "Rajasthan"],
  ["चिल्का झील किस राज्य में है?", "Chilika Lake is in which state?", "ओडिशा", "Odisha"],
  ["लोकटक झील किस राज्य में स्थित है?", "Loktak Lake is located in which state?", "मणिपुर", "Manipur"],
  ["भारत का सबसे दक्षिणी बिंदु (द्वीपीय क्षेत्र सहित) कौन-सा है?", "What is India's southernmost point including island territory?", "इंदिरा पॉइंट", "Indira Point"],
  ["कपास की खेती के लिए कौन-सी मिट्टी उपयुक्त मानी जाती है?", "Which soil is considered suitable for cotton cultivation?", "काली मिट्टी", "Black soil"],
  ["भाखड़ा नांगल बाँध किस नदी पर है?", "Bhakra Nangal Dam is built on which river?", "सतलुज", "Sutlej"],
  ["हीराकुंड बाँध किस नदी पर बना है?", "Hirakud Dam is built on which river?", "महानदी", "Mahanadi"],
  ["भारत में चाय उत्पादन के लिए प्रसिद्ध राज्य कौन-सा है?", "Which Indian state is famous for tea production?", "असम", "Assam"],
  ["कथकली किस राज्य का शास्त्रीय नृत्य है?", "Kathakali is a classical dance form of which state?", "केरल", "Kerala"],
  ["भरतनाट्यम किस राज्य से संबंधित है?", "Bharatanatyam is associated with which state?", "तमिलनाडु", "Tamil Nadu"],
  ["ओडिसी किस राज्य का शास्त्रीय नृत्य है?", "Odissi is the classical dance of which state?", "ओडिशा", "Odisha"],
  ["बिहू किस राज्य का प्रमुख त्योहार है?", "Bihu is a major festival of which state?", "असम", "Assam"],
  ["पोंगल किस राज्य का प्रमुख त्योहार है?", "Pongal is a major festival of which state?", "तमिलनाडु", "Tamil Nadu"],
  ["किस धातु को तरल धातु कहा जाता है?", "Which metal is liquid at room temperature?", "पारा", "Mercury"],
  ["सबसे हल्की गैस कौन-सी है?", "Which is the lightest gas?", "हाइड्रोजन", "Hydrogen"],
  ["सामान्य नमक का रासायनिक नाम क्या है?", "What is the chemical name of common salt?", "सोडियम क्लोराइड", "Sodium chloride"],
  ["नींबू में मुख्यतः कौन-सा अम्ल पाया जाता है?", "Which acid is chiefly present in lemon?", "सिट्रिक अम्ल", "Citric acid"],
  ["मानव शरीर की सबसे बड़ी ग्रंथि कौन-सी है?", "What is the largest gland in the human body?", "यकृत", "Liver"],
  ["मानव शरीर की सबसे बड़ी हड्डी कौन-सी है?", "What is the largest bone in the human body?", "फीमर", "Femur"],
  ["इंसुलिन का स्राव किस अंग से होता है?", "Which organ secretes insulin?", "अग्न्याशय", "Pancreas"],
  ["मलेरिया किस परजीवी से होता है?", "Malaria is caused by which parasite?", "प्लाज्मोडियम", "Plasmodium"],
  ["टीबी मुख्यतः किस अंग को प्रभावित करती है?", "Tuberculosis most commonly affects which organ?", "फेफड़े", "Lungs"],
  ["कंप्यूटर का मस्तिष्क किसे कहा जाता है?", "Which component is called the brain of a computer?", "CPU", "CPU"],
  ["कंप्यूटर में अस्थायी स्मृति कौन-सी है?", "Which is the volatile memory in a computer?", "RAM", "RAM"],
  ["बाइनरी संख्या पद्धति में कितने अंक होते हैं?", "How many digits are used in the binary number system?", "दो", "Two"],
  ["WWW का पूरा नाम क्या है?", "What is the full form of WWW?", "वर्ल्ड वाइड वेब", "World Wide Web"],
  ["ई-मेल में CC का अर्थ क्या है?", "What does CC mean in email?", "कार्बन कॉपी", "Carbon Copy"],
  ["भारत में योजना आयोग के स्थान पर कौन-सी संस्था बनी?", "Which institution replaced the Planning Commission in India?", "नीति आयोग", "NITI Aayog"],
  ["भारत का केंद्रीय बैंक कौन-सा है?", "What is the central bank of India?", "भारतीय रिजर्व बैंक", "Reserve Bank of India"],
  ["GST भारत में किस वर्ष लागू हुआ?", "In which year was GST implemented in India?", "2017", "2017"],
  ["भारत में राष्ट्रीय आय का अनुमान कौन जारी करता है?", "Which body releases national income estimates in India?", "राष्ट्रीय सांख्यिकी कार्यालय", "National Statistical Office"],
  ["मुद्रास्फीति का सामान्य अर्थ क्या है?", "What is the general meaning of inflation?", "कीमतों के सामान्य स्तर में वृद्धि", "A rise in the general price level"],
  ["विश्व स्वास्थ्य संगठन का मुख्यालय कहाँ है?", "Where is the headquarters of the World Health Organization?", "जिनेवा", "Geneva"],
  ["संयुक्त राष्ट्र संघ की स्थापना किस वर्ष हुई?", "In which year was the United Nations established?", "1945", "1945"],
  ["UNESCO का मुख्यालय कहाँ है?", "Where is UNESCO headquartered?", "पेरिस", "Paris"],
  ["ओलंपिक खेल सामान्यतः कितने वर्ष के अंतराल पर होते हैं?", "How often are the Olympic Games normally held?", "चार वर्ष", "Four years"],
  ["हॉकी की एक टीम में मैदान पर कितने खिलाड़ी होते हैं?", "How many players from one hockey team are on the field?", "11", "11"],
  ["शतरंज की बिसात में कुल कितने खाने होते हैं?", "How many squares are on a chessboard?", "64", "64"],
  ["भारत का पहला नोबेल पुरस्कार किस क्षेत्र में मिला था?", "In which field did the first Nobel Prize awarded to an Indian come?", "साहित्य", "Literature"],
  ["रवीन्द्रनाथ टैगोर को नोबेल पुरस्कार किस वर्ष मिला?", "In which year did Rabindranath Tagore receive the Nobel Prize?", "1913", "1913"],
  ["भारत में राष्ट्रीय विज्ञान दिवस कब मनाया जाता है?", "When is National Science Day observed in India?", "28 फरवरी", "28 February"],
  ["राष्ट्रीय मतदाता दिवस कब मनाया जाता है?", "When is National Voters' Day observed in India?", "25 जनवरी", "25 January"],
  ["भारतीय संविधान सभा की पहली बैठक कब हुई?", "When did the Constituent Assembly of India first meet?", "9 दिसंबर 1946", "9 December 1946"],
  ["संविधान की प्रस्तावना में भारत को किस रूप में वर्णित किया गया है?", "How is India described in the Preamble of the Constitution?", "सम्पूर्ण प्रभुत्व-संपन्न समाजवादी पंथनिरपेक्ष लोकतंत्रात्मक गणराज्य", "Sovereign socialist secular democratic republic"],
  ["भारत में सर्वोच्च न्यायालय कहाँ स्थित है?", "Where is the Supreme Court of India located?", "नई दिल्ली", "New Delhi"],
  ["मध्य प्रदेश की राजधानी क्या है?", "What is the capital of Madhya Pradesh?", "भोपाल", "Bhopal"],
  ["मध्य प्रदेश का गठन कब हुआ?", "When was Madhya Pradesh formed?", "1 नवंबर 1956", "1 November 1956"],
  ["मध्य प्रदेश का राज्य पशु कौन-सा है?", "What is the state animal of Madhya Pradesh?", "बारहसिंगा", "Barasingha"],
  ["मध्य प्रदेश का राज्य पक्षी कौन-सा है?", "What is the state bird of Madhya Pradesh?", "दूधराज", "Asian paradise flycatcher"],
  ["भीमबेटका शैलाश्रय किस जिले में हैं?", "Bhimbetka rock shelters are in which district?", "रायसेन", "Raisen"],
  ["कान्हा राष्ट्रीय उद्यान किस राज्य में है?", "Kanha National Park is in which state?", "मध्य प्रदेश", "Madhya Pradesh"],
  ["नर्मदा नदी का उद्गम स्थल कहाँ है?", "Where does the Narmada River originate?", "अमरकंटक", "Amarkantak"],
  ["उज्जैन किस नदी के किनारे स्थित है?", "Ujjain is situated on the bank of which river?", "क्षिप्रा", "Shipra"],
  ["मध्य प्रदेश उच्च न्यायालय की मुख्य पीठ कहाँ है?", "Where is the principal seat of the Madhya Pradesh High Court?", "जबलपुर", "Jabalpur"],
  ["मध्य प्रदेश का राजकीय खेल किसे माना जाता है?", "Which sport is recognised as the state sport of Madhya Pradesh?", "मलखंब", "Mallakhamb"],
  ["मध्य प्रदेश में स्थित साँची किस धर्म से विशेष रूप से जुड़ा है?", "Sanchi in Madhya Pradesh is especially associated with which religion?", "बौद्ध धर्म", "Buddhism"],
  ["तानसेन समारोह किस शहर में आयोजित होता है?", "Tansen Samaroh is held in which city?", "ग्वालियर", "Gwalior"],
  ["मध्य प्रदेश का प्रसिद्ध महाकालेश्वर ज्योतिर्लिंग कहाँ है?", "Where is the Mahakaleshwar Jyotirlinga located?", "उज्जैन", "Ujjain"],
  ["मध्य प्रदेश का सबसे बड़ा शहर (जनसंख्या) कौन-सा है?", "Which is the largest city in Madhya Pradesh by population?", "इंदौर", "Indore"]
];
const nouns = ["the diligent clerk", "a young scientist", "the village teacher", "our new manager", "the careful driver", "the bright student", "a skilled artist", "the office assistant", "the farmer", "the shopkeeper", "the engineer", "the librarian", "the athlete", "the nurse", "the pilot", "the gardener", "the reporter", "the musician", "the traveller", "the mechanic"];
const verbs = ["complete", "review", "prepare", "organise", "deliver", "explain", "collect", "arrange", "repair", "publish", "measure", "compare", "design", "protect", "record", "discuss", "inspect", "translate", "calculate", "improve"];
const wordPairs: [string,string,string,string][] = [
  ["abundant","plentiful","scarce","rare"],["brief","concise","lengthy","unclear"],["ancient","old","modern","recent"],["assist","help","hinder","refuse"],["cautious","careful","careless","reckless"],["diligent","hard-working","lazy","idle"],["expand","enlarge","shrink","reduce"],["fragile","delicate","strong","sturdy"],["genuine","authentic","false","fake"],["hostile","unfriendly","kind","friendly"],["inevitable","unavoidable","avoidable","uncertain"],["liberty","freedom","captivity","control"],["modest","humble","arrogant","proud"],["obsolete","outdated","current","modern"],["permit","allow","forbid","prevent"],["rapid","swift","slow","sluggish"],["reluctant","unwilling","eager","keen"],["vital","essential","trivial","minor"],["vacant","empty","occupied","filled"],["weary","tired","energetic","fresh"]
];
export function makeSscMtsTest(requested: number) {
  const testNo = Math.max(2, Math.min(25, Number(requested) || 2));
  const base = (testNo - 2) * 25;
  const questions: Question[] = [];
  // Numerical & Mathematical Ability — 20 distinct parameterised questions per paper.
  for (let i = 0; i < 20; i++) {
    const k = (testNo - 2) * 20 + i, t = i % 10;
    if (t === 0) { const n = 240 + 7*k, p = [5,10,12,15,20,25,30,40][k%8], a=n*p/100; questions.push(makeQ("ma", `${n} का ${p}% कितना है?`, `What is ${p}% of ${n}?`, a, [a+3,a+6,Math.max(0,a-3)], `${n} × ${p}/100 = ${a}।`, `${n} × ${p}/100 = ${a}.`, k)); }
    else if (t === 1) { const p=600+125*k,r=[4,5,6,8,10][k%5],y=1+k%4,a=p*r*y/100; questions.push(makeQ("ma", `₹${p} पर ${r}% वार्षिक दर से ${y} वर्ष का साधारण ब्याज?`, `Find simple interest on ₹${p} at ${r}% per annum for ${y} year(s). `, a,[a+50,a+100,Math.max(0,a-50)], `SI = P×R×T/100 = ₹${a}।`, `SI = P×R×T/100 = ₹${a}.`,k)); }
    else if (t === 2) { const a=18+3*k,b=7+(k%13),v=a*b; questions.push(makeQ("ma", `${a} × ${b} का मान ज्ञात कीजिए।`, `Calculate ${a} × ${b}.`,v,[v+a,v+b,v+1],`${a} × ${b} = ${v}।`,`${a} × ${b} = ${v}.`,k)); }
    else if (t === 3) { const a=120+5*k,b=80+3*k,c=60+2*k,v=a+b+c; questions.push(makeQ("ma", `${a}, ${b} और ${c} का औसत कितना है?`, `Find the average of ${a}, ${b} and ${c}.`,v/3,[v/3+5,v/3-5,v/3+10],`औसत = (${a}+${b}+${c}) ÷ 3 = ${v/3}।`,`Average = (${a}+${b}+${c}) ÷ 3 = ${v/3}.`,k)); }
    else if (t === 4) { const a=2+k%17,b=3+(k*3)%19,g=(a*b),v=g+((k%5)+1)*a; questions.push(makeQ("ma", `दो संख्याओं का अनुपात ${a}:${b} है और पहली संख्या ${a} के ${((k%5)+1)} गुने के बराबर ${v} है। दूसरी संख्या ज्ञात करें।`, `Two numbers are in ratio ${a}:${b}. If the first is ${v}, find the second.`,v*b/a,[v+ b,v-b,v*a/b],`दूसरी संख्या = ${v} × ${b}/${a} = ${v*b/a}।`,`Second number = ${v} × ${b}/${a} = ${v*b/a}.`,k)); }
    else if (t === 5) { const d=36+2*k,s=3+(k%8),v=d*s; questions.push(makeQ("ma", `एक वाहन ${d} किमी/घंटा की गति से ${s} घंटे चलता है। दूरी कितनी होगी?`, `A vehicle travels at ${d} km/h for ${s} hours. Find the distance.`,v,[v+ d,v-s,v+10],`दूरी = गति × समय = ${d} × ${s} = ${v} किमी।`,`Distance = speed × time = ${d} × ${s} = ${v} km.`,k)); }
    else if (t === 6) { const cp=300+40*k,pr=[5,10,15,20,25][k%5],v=cp*(100+pr)/100; questions.push(makeQ("ma", `₹${cp} के क्रय मूल्य पर ${pr}% लाभ हो, तो विक्रय मूल्य?`, `An item costs ₹${cp}. Find its selling price at ${pr}% profit.`,v,[v+20,v-20,cp-pr],`विक्रय मूल्य = ${cp} × (100+${pr})/100 = ₹${v}।`,`Selling price = ${cp} × (100+${pr})/100 = ₹${v}.`,k)); }
    else if (t === 7) { const n=12+2*k,div=[3,4,6,8,9][k%5],v=n*div; questions.push(makeQ("ma", `${n} और ${v} का महत्तम समापवर्तक कितना है?`, `Find the HCF of ${n} and ${v}.`,n,[div,n+div,v/n],`क्योंकि ${v} = ${n} × ${div}, HCF = ${n}।`,`Since ${v} = ${n} × ${div}, HCF = ${n}.`,k)); }
    else if (t === 8) { const l=2+Math.floor(k/10),w=3+(k%7),v=2*(l+w); questions.push(makeQ("ma", `लंबाई ${l*5} सेमी और चौड़ाई ${w*4} सेमी वाले आयत का परिमाप?`, `Find the perimeter of a rectangle of length ${l*5} cm and width ${w*4} cm.`,2*(l*5+w*4),[v*4,v*5,2*(l*5+w*4)+10],`परिमाप = 2 × (लंबाई + चौड़ाई) = ${2*(l*5+w*4)} सेमी।`,`Perimeter = 2 × (length + width) = ${2*(l*5+w*4)} cm.`,k)); }
    else { const n=25+5*k,p=[10,20,25,30,40][k%5],v=n*(100-p)/100; questions.push(makeQ("ma", `₹${n} की वस्तु पर ${p}% छूट के बाद कीमत?`, `Find the price after ${p}% discount on ₹${n}.`,v,[v+5,v+10,n],`छूट के बाद कीमत = ${n} × (100−${p})/100 = ₹${v}।`,`Discounted price = ${n} × (100−${p})/100 = ₹${v}.`,k)); }
  }
  // Reasoning — series, coding, relations and classification.
  for (let i=0;i<20;i++) {
    const k=(testNo-2)*20+i,t=i%5;
    if(t===0){const a=3+k,b=2+(k%9),seq=[a,a+b,a+2*b,a+3*b],v=a+4*b;questions.push(makeQ("re",`श्रृंखला पूरी करें: ${seq.join(", ")}, ?`,`Complete the series: ${seq.join(", ")}, ?`,v,[v+b,v-b,v+2*b],`हर पद में ${b} जोड़ा गया है; अगला पद ${v} है।`,`Add ${b} each time; the next term is ${v}.`,k));}
    else if(t===1){const w=["MANGO","PLANT","RIVER","CHAIR","BRICK","CLOUD","TRAIN","LIGHT","SUGAR","STONE"][k%10],sh=1+Math.floor(k/10),v=w.split("").map(c=>String.fromCharCode((c.charCodeAt(0)-65+sh)%26+65)).join("");questions.push(makeQ("re",`यदि प्रत्येक अक्षर को ${sh} स्थान आगे बढ़ाया जाए, तो ${w} का कोड क्या होगा?`,`If each letter is shifted forward by ${sh}, what is the code for ${w}?`,v,[w,v.split("").reverse().join(""),w.slice(1)+w[0]],`प्रत्येक अक्षर ${sh} स्थान आगे बढ़ाने पर ${v} मिलता है।`,`Shifting every letter forward by ${sh} gives ${v}.`,k));}
    else if(t===2){const x=15+k,y=8+(k%11),v=x+y;questions.push(makeQ("re",`एक व्यक्ति उत्तर की ओर ${x} मीटर और फिर पूर्व की ओर ${y} मीटर चलता है। शुरुआती बिंदु से उसकी कुल चली दूरी?`,`A person walks ${x} m north and then ${y} m east. What total distance has been walked?`,v,[v+5,v-5,x*y],`कुल दूरी = ${x} + ${y} = ${v} मीटर।`,`Total distance = ${x} + ${y} = ${v} metres.`,k));}
    else if(t===3){const n=20+k,v=n*2+1;questions.push(makeQ("re",`यदि 1→3, 2→5, 3→7 के नियम से ${n} का मान क्या होगा?`,`Using the rule 1→3, 2→5, 3→7, what is the value for ${n}?`,v,[v+2,v-2,n+1],`नियम 2n+1 है; 2×${n}+1 = ${v}।`,`The rule is 2n+1; 2×${n}+1 = ${v}.`,k));}
    else {const a=4+Math.floor(k/5),v=a*a;questions.push(makeQ("re",`यदि वर्ग के एक भुजा की लंबाई ${a} इकाई है, तो उसका क्षेत्रफल?`,`A square has side length ${a} units. Find its area.`,v,[v+a,v*2,v+4],`वर्ग का क्षेत्रफल = भुजा² = ${a}² = ${v}।`,`Area of square = side² = ${a}² = ${v}.`,k));}
  }
  // General Awareness — rotate through verified fact bank with distinct question framing.
  for(let i=0;i<25;i++){
    const k=base+i, f=factBank[k%factBank.length], variant=Math.floor(k/factBank.length)%6;
    const frames=[
      [f[0],f[1]],
      [`सही तथ्य चुनें: ${f[0]}`,`Choose the correct fact: ${f[1]}`],
      [`सामान्य जागरूकता: ${f[0]}`,`General awareness: ${f[1]}`],
      [`निम्न प्रश्न का सही उत्तर क्या है? ${f[0]}`,`Select the correct answer: ${f[1]}`],
      [`परीक्षा अभ्यास प्रश्न: ${f[0]}`,`Exam practice question: ${f[1]}`],
      [`इस तथ्य पर आधारित प्रश्न हल करें: ${f[0]}`,`Answer this fact-based question: ${f[1]}`]
    ];
    const [hi,en]=frames[variant];
    const wrong: string[] = [];
    for (let offset=1; wrong.length<3 && offset<=factBank.length; offset++) {
      const candidate=factBank[(k+offset*7)%factBank.length][2];
      if(candidate!==f[2] && !wrong.includes(candidate)) wrong.push(candidate);
    }
    questions.push(makeQ("gk",hi,en,f[2],wrong,`सही उत्तर ${f[2]} है।`,`The correct answer is ${f[3]}.`,k));
  }
  // English — vocabulary, grammar and usage, with varied contexts.
  for(let i=0;i<25;i++){
    const k=base+i,t=i%5,slot=Math.floor(k/5);
    if(t===0){
      const p=wordPairs[slot%wordPairs.length],frames=["Choose the synonym of","Select the word closest in meaning to","Which option means the same as","Identify the synonym for","Choose the nearest meaning of","Find a word similar in meaning to"];
      const prompt=frames[Math.floor(slot/wordPairs.length)%6];
      questions.push(makeQ("en",`${prompt} “${p[0]}”.`,`${prompt} “${p[0]}”.`,p[1],[p[2],p[3],"ordinary"],`“${p[0]}” means “${p[1]}”.`,`“${p[0]}” means “${p[1]}”.`,k));
    }
    else if(t===1){
      const subj=nouns[slot%nouns.length],v=verbs[Math.floor(slot/nouns.length)%verbs.length];
      const correct=v.endsWith("y")?v.slice(0,-1)+"ies":/(s|x|z|ch|sh|o)$/.test(v)?v+"es":v+"s";
      questions.push(makeQ("en",`Choose the correct form of “${v}”: “${subj} ___ every morning.”`,`Choose the correct form of “${v}”: “${subj} ___ every morning.”`,correct,[v,v+"ed","is "+v],`एकवचन subject के साथ सही रूप “${correct}” है।`,`A singular subject takes the form “${correct}”.`,k));
    }
    else if(t===2){
      const items=[["honest officer","an"],["university student","a"],["hour-long meeting","an"],["European visitor","a"],["useful tool","a"],["MBA graduate","an"],["one-rupee coin","a"],["orange umbrella","an"],["historic building","a"],["FBI agent","an"],["unique idea","a"],["8-year-old child","an"],["uniformed guard","a"],["empty bottle","an"],["yellow bus","a"],["ice-cream seller","an"],["one-eyed cat","a"],["engineer","an"],["European country","a"],["interesting book","an"]];
      const [obj,art]=items[slot%items.length],frames=["Choose the correct article for","Select the correct article before","Which article completes","Fill in the blank with the correct article before","Identify the right article for","Choose the suitable article before"];
      const frame=frames[Math.floor(slot/items.length)%6];
      questions.push(makeQ("en",`${frame} “${obj}”: ___`,`${frame} “${obj}”: ___`,art,[art==="a"?"an":"a","the","no article"],`सही article “${art}” है।`,`The correct article is “${art}”.`,k));
    }
    else if(t===3){
      const pairs=[["The candidate","interested","in","science projects"],["The crop","dependent","on","rainfall"],["The student","good","at","solving puzzles"],["The child","afraid","of","darkness"],["The city","famous","for","its monuments"],["The learner","keen","on","learning languages"],["The officer","responsible","for","the report"],["The model","similar","to","the original design"],["The team","proud","of","the achievement"],["The student","capable","of","quick calculations"],["The applicant","aware","of","the rules"],["The model","different","from","the earlier version"],["The candidate","satisfied","with","the result"],["The officer","known","for","public service"],["The candidate","ready","for","the examination"],["The applicant","suitable","for","the role"],["The book","full","of","useful information"],["The region","rich","in","natural resources"],["The employee","absent","from","the meeting"],["The student","fond","of","classical music"]];
      const [subject,phrase,p,obj]=pairs[slot%pairs.length],frames=["Choose the correct preposition in","Select the suitable preposition for","Which preposition completes","Fill in the blank with the correct preposition in","Identify the right preposition in","Choose the proper preposition for"];
      const frame=frames[Math.floor(slot/pairs.length)%6],wrong=["in","on","at","of","for","with","to","from","by"].filter((x)=>x!==p).slice(0,3);
      questions.push(makeQ("en",`${frame}: “${subject} is ${phrase} ___ ${obj}.”`,`${frame}: “${subject} is ${phrase} ___ ${obj}.”`,p,wrong,`इस प्रयोग में सही preposition “${p}” है।`,`The correct preposition in this usage is “${p}”.`,k));
    }
    else {
      const who=nouns[slot%nouns.length],verb=verbs[Math.floor(slot/nouns.length)%verbs.length],past=verb.endsWith("e")?verb+"d":verb+"ed";
      questions.push(makeQ("en",`Choose the correct past-tense form of “${verb}”: “Yesterday, ${who} ___ the task.”`,`Choose the correct past-tense form of “${verb}”: “Yesterday, ${who} ___ the task.”`,past,[verb,verb+"s","will "+verb],`“Yesterday” भूतकाल दर्शाता है; सही रूप “${past}” है।`,`“Yesterday” signals the past; the correct form is “${past}”.`,k));
    }
  }
  return {
    test: testNo,
    title: { hi: `SSC MTS मॉक टेस्ट ${testNo}`, en: `SSC MTS Mock Test ${testNo}` },
    sections: [
      { key: "ma", label: { hi: "संख्यात्मक एवं गणितीय क्षमता", en: "Numerical and Mathematical Ability" } },
      { key: "re", label: { hi: "रीजनिंग एवं समस्या समाधान", en: "Reasoning Ability and Problem Solving" } },
      { key: "gk", label: { hi: "सामान्य जागरूकता", en: "General Awareness" } },
      { key: "en", label: { hi: "अंग्रेज़ी भाषा एवं बोध", en: "English Language and Comprehension" } }
    ],
    questions
  };
}

export function validateSscMtsSeries() {
  const seen = new Set<string>();
  const expected: Record<string, number> = { ma: 20, re: 20, gk: 25, en: 25 };
  for (let n = 2; n <= 25; n++) {
    const paper = makeSscMtsTest(n);
    if (paper.questions.length !== 90) return { ok: false };
    const counts: Record<string, number> = { ma: 0, re: 0, gk: 0, en: 0 };
    for (const q of paper.questions) {
      if (!(q.s in counts) || !q.q.hi || !q.q.en || !q.sol.hi || !q.sol.en || q.o.hi.length !== 4 || q.o.en.length !== 4 || q.a < 0 || q.a > 3) return { ok: false };
      counts[q.s]++;
      if (seen.has(q.q.hi)) return { ok: false };
      seen.add(q.q.hi);
    }
    for (const key of Object.keys(expected)) if (counts[key] !== expected[key]) return { ok: false };
  }
  return { ok: true };
}

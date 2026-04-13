export type Language = "en" | "sr";

const translations = {
  // ============================================================
  // Onboarding
  // ============================================================
  "onboarding.title": {
    en: "Welcome to the Study",
    sr: "Dobrodosli u istrazivanje",
  },
  "onboarding.intro": {
    en: "Thank you for participating! You will complete 3 product selection tasks on a mock shopping website. Each task involves browsing a category of products and selecting the best option for a given scenario.",
    sr: "Hvala na ucescu! Zavrsicete 3 zadatka za odabir proizvoda na probnom sajtu za kupovinu. Svaki zadatak ukljucuje pregledanje kategorije proizvoda i odabir najbolje opcije za dati scenario.",
  },
  "onboarding.instructions": {
    en: "Instructions:",
    sr: "Uputstva:",
  },
  "onboarding.inst1": {
    en: "You will complete 3 tasks (each with a different product category)",
    sr: "Zavrsicete 3 zadatka (svaki sa drugom kategorijom proizvoda)",
  },
  "onboarding.inst2": {
    en: "A chatbot assistant is available — feel free to use it",
    sr: "Chatbot asistent je dostupan — slobodno ga koristite",
  },
  "onboarding.inst3": {
    en: "Browse naturally as you would on any shopping website",
    sr: "Pregledajte prirodno kao sto biste na bilo kom sajtu za kupovinu",
  },
  "onboarding.inst4": {
    en: 'When you\'ve decided, add the product to your cart and click "Purchase"',
    sr: 'Kada se odlucite, dodajte proizvod u korpu i kliknite "Kupi"',
  },
  "onboarding.inst5": {
    en: "After each task, you'll answer a short survey",
    sr: "Nakon svakog zadatka, odgovoricete na kratku anketu",
  },
  "onboarding.inst6": {
    en: "The entire session takes approximately 25-40 minutes",
    sr: "Cela sesija traje priblizno 25-40 minuta",
  },
  "onboarding.participantId": {
    en: "Participant ID",
    sr: "ID ucesnika",
  },
  "onboarding.participantPlaceholder": {
    en: "e.g. P001",
    sr: "npr. P001",
  },
  "onboarding.ageRange": {
    en: "Age range",
    sr: "Starosna grupa",
  },
  "onboarding.shoppingFrequency": {
    en: "How often do you shop online?",
    sr: "Koliko cesto kupujete online?",
  },
  "onboarding.techComfort": {
    en: "How comfortable are you with technology?",
    sr: "Koliko ste udobni sa tehnologijom?",
  },
  "onboarding.fillAll": {
    en: "Please fill in all fields",
    sr: "Molimo popunite sva polja",
  },
  "onboarding.sessionError": {
    en: "Failed to create session. Please try again.",
    sr: "Kreiranje sesije nije uspelo. Pokusajte ponovo.",
  },
  "onboarding.settingUp": {
    en: "Setting up...",
    sr: "Podesavanje...",
  },
  "onboarding.begin": {
    en: "Begin Study",
    sr: "Zapocni istrazivanje",
  },
  "onboarding.shopRarely": {
    en: "Rarely (a few times a year)",
    sr: "Retko (nekoliko puta godisnje)",
  },
  "onboarding.shopSometimes": {
    en: "Sometimes (monthly)",
    sr: "Ponekad (mesecno)",
  },
  "onboarding.shopOften": {
    en: "Often (weekly or more)",
    sr: "Cesto (nedeljno ili cesce)",
  },
  "onboarding.techLow": {
    en: "Low — I find technology confusing",
    sr: "Nisko — Tehnologija mi je zbunjujuca",
  },
  "onboarding.techMedium": {
    en: "Medium — I can use most apps and websites",
    sr: "Srednje — Mogu da koristim vecinu aplikacija i sajtova",
  },
  "onboarding.techHigh": {
    en: "High — I'm very comfortable with technology",
    sr: "Visoko — Veoma sam upucen/a u tehnologiju",
  },

  // ============================================================
  // Task Scenario
  // ============================================================
  "task.taskOf3": {
    en: "Task {n} of 3",
    sr: "Zadatak {n} od 3",
  },
  "task.laptops.title": {
    en: "Find a Laptop for Remote Work",
    sr: "Pronadjite laptop za rad od kuce",
  },
  "task.laptops.scenario": {
    en: "You need a laptop for remote work: video calls, documents, and occasional photo editing.",
    sr: "Potreban vam je laptop za rad od kuce: video pozivi, dokumenti i povremena obrada fotografija.",
  },
  "task.smartphones.title": {
    en: "Find a Smartphone with Great Camera",
    sr: "Pronadjite telefon sa odlicnom kamerom",
  },
  "task.smartphones.scenario": {
    en: "You want a smartphone with an excellent camera for travel photography.",
    sr: "Zelite telefon sa odlicnom kamerom za fotografisanje na putovanjima.",
  },
  "task.headphones.title": {
    en: "Find Headphones for Commuting",
    sr: "Pronadjite slusalice za putovanje",
  },
  "task.headphones.scenario": {
    en: "You need headphones for a daily train commute: noise cancellation, comfort, and good battery life matter most.",
    sr: "Potrebne su vam slusalice za svakodnevno putovanje vozom: eliminacija buke, udobnost i dobar vek baterije su najvazniji.",
  },
  "task.browseInstructions": {
    en: "Browse the available products, compare options, and find the one that best fits the scenario. You can use the chatbot assistant if you need help.",
    sr: "Pregledajte dostupne proizvode, uporedite opcije i pronadjite onaj koji najbolje odgovara scenariju. Mozete koristiti chatbot asistenta ako vam je potrebna pomoc.",
  },
  "task.purchaseInstructions": {
    en: 'When you\'ve decided, add the product to your cart and click "Purchase" on the cart page to confirm your choice.',
    sr: 'Kada se odlucite, dodajte proizvod u korpu i kliknite "Kupi" na stranici korpe da potvrdite izbor.',
  },
  "task.startTask": {
    en: "Start Task",
    sr: "Zapocni zadatak",
  },

  // ============================================================
  // Post-Task Survey
  // ============================================================
  "survey.taskSurvey": {
    en: "Task {n} Survey",
    sr: "Anketa za zadatak {n}",
  },
  "survey.howWas": {
    en: "How was your experience?",
    sr: "Kakvo je bilo vase iskustvo?",
  },
  "survey.rateAgreement": {
    en: "Rate your agreement with each statement (1 = Strongly Disagree, 7 = Strongly Agree).",
    sr: "Ocenite koliko se slazete sa svakom tvrdnjom (1 = Uopste se ne slazem, 7 = U potpunosti se slazem).",
  },
  "survey.helpfulness": {
    en: "The chatbot was helpful.",
    sr: "Chatbot je bio koristan.",
  },
  "survey.understanding": {
    en: "The chatbot understood my needs.",
    sr: "Chatbot je razumeo moje potrebe.",
  },
  "survey.easeOfUse": {
    en: "The chatbot was easy to interact with.",
    sr: "Sa chatbotom je bilo lako komunicirati.",
  },
  "survey.decisionConfidence": {
    en: "I feel confident in my final choice.",
    sr: "Siguran/na sam u svoj konacni izbor.",
  },
  "survey.taskEasier": {
    en: "The chatbot made the task easier.",
    sr: "Chatbot je olaksao zadatak.",
  },
  "survey.intrusiveness": {
    en: "The chatbot was intrusive.",
    sr: "Chatbot je bio nametljiv.",
  },
  "survey.trust": {
    en: "I felt comfortable with how the chatbot interacted with me.",
    sr: "Osecao/la sam se prijatno u nacinu na koji je chatbot komunicirao sa mnom.",
  },
  "survey.attentionCheck": {
    en: "Please select 'Somewhat Disagree' for this question.",
    sr: "Molimo izaberite 'Donekle se ne slazem' za ovo pitanje.",
  },
  "survey.timing": {
    en: "The chatbot intervened at the right time.",
    sr: "Chatbot je intervenisao u pravo vreme.",
  },
  "survey.stronglyDisagree": {
    en: "Strongly Disagree",
    sr: "Uopste se ne slazem",
  },
  "survey.disagree": {
    en: "Disagree",
    sr: "Ne slazem se",
  },
  "survey.somewhatDisagree": {
    en: "Somewhat Disagree",
    sr: "Donekle se ne slazem",
  },
  "survey.neutral": {
    en: "Neutral",
    sr: "Neutralno",
  },
  "survey.somewhatAgree": {
    en: "Somewhat Agree",
    sr: "Donekle se slazem",
  },
  "survey.agree": {
    en: "Agree",
    sr: "Slazem se",
  },
  "survey.stronglyAgree": {
    en: "Strongly Agree",
    sr: "U potpunosti se slazem",
  },
  "survey.manipCheck": {
    en: "Did the chatbot reference specific products you were browsing?",
    sr: "Da li je chatbot pominjao konkretne proizvode koje ste pregledali?",
  },
  "survey.yes": {
    en: "Yes",
    sr: "Da",
  },
  "survey.no": {
    en: "No",
    sr: "Ne",
  },
  "survey.didntUse": {
    en: "I didn't use the chatbot",
    sr: "Nisam koristio/la chatbot",
  },
  "survey.additionalComments": {
    en: "Any additional comments? (optional)",
    sr: "Dodatni komentari? (opciono)",
  },
  "survey.commentPlaceholder": {
    en: "What did you find helpful or frustrating?",
    sr: "Sta vam je bilo korisno ili frustrirajuce?",
  },
  "survey.submitContinue": {
    en: "Submit & Continue",
    sr: "Posalji i nastavi",
  },
  "survey.answerAll": {
    en: "Please answer all questions",
    sr: "Molimo odgovorite na sva pitanja",
  },

  // ============================================================
  // Final Survey
  // ============================================================
  "final.title": {
    en: "Final Survey",
    sr: "Zavrsna anketa",
  },
  "final.intro": {
    en: "You've completed all 3 tasks. Please answer a few final questions about your overall experience.",
    sr: "Zavrsili ste sva 3 zadatka. Molimo odgovorite na nekoliko zavrsnih pitanja o vasem ukupnom iskustvu.",
  },
  "final.bestExperience": {
    en: "Which task had the best chatbot experience?",
    sr: "Koji zadatak je imao najbolje iskustvo sa chatbotom?",
  },
  "final.firstTask": {
    en: "First task",
    sr: "Prvi zadatak",
  },
  "final.secondTask": {
    en: "Second task",
    sr: "Drugi zadatak",
  },
  "final.thirdTask": {
    en: "Third task",
    sr: "Treci zadatak",
  },
  "final.rankTasks": {
    en: "Rank the 3 tasks from best to worst chatbot experience (click in order):",
    sr: "Rangirajte 3 zadatka od najboljeg do najgoreg iskustva sa chatbotom (kliknite redom):",
  },
  "final.noticeDifferences": {
    en: "Did you notice any differences between the chatbot across the 3 tasks? If so, what?",
    sr: "Da li ste primetili razlike izmedju chatbota tokom 3 zadatka? Ako jeste, koje?",
  },
  "final.otherFeedback": {
    en: "Any other feedback about the experience? (optional)",
    sr: "Imate li jos komentara o iskustvu? (opciono)",
  },
  "final.submit": {
    en: "Submit",
    sr: "Posalji",
  },
  "final.completeAll": {
    en: "Please complete all required fields",
    sr: "Molimo popunite sva obavezna polja",
  },

  // ============================================================
  // Thank You
  // ============================================================
  "thanks.title": {
    en: "Thank You!",
    sr: "Hvala vam!",
  },
  "thanks.completed": {
    en: "You have completed the study. Your responses have been recorded.",
    sr: "Zavrsili ste istrazivanje. Vasi odgovori su zabelezeni.",
  },
  "thanks.close": {
    en: "You may now close this window.",
    sr: "Sada mozete zatvoriti ovaj prozor.",
  },

  // ============================================================
  // Experiment Flow
  // ============================================================
  "flow.loading": {
    en: "Loading...",
    sr: "Ucitavanje...",
  },
  "flow.taskBanner": {
    en: "Task {n} of 3 — {category}",
    sr: "Zadatak {n} od 3 — {category}",
  },
  "flow.browseAndPurchase": {
    en: "Browse products, add one to your cart, and purchase when ready",
    sr: "Pregledajte proizvode, dodajte jedan u korpu i kupite kada budete spremni",
  },

  // ============================================================
  // Header / Navigation
  // ============================================================
  "nav.laptops": {
    en: "Laptops",
    sr: "Laptopovi",
  },
  "nav.smartphones": {
    en: "Smartphones",
    sr: "Telefoni",
  },
  "nav.headphones": {
    en: "Headphones",
    sr: "Slusalice",
  },
  "nav.compare": {
    en: "Compare",
    sr: "Uporedi",
  },
  "nav.cart": {
    en: "Cart",
    sr: "Korpa",
  },
  "nav.help": {
    en: "Help",
    sr: "Pomoc",
  },

  // ============================================================
  // Products
  // ============================================================
  "product.addToCart": {
    en: "Add to Cart",
    sr: "Dodaj u korpu",
  },
  "product.inCart": {
    en: "In Cart",
    sr: "U korpi",
  },
  "product.compare": {
    en: "Compare",
    sr: "Uporedi",
  },
  "product.comparing": {
    en: "Comparing",
    sr: "Uporedjuje se",
  },
  "product.addToCompare": {
    en: "Add to Compare",
    sr: "Dodaj za poredjenje",
  },
  "product.backTo": {
    en: "Back to {category}",
    sr: "Nazad na {category}",
  },
  "product.pros": {
    en: "Pros",
    sr: "Prednosti",
  },
  "product.cons": {
    en: "Cons",
    sr: "Mane",
  },
  "product.specifications": {
    en: "Specifications",
    sr: "Specifikacije",
  },
  "product.searchPlaceholder": {
    en: "Search products...",
    sr: "Pretrazite proizvode...",
  },
  "product.sortBy": {
    en: "Sort by",
    sr: "Sortiraj po",
  },
  "product.priceLowHigh": {
    en: "Price: Low to High",
    sr: "Cena: od najnize",
  },
  "product.priceHighLow": {
    en: "Price: High to Low",
    sr: "Cena: od najvise",
  },
  "product.rating": {
    en: "Rating",
    sr: "Ocena",
  },
  "product.allPrices": {
    en: "All Prices",
    sr: "Sve cene",
  },
  "product.under500": {
    en: "Under $500",
    sr: "Ispod $500",
  },
  "product.500to1000": {
    en: "$500 - $1000",
    sr: "$500 - $1000",
  },
  "product.over1000": {
    en: "$1000+",
    sr: "$1000+",
  },
  "product.products": {
    en: "products",
    sr: "proizvoda",
  },
  "product.product": {
    en: "product",
    sr: "proizvod",
  },
  "product.noMatch": {
    en: "No products match your filters. Try adjusting your search.",
    sr: "Nijedan proizvod ne odgovara vasim filterima. Pokusajte da prilagodite pretragu.",
  },

  // ============================================================
  // Cart
  // ============================================================
  "cart.title": {
    en: "Your Cart",
    sr: "Vasa korpa",
  },
  "cart.empty": {
    en: "Your cart is empty.",
    sr: "Vasa korpa je prazna.",
  },
  "cart.continueShopping": {
    en: "Continue Shopping",
    sr: "Nastavite kupovinu",
  },
  "cart.remove": {
    en: "Remove",
    sr: "Ukloni",
  },
  "cart.total": {
    en: "Total",
    sr: "Ukupno",
  },
  "cart.purchase": {
    en: "Purchase",
    sr: "Kupi",
  },

  // ============================================================
  // Compare
  // ============================================================
  "compare.title": {
    en: "Compare Products",
    sr: "Uporedi proizvode",
  },
  "compare.empty": {
    en: 'No products selected for comparison. Browse categories and click "Compare" on products you want to compare.',
    sr: 'Nema izabranih proizvoda za poredjenje. Pregledajte kategorije i kliknite "Uporedi" na proizvodima koje zelite da uporedite.',
  },
  "compare.browseProducts": {
    en: "Browse Products",
    sr: "Pregledaj proizvode",
  },
  "compare.feature": {
    en: "Feature",
    sr: "Karakteristika",
  },

  // ============================================================
  // Chat
  // ============================================================
  "chat.title": {
    en: "TechMart Assistant",
    sr: "TechMart asistent",
  },
  "chat.subtitle": {
    en: "Ask me anything about our products",
    sr: "Pitajte me bilo sta o nasim proizvodima",
  },
  "chat.greeting": {
    en: "Hi! How can I help you today?",
    sr: "Zdravo! Kako vam mogu pomoci danas?",
  },
  "chat.greetingSub": {
    en: "Ask about products, comparisons, or recommendations.",
    sr: "Pitajte o proizvodima, poredjenjima ili preporukama.",
  },
  "chat.suggestion": {
    en: "Suggestion",
    sr: "Predlog",
  },
  "chat.typing": {
    en: "Typing...",
    sr: "Kuca...",
  },
  "chat.placeholder": {
    en: "Type a message...",
    sr: "Unesite poruku...",
  },
  "chat.send": {
    en: "Send",
    sr: "Posalji",
  },

  // ============================================================
  // Product Selection
  // ============================================================
  "selection.title": {
    en: "Select Your Choice",
    sr: "Izaberite svoj izbor",
  },
  "selection.instruction": {
    en: "Which product did you choose? Select one below.",
    sr: "Koji proizvod ste izabrali? Izaberite ispod.",
  },
  "selection.goBack": {
    en: "Go Back",
    sr: "Nazad",
  },
  "selection.confirm": {
    en: "Confirm Choice",
    sr: "Potvrdi izbor",
  },
} as const;

type TranslationKey = keyof typeof translations;

export function t(key: TranslationKey, lang: Language, vars?: Record<string, string>): string {
  const entry = translations[key];
  let text: string = entry[lang] || entry.en;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(`{${k}}`, v);
    }
  }
  return text;
}

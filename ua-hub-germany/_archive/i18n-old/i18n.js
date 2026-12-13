/* ==========================================================
   UA Hub Germany — i18n.js
   Translations for the static page text (headings, paragraphs,
   breadcrumbs, <title>, meta tags) and for the resource cards.
   Source language is Ukrainian (as written in the HTML);
   the key is the exact Ukrainian text, whitespace collapsed.
   translatePage(lang) swaps text in place and restores it
   when switching back to Ukrainian.
   ========================================================== */
const PAGE_TEXT = {
  // ----- shared
  "Перейти до основного контенту": { de: "Zum Hauptinhalt springen", en: "Skip to main content" },
  "Головна": { de: "Startseite", en: "Home" },
  "Німецька мова": { de: "Deutsch lernen", en: "German language" },
  "Робота": { de: "Arbeit", en: "Jobs" },
  "Волонтерство": { de: "Ehrenamt", en: "Volunteering" },
  "Спільноти": { de: "Gemeinschaften", en: "Communities" },
  "Курси та можливості": { de: "Kurse & Chancen", en: "Courses & opportunities" },
  "/ Німецька мова": { de: "/ Deutsch lernen", en: "/ German language" },
  "/ Робота": { de: "/ Arbeit", en: "/ Jobs" },
  "/ Волонтерство": { de: "/ Ehrenamt", en: "/ Volunteering" },
  "/ Спільноти": { de: "/ Gemeinschaften", en: "/ Communities" },
  "/ Курси та можливості": { de: "/ Kurse & Chancen", en: "/ Courses & opportunities" },
  "/ Про проєкт": { de: "/ Über uns", en: "/ About" },
  "Про проєкт": { de: "Über uns", en: "About" },

  // ----- home
  "UA Hub Germany — ресурси для українців у Німеччині": { de: "UA Hub Germany — Ressourcen für Ukrainer in Deutschland", en: "UA Hub Germany — resources for Ukrainians in Germany" },
  "Німецька мова, робота, волонтерство, спільноти та курси для українців у Німеччині.": { de: "Deutsch lernen, Arbeit, Ehrenamt, Gemeinschaften und Kurse für Ukrainer in Deutschland.", en: "German language, jobs, volunteering, communities and courses for Ukrainians in Germany." },
  "Ресурси для українців у Німеччині": { de: "Ressourcen für Ukrainer in Deutschland", en: "Resources for Ukrainians in Germany" },
  "Знайдіть курси німецької, роботу, волонтерські можливості та українські спільноти в Німеччині.": { de: "Finden Sie Deutschkurse, Arbeit, Möglichkeiten zum Ehrenamt und ukrainische Gemeinschaften in Deutschland.", en: "Find German courses, jobs, volunteering opportunities and Ukrainian communities in Germany." },
  "Що ви шукаєте?": { de: "Was suchen Sie?", en: "What are you looking for?" },
  "Знайти": { de: "Suchen", en: "Search" },
  "Знайти ресурс": { de: "Ressource finden", en: "Find a resource" },
  "Що вам потрібно?": { de: "Was brauchen Sie?", en: "What do you need?" },
  "Мовні курси, безкоштовні заняття та ресурси для самостійного навчання.": { de: "Sprachkurse, kostenlose Angebote und Ressourcen zum Selbstlernen.", en: "Language courses, free classes and self-study resources." },
  "Вакансії, професійна орієнтація, визнання кваліфікацій та допомога з пошуком роботи.": { de: "Stellenangebote, Berufsorientierung, Anerkennung von Qualifikationen und Hilfe bei der Jobsuche.", en: "Job listings, career guidance, recognition of qualifications and help with job searching." },
  "Організації та можливості долучитися до волонтерської діяльності.": { de: "Organisationen und Möglichkeiten, sich ehrenamtlich zu engagieren.", en: "Organizations and ways to get involved in volunteering." },
  "Українські спільноти, зустрічі та можливості познайомитися з людьми.": { de: "Ukrainische Gemeinschaften, Treffen und Möglichkeiten, Menschen kennenzulernen.", en: "Ukrainian communities, meetups and ways to meet people." },
  "Навчальні програми, онлайн-курси та можливості для розвитку навичок.": { de: "Bildungsprogramme, Online-Kurse und Möglichkeiten zur Weiterentwicklung.", en: "Education programs, online courses and ways to build skills." },
  "Перейти": { de: "Öffnen", en: "Open" },
  "Корисно знати": { de: "Gut zu wissen", en: "Good to know" },
  "Державний курс потребує направлення": { de: "Der staatliche Kurs setzt eine Berechtigung voraus", en: "The state course requires a referral" },
  "Безкоштовний Integrationskurs зазвичай доступний лише за направленням BAMF або Jobcenter — перевірте право на участь, перш ніж шукати платні альтернативи.": { de: "Der kostenlose Integrationskurs ist in der Regel nur mit einer Berechtigung des BAMF oder des Jobcenters zugänglich – prüfen Sie Ihren Anspruch, bevor Sie nach kostenpflichtigen Alternativen suchen.", en: "The free Integrationskurs is usually available only with a referral from BAMF or the Jobcenter — check your eligibility before looking at paid alternatives." },
  "Для роботи — спершу Agentur für Arbeit": { de: "Für die Arbeitssuche zuerst zur Agentur für Arbeit", en: "For work, start with the Agentur für Arbeit" },
  "Реєстрація в Agentur für Arbeit або Jobcenter відкриває доступ до консультацій, курсів перекваліфікації та офіційної бази вакансій.": { de: "Die Anmeldung bei der Agentur für Arbeit oder dem Jobcenter eröffnet den Zugang zu Beratung, Umschulungskursen und der offiziellen Stellenbörse.", en: "Registering with the Agentur für Arbeit or Jobcenter gives access to counselling, retraining courses and the official job database." },
  "Визнання диплома займає час": { de: "Die Anerkennung eines Abschlusses braucht Zeit", en: "Diploma recognition takes time" },
  "Розгляд документів про освіту чи кваліфікацію може тривати кілька місяців — подавайте їх на перевірку якомога раніше.": { de: "Die Prüfung von Bildungs- und Qualifikationsnachweisen kann mehrere Monate dauern – reichen Sie die Unterlagen so früh wie möglich ein.", en: "Reviewing education or qualification documents can take several months — submit them as early as possible." },

  // ----- 404
  "Сторінку не знайдено | UA Hub Germany": { de: "Seite nicht gefunden | UA Hub Germany", en: "Page not found | UA Hub Germany" },
  "Сторінку не знайдено. Поверніться на головну сторінку UA Hub Germany.": { de: "Seite nicht gefunden. Kehren Sie zur Startseite von UA Hub Germany zurück.", en: "Page not found. Return to the UA Hub Germany home page." },
  "Сторінку не знайдено": { de: "Seite nicht gefunden", en: "Page not found" },
  "Схоже, такої сторінки не існує або її було переміщено. Скористайтеся пошуком на головній сторінці або перейдіть одразу до потрібної категорії.": { de: "Diese Seite existiert nicht oder wurde verschoben. Nutzen Sie die Suche auf der Startseite oder wechseln Sie direkt zur passenden Kategorie.", en: "This page doesn't exist or has been moved. Use the search on the home page or go straight to the category you need." },
  "На головну": { de: "Zur Startseite", en: "Home" },
  "До пошуку ресурсів": { de: "Zur Ressourcensuche", en: "To resource search" },
  "🇩🇪 Німецька мова": { de: "🇩🇪 Deutsch lernen", en: "🇩🇪 German language" },
  "💼 Робота": { de: "💼 Arbeit", en: "💼 Jobs" },
  "🤝 Волонтерство": { de: "🤝 Ehrenamt", en: "🤝 Volunteering" },
  "👥 Спільноти": { de: "👥 Gemeinschaften", en: "👥 Communities" },
  "📚 Курси та можливості": { de: "📚 Kurse & Chancen", en: "📚 Courses & opportunities" },

  // ----- about
  "Про проєкт | UA Hub Germany": { de: "Über uns | UA Hub Germany", en: "About | UA Hub Germany" },
  "Про UA Hub Germany": { de: "Über UA Hub Germany", en: "About UA Hub Germany" },
  "Про UA Hub Germany: як обираються джерела, що означає позначка «Офіційне джерело».": { de: "Über UA Hub Germany: wie Quellen ausgewählt werden und was das Kennzeichen „Offizielle Quelle“ bedeutet.", en: "About UA Hub Germany: how sources are selected and what the “Official source” label means." },
  "Довідник ресурсів для українців у Німеччині. Не є державною установою.": { de: "Verzeichnis von Ressourcen für Ukrainer in Deutschland. Keine staatliche Einrichtung.", en: "A directory of resources for Ukrainians in Germany. Not a government agency." },
  "Як обираються джерела": { de: "Wie Quellen ausgewählt werden", en: "How sources are selected" },
  "У пріоритеті — державні установи (BAMF, Bundesagentur für Arbeit, DAAD) та визнані організації. Кожне джерело перевіряється перед додаванням; позначку «Офіційне джерело» отримують лише державні та офіційно визнані установи. Ресурси, які неможливо підтвердити, не додаються.": { de: "Vorrang haben staatliche Stellen (BAMF, Bundesagentur für Arbeit, DAAD) und anerkannte Organisationen. Jede Quelle wird vor der Aufnahme geprüft; das Kennzeichen „Offizielle Quelle“ erhalten nur staatliche und offiziell anerkannte Einrichtungen. Ressourcen, die sich nicht bestätigen lassen, werden nicht aufgenommen.", en: "Priority goes to government bodies (BAMF, Bundesagentur für Arbeit, DAAD) and recognized organizations. Each source is checked before it is added; the “Official source” label is given only to government and officially recognized institutions. Resources that cannot be verified are not added." },
  "Охоплення": { de: "Abdeckung", en: "Coverage" },
  "Основний регіон — Дюссельдорф / NRW. Ресурси, позначені як загальнонімецькі або онлайн, доступні в усіх федеральних землях.": { de: "Hauptregion ist Düsseldorf / NRW. Ressourcen, die als bundesweit oder online gekennzeichnet sind, stehen in allen Bundesländern zur Verfügung.", en: "The main region is Düsseldorf / NRW. Resources marked as nationwide or online are available in all federal states." },
  "Незалежність": { de: "Unabhängigkeit", en: "Independence" },
  "UA Hub Germany не пов'язаний з державними установами і не замінює офіційні джерела.": { de: "UA Hub Germany ist nicht mit staatlichen Stellen verbunden und ersetzt keine offiziellen Quellen.", en: "UA Hub Germany is not affiliated with government bodies and does not replace official sources." },

  // ----- arbeit
  "Робота в Німеччині для українців | UA Hub Germany": { de: "Arbeit in Deutschland für Ukrainer | UA Hub Germany", en: "Jobs in Germany for Ukrainians | UA Hub Germany" },
  "Робота в Німеччині для українців": { de: "Arbeit in Deutschland für Ukrainer", en: "Jobs in Germany for Ukrainians" },
  "Ресурси для пошуку роботи в Німеччині: Bundesagentur für Arbeit, Germany4Ukraine, визнання дипломів IHK FOSA.": { de: "Ressourcen für die Jobsuche in Deutschland: Bundesagentur für Arbeit, Germany4Ukraine, Anerkennung von Abschlüssen IHK FOSA.", en: "Resources for finding a job in Germany: Bundesagentur für Arbeit, Germany4Ukraine, diploma recognition IHK FOSA." },
  "Ресурси для пошуку роботи та визнання кваліфікацій в Німеччині.": { de: "Ressourcen für die Jobsuche und die Anerkennung von Qualifikationen in Deutschland.", en: "Resources for job search and recognition of qualifications in Germany." },
  "Біржа праці Bundesagentur für Arbeit, портал Germany4Ukraine та служба визнання іноземних дипломів IHK FOSA.": { de: "Die Jobbörse der Bundesagentur für Arbeit, das Portal Germany4Ukraine und die Anerkennungsstelle für ausländische Abschlüsse IHK FOSA.", en: "The Bundesagentur für Arbeit job board, the Germany4Ukraine portal and the IHK FOSA foreign qualification recognition service." },
  "Де шукати і куди звернутись": { de: "Wo suchen und an wen wenden", en: "Where to look and who to contact" },
  "Вакансії шукають через Jobbörse Bundesagentur für Arbeit або напряму на сайтах роботодавців. З питаннями про дозвіл на роботу чи визнання кваліфікації можна звернутись до Agentur für Arbeit або Jobcenter за місцем проживання — консультація безкоштовна.": { de: "Stellenangebote findet man über die Jobbörse der Bundesagentur für Arbeit oder direkt auf den Websites der Arbeitgeber. Bei Fragen zur Arbeitserlaubnis oder zur Anerkennung von Qualifikationen können Sie sich an die Agentur für Arbeit oder das Jobcenter an Ihrem Wohnort wenden – die Beratung ist kostenlos.", en: "Jobs are listed on the Jobbörse of the Bundesagentur für Arbeit or directly on employers' websites. For questions about work permits or recognition of qualifications, contact the Agentur für Arbeit or Jobcenter where you live — the consultation is free." },
  "🇩🇪 Підтягнути німецьку →": { de: "🇩🇪 Deutsch auffrischen →", en: "🇩🇪 Improve your German →" },
  "📚 Курси та можливості →": { de: "📚 Kurse & Chancen →", en: "📚 Courses & opportunities →" },

  // ----- communities
  "Українські спільноти в Німеччині | UA Hub Germany": { de: "Ukrainische Gemeinschaften in Deutschland | UA Hub Germany", en: "Ukrainian communities in Germany | UA Hub Germany" },
  "Спільноти та соціальні контакти": { de: "Gemeinschaften und soziale Kontakte", en: "Communities and social contacts" },
  "Українські об'єднання в Німеччині: культурні події, підтримка новоприбулих, знайомства.": { de: "Ukrainische Vereine in Deutschland: Kulturveranstaltungen, Unterstützung für Neuankömmlinge, neue Kontakte.", en: "Ukrainian associations in Germany: cultural events, support for newcomers, meeting people." },
  "Українські спільноти та об'єднання в Німеччині: соціальні контакти, культурні події, підтримка новоприбулих.": { de: "Ukrainische Gemeinschaften und Vereine in Deutschland: soziale Kontakte, Kulturveranstaltungen, Unterstützung für Neuankömmlinge.", en: "Ukrainian communities and associations in Germany: social contacts, cultural events, support for newcomers." },
  "Українські спільноти та об'єднання в Німеччині.": { de: "Ukrainische Gemeinschaften und Vereine in Deutschland.", en: "Ukrainian communities and associations in Germany." },

  // ----- deutsch
  "Німецька мова для українців у Німеччині | UA Hub Germany": { de: "Deutsch lernen für Ukrainer in Deutschland | UA Hub Germany", en: "German language for Ukrainians in Germany | UA Hub Germany" },
  "Німецька мова для українців у Німеччині": { de: "Deutsch lernen für Ukrainer in Deutschland", en: "German language for Ukrainians in Germany" },
  "Курси німецької мови в Німеччині: BAMF, VHS, Goethe-Institut.": { de: "Deutschkurse in Deutschland: BAMF, VHS, Goethe-Institut.", en: "German courses in Germany: BAMF, VHS, Goethe-Institut." },
  "Курси та ресурси для вивчення німецької мови в Німеччині.": { de: "Kurse und Ressourcen zum Deutschlernen in Deutschland.", en: "Courses and resources for learning German in Germany." },
  "Курси та офіційні джерела для вивчення німецької — від інтеграційних курсів BAMF до мовних шкіл Goethe-Institut.": { de: "Kurse und offizielle Quellen zum Deutschlernen – von den Integrationskursen des BAMF bis zu den Sprachkursen des Goethe-Instituts.", en: "Courses and official sources for learning German — from BAMF integration courses to Goethe-Institut language courses." },
  "Який курс обрати": { de: "Welchen Kurs wählen", en: "Which course to choose" },
  "— базовий державний курс (A1–B1) за направленням BAMF або Jobcenter, зазвичай безкоштовний.": { de: "– staatlicher Grundkurs (A1–B1) mit Berechtigung des BAMF oder Jobcenters, in der Regel kostenlos.", en: "— the basic state course (A1–B1), by referral from BAMF or the Jobcenter, usually free." },
  "— курс професійної німецької (B2–C1) для тих, хто вже працює або шукає роботу за фахом. Якщо права на державний курс немає, можна навчатися самостійно або записатись на платні курси нижче.": { de: "– Kurs für Berufsdeutsch (B2–C1) für alle, die bereits arbeiten oder eine Stelle in ihrem Fach suchen. Wenn kein Anspruch auf den staatlichen Kurs besteht, können Sie selbstständig lernen oder sich für die kostenpflichtigen Kurse unten anmelden.", en: "— a professional German course (B2–C1) for those who already work or are looking for a job in their field. If you aren't eligible for the state course, you can study on your own or sign up for the paid courses below." },
  "💼 Далі шукати роботу →": { de: "💼 Weiter zur Jobsuche →", en: "💼 Continue to jobs →" },
  "📚 Інші навчальні можливості →": { de: "📚 Weitere Bildungsangebote →", en: "📚 More learning opportunities →" },

  // ----- free courses
  "Безкоштовні курси та можливості для українців у Німеччині | UA Hub Germany": { de: "Kostenlose Kurse und Chancen für Ukrainer in Deutschland | UA Hub Germany", en: "Free courses and opportunities for Ukrainians in Germany | UA Hub Germany" },
  "Безкоштовні курси та можливості для українців | UA Hub Germany": { de: "Kostenlose Kurse und Chancen für Ukrainer | UA Hub Germany", en: "Free courses and opportunities for Ukrainians | UA Hub Germany" },
  "Безкоштовні курси та можливості розвитку": { de: "Kostenlose Kurse und Entwicklungsmöglichkeiten", en: "Free courses and development opportunities" },
  "Стипендії, вступ до університетів та державні бази курсів підвищення кваліфікації.": { de: "Stipendien, Hochschulzulassung und staatliche Kursdatenbanken für die Weiterbildung.", en: "Scholarships, university admission and government course databases for professional development." },
  "Курси, стипендії та освітні можливості в Німеччині: DAAD, KURSNET, Heinrich-Heine-Universität Düsseldorf.": { de: "Kurse, Stipendien und Bildungsmöglichkeiten in Deutschland: DAAD, KURSNET, Heinrich-Heine-Universität Düsseldorf.", en: "Courses, scholarships and education opportunities in Germany: DAAD, KURSNET, Heinrich-Heine-Universität Düsseldorf." },
  "Освітні можливості та стипендії в Німеччині.": { de: "Bildungsmöglichkeiten und Stipendien in Deutschland.", en: "Education opportunities and scholarships in Germany." },

  // ----- volunteering
  "Волонтерство в Німеччині для українців | UA Hub Germany": { de: "Ehrenamt in Deutschland für Ukrainer | UA Hub Germany", en: "Volunteering in Germany for Ukrainians | UA Hub Germany" },
  "Волонтерство в Німеччині": { de: "Ehrenamt in Deutschland", en: "Volunteering in Germany" },
  "Організації, через які можна знайти волонтерську діяльність — від соціальної підтримки до допомоги новоприбулим.": { de: "Organisationen, über die sich ehrenamtliche Tätigkeiten finden lassen – von sozialer Unterstützung bis zur Hilfe für Neuankömmlinge.", en: "Organizations through which you can find volunteering — from social support to helping newcomers." },
  "Як почати": { de: "So fangen Sie an", en: "How to get started" },
  "Достатньо звернутись до однієї з організацій нижче — вони допоможуть підібрати діяльність за інтересами та вільним часом, навіть без досвіду чи вільної німецької. Агентства волонтерства охоплюють як разові акції, так і постійне залучення.": { de: "Es genügt, sich an eine der unten aufgeführten Organisationen zu wenden – sie helfen, eine Tätigkeit nach Interessen und verfügbarer Zeit zu finden, auch ohne Erfahrung oder fließendes Deutsch. Die Freiwilligenagenturen vermitteln sowohl einmalige Aktionen als auch dauerhaftes Engagement.", en: "Just contact one of the organizations below — they will help you find an activity that fits your interests and free time, even without experience or fluent German. Volunteer agencies cover both one-off events and ongoing involvement." },
  "👥 Знайти спільноту →": { de: "👥 Gemeinschaft finden →", en: "👥 Find a community →" },
  "Організації для волонтерства в Німеччині: MachMit Düsseldorf, DRK, AWO Initiative Ehrenamt.": { de: "Organisationen für Ehrenamt in Deutschland: MachMit Düsseldorf, DRK, AWO Initiative Ehrenamt.", en: "Volunteering organizations in Germany: MachMit Düsseldorf, DRK, AWO Initiative Ehrenamt." },
  "Організації для волонтерства в Дюссельдорфі та NRW.": { de: "Organisationen für Ehrenamt in Düsseldorf und NRW.", en: "Volunteering organizations in Düsseldorf and NRW." }
};

/** Resource card texts in German and English (name only where it contains Ukrainian). */
const RESOURCE_I18N = {
  "bamf": {
    de: { description: "Teilnahmebedingungen für Integrationskurse, Deutschniveaus (A1–B1) und das Antragsverfahren über das BAMF oder das Jobcenter." },
    en: { description: "Eligibility for integration courses, German language levels (A1–B1) and how to apply through BAMF or the Jobcenter." } },
  "bamf-navi": {
    de: { description: "Suche nach Integrationskursen nach Stadt, Unterrichtssprache und Kurstyp." },
    en: { description: "Search for integration courses by city, language of instruction and course type." } },
  "vhs-duesseldorf": {
    de: { description: "Präsenzkurse für Deutsch von A1 bis C1 in Düsseldorf, einschließlich Integrationskursen und Prüfungsvorbereitung." },
    en: { description: "In-person German courses from A1 to C1 in Düsseldorf, including integration courses and exam preparation." } },
  "goethe-duesseldorf": {
    de: { description: "Kostenpflichtige Deutschkurse und die Prüfungen TestDaF, DSH und Goethe-Zertifikat – für alle, die ein offizielles Zertifikat benötigen." },
    en: { description: "Paid German courses and the TestDaF, DSH and Goethe-Zertifikat exams — for those who need an official certificate." } },
  "arbeitsagentur": {
    de: { description: "Offizielle Plattform der Bundesagentur für Arbeit für die Jobsuche und Berufsorientierung, einschließlich des Programms Job-Turbo." },
    en: { description: "Official platform of the Federal Employment Agency for job search and career guidance, including the Job-Turbo programme." } },
  "germany4ukraine": {
    de: { description: "Staatliches Portal mit praktischen Informationen zu Beschäftigung, Aufenthaltsstatus und sozialer Unterstützung." },
    en: { description: "Government portal with practical information on employment, legal residence and social support." } },
  "ihk-fosa": {
    de: { name: "IHK FOSA — Anerkennung ausländischer Qualifikationen", description: "Prüfung und offizielle Anerkennung von Abschlüssen und Berufsqualifikationen, die außerhalb Deutschlands erworben wurden." },
    en: { name: "IHK FOSA — recognition of foreign qualifications", description: "Review and official recognition of diplomas and professional qualifications obtained outside Germany." } },
  "machmit-diakonie": {
    de: { description: "Vermittlung von ehrenamtlichen Tätigkeiten in Düsseldorf nach Interessen und verfügbarer Zeit – für jedes Deutschniveau." },
    en: { description: "Matching of volunteer activities in Düsseldorf to your interests and free time — for any level of German." } },
  "drk-duesseldorf": {
    de: { description: "Ehrenamtliche Möglichkeiten beim Roten Kreuz: Hilfe für Geflüchtete, Unterstützung medizinischer und sozialer Projekte in Düsseldorf." },
    en: { description: "Volunteer opportunities with the Red Cross: help for refugees and support for medical and social projects in Düsseldorf." } },
  "awo-ehrenamt": {
    de: { description: "Ehrenamt in der Unterstützung von Familien, Kindern und älteren Menschen – die AWO vermittelt Tätigkeiten passend zu Ihrem Zeitplan." },
    en: { description: "Volunteering to support families, children and older people — AWO matches activities to your schedule." } },
  "vitsche": {
    de: { description: "Kultur- und Bildungsveranstaltungen, Unterstützung für Neuankömmlinge und eine Gemeinschaft von Ukrainern in ganz Deutschland." },
    en: { description: "Cultural and educational events, support for newcomers and a community of Ukrainians across Germany." } },
  "daad": {
    de: { description: "Stipendien, Zulassungsbedingungen für Universitäten und Austauschprogramme für Studierende aus der Ukraine." },
    en: { description: "Scholarships, university admission requirements and academic exchange programmes for students from Ukraine." } },
  "kursnet": {
    de: { name: "KURSNET — Kurssuche der Bundesagentur für Arbeit", description: "Suche nach Weiterbildungs-, Umschulungs- und Erwachsenenbildungskursen in ganz Deutschland." },
    en: { name: "KURSNET — course search by the Bundesagentur für Arbeit", description: "Search for professional development, retraining and adult education courses across Germany." } },
  "hhu-duesseldorf": {
    de: { description: "Zulassungsbedingungen für internationale Studierende, Vorbereitungsprogramme und Studiengänge der Universität Düsseldorf." },
    en: { description: "Admission requirements for international students, preparatory programmes and degree programmes at the University of Düsseldorf." } }
};

/** Localized field of a resource ("name" | "description") with Ukrainian fallback. */
function resourceText(r, field, lang){
  const tr = RESOURCE_I18N[r.id] && RESOURCE_I18N[r.id][lang];
  return (tr && tr[field]) || r[field];
}

/** Translates all static text of the current page in place. */
function translatePage(lang){
  const key = (s) => s.replace(/\s+/g, " ").trim();
  const pick = (k) => (PAGE_TEXT[k] && PAGE_TEXT[k][lang]) || null;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(n){
      const tag = n.parentNode && n.parentNode.nodeName;
      return (tag === "SCRIPT" || tag === "STYLE") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((n) => {
    const src = n.__uk !== undefined ? n.__uk : n.nodeValue;
    const k = key(src);
    if (!k || !PAGE_TEXT[k]) return;
    n.__uk = src;
    const tr = lang === "uk" ? null : pick(k);
    if (tr === null){ n.nodeValue = src; return; }
    const lead = (src.match(/^\s*/) || [""])[0], trail = (src.match(/\s*$/) || [""])[0];
    n.nodeValue = lead + tr + trail;
  });

  // <title> and meta tags
  const t = document.querySelector("title");
  if (t){
    if (t.dataset.uk === undefined) t.dataset.uk = t.textContent;
    const tr = lang === "uk" ? null : pick(key(t.dataset.uk));
    t.textContent = tr || t.dataset.uk;
  }
  document.querySelectorAll('meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]').forEach((m) => {
    const c = m.getAttribute("content");
    if (c === null) return;
    if (m.dataset.uk === undefined) m.dataset.uk = c;
    const tr = lang === "uk" ? null : pick(key(m.dataset.uk));
    m.setAttribute("content", tr || m.dataset.uk);
  });
}

if (typeof module !== "undefined") { module.exports = { PAGE_TEXT, RESOURCE_I18N, resourceText }; }

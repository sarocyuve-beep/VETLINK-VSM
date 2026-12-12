export const ROLES = ["Umuganga (Practitioner)", "SARO", "VSM", "DARO", "ADMIN"];
export const FARMER_VIEW_ROLE = "Umworozi";
export const ADMIN_ROLE = "ADMIN";
export const ACCOUNT_STATUS = ["Pending", "Approved", "Rejected", "Suspended"];

export const ALL_DISTRICTS = ["Musanze", "Burera", "Gicumbi", "Gakenke", "Rulindo"];

export const DISTRICTS = {
  Musanze: {
    Busogo: {
      Gisesero: ["Gahanga", "Jabiro", "Kabaya", "Nengo"],
      Kavumu: ["Gatovu", "Karema", "Karuriza", "Mutaboneka", "Rugeshi"],
      Nyagisozi: ["Cyasure", "Gora", "Kabwenge", "Kirezi", "Rurembo"],
      Sahara: ["Nyarubuye", "Nyiragaju", "Rubaya", "Ryamukutsi"]
    },
    Cyuve: {
      Bukinanyana: ["Bubandu", "Mubwiza", "Murambi", "Mwidagaduro", "Mwirongi", "Rugeshi"],
      Buruba: ["Bazizana", "Kabahama", "Kamenantare", "Ruhindinka", "Rutemba", "Ruvumu"],
      Cyanya: ["Kabaya", "Karugabanya", "Kayange", "Kibande", "Mubari", "Mubuga", "Mugarama", "Rebero", "Ruhehe"],
      Kabeza: ["Bucuzi", "Gashangiro", "Kareba", "Karinzi", "Karunyura", "Kungo"],
      Migeshi: ["Buremu", "Gakenke", "Kabaya", "Kamanga", "Kiviriza", "Mugari", "Nyaruyaga", "Rabika"],
      Rwebeya: ["Marantima", "Mubuga", "Nganzo", "Nyarubande", "Nyiraruhengeri"]
    },
    Gacaca: {
      Gakoro: ["Butunda", "Cyiri", "Gahama", "Murora", "Murundo", "Nkomero"],
      Gasakuza: ["Gasenyi", "Gataba", "Karushenyi", "Nyamugari", "Ruhasa", "Rurambo"],
      Kabirizi: ["Gitovu", "Kabushanda", "Kanama", "Karama", "Mata", "Mukungwa", "Rungu"],
      Karwasa: ["Burengo", "Kabukende", "Karambi", "Kavumu", "Sarazi"]
    },
    Gashaki: {
      Kigabiro: ["Birwa", "Butate", "Buzoza", "Kavumu", "Musekera", "Shanga"],
      Kivumu: ["Burango", "Kamatete", "Makara", "Nyakariba", "Ruhehe"],
      Mbwe: ["Budiho", "Gatete", "Kamato", "Kanzo", "Ngambi", "Raro"],
      Muharuro: ["Bugabo", "Karuganda", "Kibinyogote", "Mucaca", "Murandi"]
    },
    Gataraga: {
      Mudakama: ["Gakuku", "Kagongo", "Kararo", "Mikingo", "Rubaka"],
      Murago: ["Karurambi", "Manjari", "Rukingo", "Rusambu", "Rwinzovu"],
      Rubindi: ["Butakanyundo", "Gacondo", "Gataraga", "Kabaya", "Kaberege"],
      Rungu: ["Gahira", "Gatondori", "Gatovu", "Kampande", "Nyarubande"]
    },
    Kimonyi: {
      Birira: ["Gakoro", "Kabagoyi", "Kadahenda", "Mbugayera", "Rurembo"],
      Buramira: ["Kabaya", "Kagwene", "Kamugeni", "Nyiramuyenzi", "Ruhinga"],
      Kivumu: ["Masoro", "Muregeya", "Musezero", "Ndorahe", "Nyamugari"],
      Mbizi: ["Buhuma", "Bushubi", "Gatumo", "Rugondo"]
    },
    Kinigi: {
      Bisoke: ["Bunyenyeri", "Kamata", "Karambi", "Kazi", "Kumazi", "Shonero", "Susa"],
      Kaguhu: ["IMpano", "Kabeza", "Kaniga", "Musingi", "Myase", "Nyarusizi", "Nyundo", "Rugeshi", "Ruginga", "Rurembo"],
      Kampanga: ["Kamakara", "Muhe", "Nyarubande", "Nyejoro", "Rubara", "Rugi", "Rutindo"],
      Nyabigoma: ["Cyabirego", "Gahura", "Gasizi", "Katwa", "Karyasenge", "Mitobo", "Nyakagezi", "Nyakigina", "Rebero"],
      Nyonirima: ["Bazizana", "Butorwa I", "Butorwa Ii", "Gahisi", "Gasura", "Kansoro", "Kanyampereri", "Nyagisenyi"]
    },
    Muhoza: {
      Cyabararika: ["Buhuye", "Bwuzuri", "Gasanze", "Gatare", "Gatorwa", "Kabogobogo", "Yorodani"],
      Kigombe: ["Kavumu", "Kiryi", "Mugara", "Nduruma", "Nyamagumba", "Nyamuremure", "Rukereza"],
      Mpenge: ["Gikwege", "Giramahoro", "Mpenge", "Rukoro", "Rusagara"],
      Ruhengeri: ["Buhoro", "Burera", "Bushozi", "Byimana", "Kabaya", "Muhe", "Susa"]
    },
    Muko: {
      Cyivugiza: ["Gakoro", "Kabudundu", "Kamutara", "Karebero", "Karwabigwi", "Nyagahondo", "Nyakanama", "Nyiramuko", "Sangano", "Susa"],
      Cyogo: ["Kabere", "Kadahenda", "Karabiro", "Karuyege", "Nyagasambu", "Rubanga"],
      Mburabuturo: ["Bugese", "Kabindi", "Kigasa", "Musenyi", "Mwanganzara", "Ngabane", "Ntindo"],
      Songa: ["Buhano", "Butare", "Kamaheke", "Karambo", "Kavumu", "Kibuye", "Mubago"]
    },
    Musanze: {
      Cyabagarura: ["Bitare", "Bukane", "Gaturo", "Gikeri", "Kabaya", "Kageyo", "Kanyabirayi", "Kiroba", "Rugeyo", "Ruvumu"],
      Garuka: ["Cyanturo", "Gacinyiro", "Gapfuro", "Kanganwa", "Kanyaminaba"],
      Kabazungu: ["Bihinga", "Kidendezi", "Mufukuro", "Nyabageni", "Rucumu", "Rwunga"],
      Nyarubuye: ["Bannyisuka", "Kareba", "Kavumbu", "Murenzi", "Nturo", "Tero"],
      Rwambogo: ["Buhunge", "Gakoro", "Kirerema", "Nyarubande", "Runyangwe", "Rwunga"]
    },
    Nkotsi: {
      Bikara: ["Barizo", "Kabaya", "Karambi", "Kindiki", "Kinkware", "Kiruhura", "Nyakinama", "Rubindi"],
      Gashinga: ["Buhanga", "Gitaraga", "Kabasaza", "Musebeya"],
      Mubago: ["Bugugu", "Buhamo", "Musembe", "Nyagahondo", "Nyarubingo"],
      Rugeshi: ["Bigabiro", "Gahanga", "Gasebeya", "Karambo", "Mucyamo", "Mutuzo"],
      Ruyumba: ["Cyivugiza", "Gasiza", "Kamusheshe", "Murindi", "Nyakigezi"]
    },
    Nyange: {
      Cyivugiza: ["Gasoroza", "Kagano", "Kageshi", "Mugwati", "Muhe", "Nyabitare", "Rugarama", "Rusenge", "Terimbere"],
      Kabeza: ["Gahama", "Kansoro", "Kibingo", "Ntamiziro", "Nyarubuye", "Riboneye", "Rwebeya"],
      Kamwumba: ["Kabaya", "Kamajaga", "Kamicaca", "Musenyi", "Ntarama", "Rugari"],
      Muhabura: ["Bazizana", "Bihinga", "Bukingo", "Buramba", "Jite", "Micaca", "Nkogote", "Ntarama", "Ntebe", "Rugwiro"],
      Ninda: ["Garuka", "Gisigwa", "Kabagorozi", "Kabara", "Kabari", "Kareba", "Nkiriza", "Nyabutaka", "Nyakagezi", "Nyamiyaga", "Nyarubande"]
    },
    Remera: {
      Gasongero: ["Bukara", "Gitega", "Mugogo", "Nyakibande", "Rususa"],
      Kamisave: ["Kabara", "Kamurera", "Mikamo", "Mukinga", "Rugari", "Ryampunga"],
      Murandi: ["Buhogo", "Kabagora", "Karuruma", "Muganda", "Nyirabisekuro", "Nyundo"],
      Murwa: ["Giseke", "Gitwa", "Kabashima", "Kamanga", "Mwiyandiro", "Ngenzi"],
      Rurambo: ["Bitsibo", "Gatare", "Kabusozo", "Kintashya", "Mugeshi", "Nyanza"]
    },
    Rwaza: {
      Bumara: ["Gisorora", "Kabuye", "Kavumu", "Muheta", "Nyakarambi II"],
      Kabushinge: ["Busana", "Gihango", "Kabuga", "Murambi", "Nyagisozi", "Nyarugando", "Ramba", "Rwamigimbu"],
      Musezero: ["Kamabuye", "Kansenda", "Kibingo", "Kiganda", "Mataba", "Mutara", "Nyakarambi I"],
      Nturo: ["Gakenke", "Mugogo", "Rubabi", "Rugari", "Rugogwe", "Ruvumu"],
      Nyarubuye: ["Buhama", "Bukoro", "Kanama", "Murambi", "Ngege", "Rusaki", "Sayo"]
    },
    Shingiro: {
      Gakingo: ["Burengo", "Bwamazi", "Gasura", "Kabeza", "Kadahenda", "Karwesero", "Mutuzo", "Ryambungira"],
      Kibuguzo: ["Bikereri", "Byimana", "Cyimbazi", "Mutuzo", "Nyundo", "Rwinuma"],
      Mudende: ["Budasubira", "Nyamiyaga", "Nyarutembe", "Rubagara", "Rutagara", "Vubiro"],
      Mugari: ["Kabagabo", "Kabeza", "Kimanzi", "Nyakagezi", "Rebero", "Terimbere"]
    }
  },
  Burera: {},
  Gicumbi: {},
  Gakenke: {},
  Rulindo: {}
};

export const PROVINCE_OF_DISTRICT = {
  Musanze: "Amajyaruguru",
  Burera: "Amajyaruguru",
  Gicumbi: "Amajyaruguru",
  Gakenke: "Amajyaruguru",
  Rulindo: "Amajyaruguru",
};

export const provinceOfDistrict = (district) => PROVINCE_OF_DISTRICT[district] || "Amajyaruguru";

/* =====================================================================
   VETLINK — PROTOCOL SETTINGS (Section 17 & 38)
   Aya mabwiriza ntagomba guhambirwa muri code: ashobora guhindurwa na
   ADMIN (protocol_settings collection). Aya ni "defaults" gusa.
   ===================================================================== */
export const PROTOCOL_META = {
  protocolId: "CATTLE_REPRO_V1",
  effectiveDate: "2026-01-01",
  approvedBy: "RAB / District Veterinary Authority",
  versionStatus: "active", // Draft / active / retired
};

export const PROTOCOL = {
  // Igihe gisanzwe gikoreshwa ku murima (palpation practice window)
  pdWindowStartDays: 60,
  pdWindowEndDays: 90,

  // Section 17 — PD windows zishingiye ku buryo bwakoreshejwe
  pdUltrasoundStartDays: 28,
  pdUltrasoundEndDays: 32,
  pdPalpationStartDays: 35,
  pdPalpationEndDays: 45,
  pdBloodTestStartDays: 28,
  pdBloodTestEndDays: 35,

  // Gestation (Section 17)
  gestationDays: 283,
  calvingWindowMin: 279,
  calvingWindowMax: 287,
  calvingWindowMinus: 15,
  calvingAlertDays: 14,

  // Heat return
  heatReturnAvgDays: 21,
  heatReturnMinDays: 18,
  heatReturnMaxDays: 24,

  // Vaccination / deworming defaults (next due date)
  vaccinationDefaultIntervalDays: 365,
  dewormingDefaultIntervalDays: 90,

  // Corrective action
  correctiveActionDueDays: 7,
};

// PD window ishingiye ku buryo (method)
export const pdWindowForMethod = (method) => {
  if (method === "Ultrasound") return { start: PROTOCOL.pdUltrasoundStartDays, end: PROTOCOL.pdUltrasoundEndDays };
  if (method === "Blood Test") return { start: PROTOCOL.pdBloodTestStartDays, end: PROTOCOL.pdBloodTestEndDays };
  if (method === "Palpation") return { start: PROTOCOL.pdPalpationStartDays, end: PROTOCOL.pdPalpationEndDays };
  return { start: PROTOCOL.pdWindowStartDays, end: PROTOCOL.pdWindowEndDays };
};

/* =====================================================================
   CONTROLLED LISTS (Section 3: "controlled lists wherever possible")
   ===================================================================== */
export const SPECIES_LIST = ["Inka", "Ihene", "Intama", "Ingurube", "Inkoko", "Imbwa/Injangwe", "Ifarashi", "Ubuki", "Amafi", "Urukwavu"];

export const ANIMAL_CATEGORY = {
  Inka: ["Inyana (Calf)", "Ishashi (Heifer)", "Inka ikamwa (Cow)", "Ikimasa (Bull)", "Ikimasa gicuze (Steer)"],
  Ihene: ["Icyana", "Ihene y'ingore", "Isekurume"],
  Intama: ["Umwana w'intama", "Intama y'ingore", "Isekurume"],
  Ingurube: ["Icyana", "Ingurube y'ingore", "Isekurume"],
  Inkoko: ["Imishwi", "Inkoko z'amagi", "Inkoko z'inyama"],
};

export const DISEASE_LIST = [
  "RVF", "Brucellosis", "PPR", "FMD", "Anthrax", "Blackleg", "LSD (Lumpy Skin Disease)",
  "CBPP", "Newcastle", "Rabies", "ECF (Theileriosis)", "Anaplasmosis", "Babesiosis",
  "Trypanosomiasis", "Mastitis", "Pneumonia", "Diarrhea/Scours", "Helminthiasis", "Ikindi"
];

export const CLINICAL_SIGNS = [
  "Umuriro (Fever)", "Kunanirwa kurya", "Kunywa amazi menshi", "Impiswi (Diarrhea)",
  "Guhitwa amaraso", "Inkorora (Cough)", "Guhumeka nabi", "Ibisebe (Lesions)",
  "Kubyimba (Swelling)", "Gucika intege", "Kunanirwa kugenda", "Gutakaza amata",
  "Gukuramo inda (Abortion)", "Amazuru atemba", "Amaso atemba", "Kubura ubwoya"
];

export const ADMIN_ROUTES = ["IM (Intramuscular)", "IV (Intravenous)", "SC (Subcutaneous)", "Oral", "Topical", "Intramammary", "Intrauterine", "Ikindi"];

export const SAMPLE_TYPES = ["Amaraso (Blood)", "Serum", "Amase (Faeces)", "Inkari (Urine)", "Amata (Milk)", "Igice cy'urugingo (Tissue)", "Swab", "Uruhu (Skin scraping)", "Amagufa", "Ikindi"];

export const LAB_TEST_TYPES = [
  "Smear", "Hematocrite", "IFAT", "ELISA", "Floatation", "Sedimentation", "OPG",
  "Fecal exam", "Gram staining", "Ziehl-Neelsen", "Biochemical", "Antibiogram",
  "Culture", "PCR", "Rapid test", "Ikindi"
];

export const RISK_CLASSES = ["Low", "Medium", "High", "Notifiable (Igomba kumenyeshwa)"];

export const SURVEILLANCE_ACTIONS = ["Isolation (Gutandukanya)", "Kuvura", "Movement restriction", "Kumenyesha ubuyobozi", "Gukuraho (Culling)", "Disinfection", "Gukingira", "Ikindi"];

export const CONSULTATION_TYPES = ["Ku biro (Office)", "Mu rugo (Home)", "Ku rwuri (Farm level)", "Zoo / Wildlife"];

export const TREATMENT_OUTCOMES = ["Yarakize (Recovered)", "Iracyavurwa (Under treatment)", "Yoherejwe ahandi (Referred)", "Yarapfuye (Died)", "Euthanasia", "Ikindi (Other)"];

export const BODY_CONDITION = ["1 — Inanutse cyane", "2 — Inanutse", "3 — Nziza", "4 — Ibyibushye", "5 — Ibyibushye cyane"];

export const PROCEDURE_TYPES = ["Gucura (Castration)", "Gukuraho amahembe (Dehorning)", "Kubaga (Caesarean)", "Kudoda igisebe", "Kubaga ibere", "Hernia repair", "Gukata urugingo", "Gukuramo inda yapfuye", "Ikindi"];

export const ANESTHESIA_TYPES = ["Nta na kimwe", "Local", "Regional/Epidural", "General", "Sedation"];

export const ADVISORY_PURPOSES = ["Imirire (Nutrition)", "Ikiraro (Housing)", "Biosecurity", "Kworora (Reproduction)", "Ubuzima muri rusange", "Gucunga amata", "Ikindi"];

export const INSPECTION_TYPES = ["Inyama z'amatungo manini", "Inyama z'amatungo mato", "Inkoko", "Amafi", "Ubuki", "Amata", "Amagi", "Impu (Hides/skins)", "Ikindi"];

export const FACILITY_TYPES = ["Ibagiro (Slaughterhouse)", "Ubucuruzi bw'inyama (Butchery)", "Isoko (Market)", "Urwuri (Farm)", "Ikigo cyo gukusanya amata", "Ikindi"];

export const INSPECTION_RESULTS = ["Pass (Byemewe)", "Conditional (Byemewe ku buryo bugengwa)", "Fail (Byanzwe)"];

export const PHARMACY_CHECKLIST = [
  "Uruhushya rwa farumasi (License)", "Umuganga mukuru uhari", "Ububiko bukonje (Cold chain)",
  "Ibiciro byatangajwe", "Imiti irengeje igihe", "Ibitabo by'ibarura (Records)",
  "Imiti igenzurwa (Controlled drugs)", "Isuku n'ubwiherero", "Gutunganya imyanda"
];

export const CERTIFICATE_TYPES = ["Icyemezo cy'ubuzima (Health certificate)", "Uruhushya rwo kwimura (Movement permit)", "Icyemezo cy'ubuhanga (Expertise)", "Export/Import", "Uruhushya rwo kubaga", "Icyemezo cy'inyana (Calf certificate)"];

export const EVIDENCE_TYPES = ["Ifoto (Photo)", "Icyemezo (Certificate)", "Raporo ya laboratoire", "Ifishi yasinywe (Signed form)", "Fagitire (Invoice)", "Ikindi"];

export const ANIMAL_STATUS = ["Muzima (Alive)", "Yapfuye (Dead)", "Yagurishijwe (Sold)", "Yimuwe (Transferred)", "Yabuze (Missing)", "Yabazwe (Slaughtered)"];

export const OWNERSHIP_STATUS = ["Uwe bwite (Owned)", "Basangiye (Co-owned)", "Yaguzwe ku ngwate (Leased)", "Girinka", "Ikindi"];

export const BIRTH_SOURCE = ["Yavukiye ku rwuri (Born on farm)", "Yaguzwe (Purchased)", "Impano (Gift)", "Girinka", "Yimuwe (Transferred in)", "Ntibizwi"];

export const INSURANCE_COVER_TYPES = ["Urupfu (Mortality)", "Indwara (Disease)", "Impanuka (Accident)", "Byose (Comprehensive)"];

export const ISSUE_TYPES = ["Data", "Service", "Evidence", "Protocol", "Duplicate", "Ikindi"];

// Seed Data for Testing
export const SEED_USERS = [
  { name: "Dr. Kwizera Aimable", role: "Umuganga (Practitioner)", district: "Musanze", license: "RVC-2024-001", phone: "0788111222", vsmCompany: "VSM Musanze Ltd" },
  { name: "Mugisha Jean", role: "SARO", district: "Musanze", sector: "Muhoza", phone: "0788333444" },
  { name: "Dushime Marie", role: "DARO", district: "Musanze", phone: "0788555666" }
];

export const SEED_FARMERS = [
  { name: "Gakuru Alphonse", gender: "M", nationalId: "1198080011223344", phone: "0780000001", district: "Musanze", sector: "Muhoza", cell: "Kigombe", village: "Kavumu", species: ["Inka", "Ihene"] },
  { name: "Mukamana Solange", gender: "F", nationalId: "1198580011223355", phone: "0780000002", district: "Musanze", sector: "Busogo", cell: "Gisesero", village: "Jabiro", species: ["Inka"] },
  { name: "Ndayisaba Eric", gender: "M", nationalId: "1199080011223366", phone: "0780000003", district: "Musanze", sector: "Kinigi", cell: "Nyabigoma", village: "Mitobo", species: ["Inka", "Ingurube"] }
];

export const KNOWN_PRACTITIONERS = SEED_USERS.filter(u => u.role === "Umuganga (Practitioner)");

export const practitionerByName = (name) => SEED_USERS.find(p => p.name === name) || { name };

export const serviceDisplayLabel = (s) => {
  if (!s) return "";
  if (s.type === "Ikindi" && s.fields?.customName) return s.fields.customName;
  return SERVICE_TYPES[s.type]?.label || s.type;
};

/* =====================================================================
   SERVICE RECORD TOOLS — DATA DICTIONARY YUZUYE
   Buri tool ifite:
     label          — izina rigaragara
     collection     — Firestore collection (Section 30)
     level          — "animal" | "farmer" | "facility"
     phase          — 1/2/3 (Section 36)
     evidenceRequired — Section 25/34
     fields[]       — { key, label, type, options, required, section, help, dependsOn }
   types: text | textarea | number | date | time | select | multiselect |
          bool | ai_link | calving_link | animal_link
   ===================================================================== */
export const SERVICE_TYPES = {
  /* ---------------- Section 9 — Treatment / Consultation ---------------- */
  "Kuvura": {
    label: "Kuvura (Treatment / Consultation)",
    prefix: "TC",
    collection: "treatments",
    level: "animal",
    phase: 1,
    evidenceRequired: false,
    fields: [
      { key: "caseNumber", label: "Nomero y'idosiye (Clinical case no.)", type: "text", section: "Case", readOnly: true },
      { key: "consultationType", label: "Ubwoko bw'isuzuma", type: "select", options: CONSULTATION_TYPES, required: true, section: "Case" },
      { key: "location", label: "Aho byakorewe (Location/Village)", type: "text", section: "Case" },
      { key: "animalSpecies", label: "Ubwoko bw'itungo (Species)", type: "select", options: SPECIES_LIST, section: "Case" },
      { key: "animalAge", label: "Imyaka/amezi (Age)", type: "text", section: "Case" },
      { key: "animalSex", label: "Igitsina (Sex)", type: "select", options: ["F", "M"], section: "Case" },
      { key: "complaint", label: "Ikibazo umworozi yatanze (Complaint)", type: "textarea", required: true, section: "Clinical" },
      { key: "clinicalSigns", label: "Ibimenyetso byagaragaye (Symptoms)", type: "multiselect", options: CLINICAL_SIGNS, section: "Clinical" },
      { key: "temperature", label: "Ubushyuhe (°C)", type: "number", section: "Clinical" },
      { key: "pulse", label: "Umutima (beats/min)", type: "number", section: "Clinical" },
      { key: "respiration", label: "Guhumeka (breaths/min)", type: "number", section: "Clinical" },
      { key: "bodyCondition", label: "Imiterere y'umubiri (BCS)", type: "select", options: BODY_CONDITION, section: "Clinical" },
      { key: "clinicalFindings", label: "Ibindi byagaragaye mu isuzuma", type: "textarea", section: "Clinical" },
      { key: "diagnosis", label: "Indwara (Diagnosis)", type: "select", options: DISEASE_LIST, required: true, section: "Diagnosis" },
      { key: "diagnosisNotes", label: "Ibisobanuro ku ndwara", type: "textarea", section: "Diagnosis" },
      { key: "diagnosisType", label: "Uko yemejwe", type: "select", options: ["Ibimenyetso gusa (Clinical)", "Laboratoire", "Bikekwa (Presumptive)"], section: "Diagnosis" },
      { key: "treatment", label: "Umuti watanzwe (Medicine)", type: "text", required: true, section: "Treatment" },
      { key: "dose", label: "Ingano (Dose)", type: "text", section: "Treatment" },
      { key: "route", label: "Uburyo bwatanzwemo", type: "select", options: ADMIN_ROUTES, section: "Treatment" },
      { key: "duration", label: "Iminsi izamara (Duration)", type: "number", section: "Treatment" },
      { key: "batchLot", label: "Batch / Lot y'umuti", type: "text", section: "Treatment" },
      { key: "withdrawalPeriod", label: "Iminsi yo kwirinda (Withdrawal period)", type: "number", help: "Ingirakamaro ku mutekano w'amata/inyama", section: "Treatment" },
      { key: "instructions", label: "Amabwiriza / Remarks", type: "textarea", section: "Treatment" },
      { key: "procedureDone", label: "Hari igikorwa cy'ubuganga cyakozwe?", type: "bool", section: "Procedure" },
      { key: "procedureType", label: "Ubwoko bw'igikorwa", type: "select", options: PROCEDURE_TYPES, dependsOn: { key: "procedureDone", value: true }, section: "Procedure" },
      { key: "labRequested", label: "Hasabwe isuzuma rya laboratoire?", type: "bool", section: "Laboratory" },
      { key: "labTestType", label: "Ubwoko bw'ikizamini", type: "select", options: LAB_TEST_TYPES, dependsOn: { key: "labRequested", value: true }, section: "Laboratory" },
      { key: "labSampleType", label: "Icyafashwe (Sample)", type: "select", options: SAMPLE_TYPES, dependsOn: { key: "labRequested", value: true }, section: "Laboratory" },
      { key: "labResult", label: "Igisubizo cya laboratoire", type: "text", dependsOn: { key: "labRequested", value: true }, section: "Laboratory" },
      { key: "outcome", label: "Iherezo (Outcome)", type: "select", options: TREATMENT_OUTCOMES, required: true, section: "Outcome" },
      { key: "caseClosedDate", label: "Itariki case yafungiweho", type: "date", section: "Outcome" },
      { key: "euthanasia", label: "Yarishwe ku mpamvu z'ubuvuzi (Euthanasia)?", type: "bool", section: "Outcome" },
      { key: "euthanasiaReason", label: "Impamvu ya euthanasia", type: "textarea", dependsOn: { key: "euthanasia", value: true }, section: "Outcome" },
      { key: "followUpNeeded", label: "Hakenewe gukurikirana?", type: "bool", section: "Follow-up" },
      { key: "followUpDate", label: "Itariki yo gukurikirana", type: "date", dependsOn: { key: "followUpNeeded", value: true }, section: "Follow-up" },
      { key: "followUpStatus", label: "Uko itungo rimeze (Clinical status)", type: "text", dependsOn: { key: "followUpNeeded", value: true }, section: "Follow-up" },
      { key: "followUpTreatment", label: "Ubuvuzi bwongereweho", type: "text", dependsOn: { key: "followUpNeeded", value: true }, section: "Follow-up" },
      { key: "followUpReason", label: "Impamvu yo gukurikirana", type: "text", dependsOn: { key: "followUpNeeded", value: true }, section: "Follow-up" },
      { key: "protocolRef", label: "Protocol/Guideline yakurikijwe", type: "text", section: "Protocol" },
      { key: "serviceFee", label: "Amafaranga ya serivisi (RWF)", type: "number", section: "Protocol" },
    ],
  },

  /* ---------------- Section 10 — Vaccination ---------------- */
  "Gukingira": {
    label: "Gukingira (Vaccination)",
    prefix: "VC",
    collection: "vaccinations",
    level: "animal",
    phase: 1,
    evidenceRequired: true,
    allowGroup: true,
    fields: [
      { key: "vaccinationId", label: "Nomero y'ikingira (Vaccination ID)", type: "text", section: "Vaccination", readOnly: true },
      { key: "vaccinationType", label: "Ubwoko bw'ikingira", type: "select", options: ["Gahunda isanzwe (Routine)", "Igikorwa rusange (Campaign)", "Byihutirwa (Emergency)", "Iya mbere (Primary)", "Booster"], required: true, section: "Vaccination" },
      { key: "diseaseTargeted", label: "Indwara ikingirwa", type: "select", options: DISEASE_LIST, required: true, section: "Vaccination" },
      { key: "vaccineProduct", label: "Ubwoko bw'urukingo (Product)", type: "text", required: true, section: "Vaccination" },
      { key: "manufacturer", label: "Uwarukoze (Manufacturer)", type: "text", section: "Vaccination" },
      { key: "batchLot", label: "Batch / Lot #", type: "text", required: true, section: "Traceability" },
      { key: "expiryDate", label: "Itariki urukingo ruzarangiriraho", type: "date", section: "Traceability" },
      { key: "dose", label: "Ingano y'urukingo", type: "text", required: true, section: "Traceability" },
      { key: "doseUnit", label: "Igipimo", type: "select", options: ["ml", "dose", "cc"], section: "Traceability" },
      { key: "route", label: "Uburyo bwatanzwemo", type: "select", options: ADMIN_ROUTES, section: "Traceability" },
      { key: "coldChainOk", label: "Cold chain yarubahirijwe?", type: "bool", section: "Traceability" },
      { key: "numberTreated", label: "Umubare w'amatungo yakingiwe", type: "number", help: "Ku gikorwa rusange (campaign)", section: "Campaign" },
      { key: "campaignId", label: "Nomero y'igikorwa (Campaign ID)", type: "text", section: "Campaign" },
      { key: "nextDueDate", label: "Itariki y'ikingira rikurikira", type: "date", help: "Ibarwa na protocol; ushobora kuyihindura", section: "Follow-up" },
      { key: "adverseReaction", label: "Hari ingaruka zagaragaye?", type: "bool", section: "Follow-up" },
      { key: "adverseReactionNote", label: "Ingaruka zagaragaye", type: "textarea", dependsOn: { key: "adverseReaction", value: true }, section: "Follow-up" },
    ],
  },

  /* ---------------- Section 11 — Deworming ---------------- */
  "Deworming": {
    label: "Kurwanya udukoko (Deworming / Parasite control)",
    prefix: "DW",
    collection: "deworming",
    level: "animal",
    phase: 2,
    evidenceRequired: false,
    allowGroup: true,
    fields: [
      { key: "dewormingId", label: "Nomero ya serivisi (Deworming ID)", type: "text", section: "Intervention", readOnly: true },
      { key: "interventionType", label: "Ubwoko bw'ubuvuzi", type: "select", options: ["Udukoko two mu nda (Internal)", "Udukoko two hanze (External)", "Byombi"], required: true, section: "Intervention" },
      { key: "product", label: "Umuti wakoreshejwe", type: "text", required: true, section: "Intervention" },
      { key: "batchLot", label: "Batch / Lot #", type: "text", section: "Traceability" },
      { key: "dose", label: "Ingano (Dose)", type: "text", required: true, section: "Traceability" },
      { key: "doseUnit", label: "Igipimo", type: "select", options: ["ml", "mg", "bolus", "sachet"], section: "Traceability" },
      { key: "route", label: "Uburyo bwatanzwemo", type: "select", options: ADMIN_ROUTES, section: "Traceability" },
      { key: "estimatedWeight", label: "Ibiro by'itungo (kg)", type: "number", section: "Traceability" },
      { key: "numberTreated", label: "Umubare w'amatungo yavuwe", type: "number", section: "Group" },
      { key: "nextDueDate", label: "Itariki ikurikira", type: "date", section: "Follow-up" },
      { key: "followUpNote", label: "Icyitonderwa", type: "textarea", section: "Follow-up" },
    ],
  },

  /* ---------------- Section 12 — Disease Surveillance ---------------- */
  "Surveillance": {
    label: "Gukurikirana indwara (Disease Surveillance)",
    prefix: "DS",
    collection: "surveillance",
    level: "animal",
    phase: 1,
    evidenceRequired: true,
    allowGroup: true,
    alert: true,
    fields: [
      { key: "eventId", label: "Nomero y'ikibazo (Case/Event ID)", type: "text", section: "Event", readOnly: true },
      { key: "detectionDate", label: "Itariki byabonekeyeho", type: "date", required: true, section: "Event" },
      { key: "reportDate", label: "Itariki byatangarijweho", type: "date", required: true, section: "Event" },
      { key: "herdSize", label: "Umubare w'amatungo yose ku rwuri", type: "number", section: "Animal/Group" },
      { key: "animalsAffected", label: "Umubare w'amatungo yanduye", type: "number", required: true, section: "Animal/Group" },
      { key: "animalsDead", label: "Umubare w'amatungo yapfuye", type: "number", section: "Animal/Group" },
      { key: "suspectedDisease", label: "Indwara ikekwa", type: "select", options: DISEASE_LIST, required: true, section: "Disease" },
      { key: "confirmedDisease", label: "Indwara yemejwe", type: "select", options: DISEASE_LIST, section: "Disease" },
      { key: "clinicalSigns", label: "Ibimenyetso byagaragaye", type: "multiselect", options: CLINICAL_SIGNS, required: true, section: "Clinical signs" },
      { key: "signsNotes", label: "Ibindi bisobanuro", type: "textarea", section: "Clinical signs" },
      { key: "sampleTaken", label: "Hari icyafashwe (sample)?", type: "bool", section: "Samples" },
      { key: "sampleType", label: "Ubwoko bw'icyafashwe", type: "select", options: SAMPLE_TYPES, dependsOn: { key: "sampleTaken", value: true }, section: "Samples" },
      { key: "collectionDate", label: "Itariki cyafatiweho", type: "date", dependsOn: { key: "sampleTaken", value: true }, section: "Samples" },
      { key: "labReference", label: "Nomero ya laboratoire", type: "text", dependsOn: { key: "sampleTaken", value: true }, section: "Samples" },
      { key: "labTest", label: "Ikizamini cyakozwe", type: "select", options: LAB_TEST_TYPES, section: "Laboratory" },
      { key: "labResult", label: "Igisubizo", type: "text", section: "Laboratory" },
      { key: "riskClass", label: "Urwego rw'akaga (Risk)", type: "select", options: RISK_CLASSES, required: true, section: "Risk" },
      { key: "actions", label: "Ibyakozwe (Actions)", type: "multiselect", options: SURVEILLANCE_ACTIONS, required: true, section: "Action" },
      { key: "notifiedTo", label: "Uwamenyeshejwe (SARO/DARO/RAB)", type: "text", section: "Action" },
      { key: "actionNotes", label: "Ibisobanuro ku byakozwe", type: "textarea", section: "Action" },
    ],
  },

  /* ---------------- Section 13 — Laboratory ---------------- */
  "Laboratory": {
    label: "Laboratoire (Lab diagnostics)",
    prefix: "LB",
    collection: "laboratory",
    level: "animal",
    phase: 2,
    evidenceRequired: true,
    fields: [
      { key: "labRecordId", label: "Nomero ya dosiye ya laboratoire", type: "text", section: "Lab record", readOnly: true },
      { key: "linkedCaseId", label: "Service/Case ID ihuriweho", type: "text", section: "Lab record" },
      { key: "sampleId", label: "Nomero y'icyafashwe (Sample ID)", type: "text", required: true, section: "Sample" },
      { key: "sampleType", label: "Ubwoko bw'icyafashwe", type: "select", options: SAMPLE_TYPES, required: true, section: "Sample" },
      { key: "collectionDate", label: "Itariki cyafatiweho", type: "date", required: true, section: "Sample" },
      { key: "collectionTime", label: "Isaha cyafatiweho", type: "time", section: "Sample" },
      { key: "storageCondition", label: "Uko cyabitswe", type: "select", options: ["Gikonje (Cold)", "Frozen", "Ubushyuhe busanzwe", "Formalin"], section: "Sample" },
      { key: "testType", label: "Ubwoko bw'ikizamini", type: "select", options: LAB_TEST_TYPES, required: true, section: "Test" },
      { key: "laboratoryName", label: "Laboratoire yakoze ikizamini", type: "text", required: true, section: "Test" },
      { key: "technician", label: "Umutekiniseni", type: "text", section: "Test" },
      { key: "result", label: "Igisubizo (Result)", type: "select", options: ["Positive", "Negative", "Inconclusive"], required: true, section: "Result" },
      { key: "resultValue", label: "Ibipimo/Agaciro k'igisubizo", type: "text", section: "Result" },
      { key: "resultDate", label: "Itariki igisubizo cyatangiweho", type: "date", section: "Result" },
      { key: "interpretation", label: "Ibisobanuro by'igisubizo", type: "textarea", section: "Result" },
    ],
  },

  /* ---------------- Section 14 — Autopsy / Necropsy ---------------- */
  "Autopsy": {
    label: "Gusuzuma itungo ryapfuye (Autopsy/Necropsy)",
    prefix: "AS",
    collection: "autopsies",
    level: "animal",
    phase: 2,
    evidenceRequired: true,
    fields: [
      { key: "autopsyId", label: "Nomero y'isuzuma (Autopsy ID)", type: "text", section: "Death", readOnly: true },
      { key: "deathDate", label: "Itariki ryapfiriyeho", type: "date", required: true, section: "Death" },
      { key: "deathCircumstances", label: "Uko ryapfuye (Circumstances)", type: "textarea", required: true, section: "Death" },
      { key: "necropsyDate", label: "Itariki ryasuzumiweho", type: "date", required: true, section: "Necropsy" },
      { key: "findings", label: "Ibyagaragaye (Findings)", type: "textarea", required: true, section: "Necropsy" },
      { key: "organsAffected", label: "Ingingo zangiritse", type: "multiselect", options: ["Ibihaha", "Umutima", "Umwijima", "Impyiko", "Amara", "Ubwonko", "Nyababyeyi", "Ibindi"], section: "Necropsy" },
      { key: "samplesTaken", label: "Ibyafashwe (Samples)", type: "multiselect", options: SAMPLE_TYPES, section: "Samples" },
      { key: "testsRequested", label: "Ibizamini byasabwe", type: "multiselect", options: LAB_TEST_TYPES, section: "Samples" },
      { key: "probableCause", label: "Impamvu ikekwa (Probable cause)", type: "select", options: DISEASE_LIST, required: true, section: "Cause" },
      { key: "confirmedCause", label: "Impamvu yemejwe", type: "text", section: "Cause" },
      { key: "carcassDisposal", label: "Uko umurambo wataweho", type: "select", options: ["Guhamba (Burial)", "Gutwika (Incineration)", "Ikindi"], required: true, section: "Cause" },
      { key: "recommendations", label: "Inama zatanzwe", type: "textarea", section: "Recommendation" },
    ],
  },

  /* ---------------- Section 14 — Surgical / Procedure ---------------- */
  "Procedure": {
    label: "Igikorwa cy'ubuganga (Surgical/Procedure)",
    prefix: "SP",
    collection: "procedures",
    level: "animal",
    phase: 2,
    evidenceRequired: false,
    fields: [
      { key: "procedureId", label: "Nomero y'igikorwa (Procedure ID)", type: "text", section: "Procedure", readOnly: true },
      { key: "procedureType", label: "Ubwoko bw'igikorwa", type: "select", options: PROCEDURE_TYPES, required: true, section: "Procedure" },
      { key: "indication", label: "Impamvu yacyo (Indication)", type: "textarea", required: true, section: "Procedure" },
      { key: "anesthesia", label: "Anesthesia yakoreshejwe", type: "select", options: ANESTHESIA_TYPES, section: "Procedure" },
      { key: "anestheticProduct", label: "Umuti wa anesthesia", type: "text", section: "Procedure" },
      { key: "startTime", label: "Isaha byatangiriyeho", type: "time", section: "Procedure" },
      { key: "duration", label: "Iminota byamaze", type: "number", section: "Procedure" },
      { key: "assistants", label: "Abafashije", type: "text", section: "Procedure" },
      { key: "complications", label: "Ibibazo byavutse", type: "textarea", section: "Outcome" },
      { key: "outcome", label: "Iherezo", type: "select", options: TREATMENT_OUTCOMES, required: true, section: "Outcome" },
      { key: "postOpTreatment", label: "Imiti yatanzwe nyuma", type: "text", section: "Outcome" },
      { key: "followUpDate", label: "Itariki yo gukurikirana", type: "date", section: "Follow-up" },
      { key: "protocolRef", label: "Protocol yakurikijwe", type: "text", section: "Follow-up" },
    ],
  },

  /* ---------------- Section 14 — Advisory visit ---------------- */
  "Advisory": {
    label: "Inama ku bworozi (Herd/Flock Advisory)",
    prefix: "AV",
    collection: "advisory",
    level: "farmer",
    phase: 2,
    evidenceRequired: false,
    fields: [
      { key: "visitId", label: "Nomero y'urugendo (Visit ID)", type: "text", section: "Visit", readOnly: true },
      { key: "purpose", label: "Intego y'urugendo", type: "select", options: ADVISORY_PURPOSES, required: true, section: "Visit" },
      { key: "speciesAdvised", label: "Ubwoko bw'amatungo", type: "multiselect", options: SPECIES_LIST, required: true, section: "Visit" },
      { key: "herdSize", label: "Umubare w'amatungo", type: "number", section: "Visit" },
      { key: "attendeesMale", label: "Abagabo bitabiriye", type: "number", section: "Visit" },
      { key: "attendeesFemale", label: "Abagore bitabiriye", type: "number", section: "Visit" },
      { key: "findings", label: "Ibyagaragaye", type: "textarea", required: true, section: "Findings" },
      { key: "advice", label: "Inama zatanzwe", type: "textarea", required: true, section: "Advice" },
      { key: "actionPlan", label: "Gahunda y'ibikorwa (Action plan)", type: "textarea", section: "Advice" },
      { key: "followUpDate", label: "Itariki yo gusubira", type: "date", section: "Follow-up" },
    ],
  },

  /* ---------------- Section 7/22 — Livestock insurance ---------------- */
  "Insurance": {
    label: "Ubwishingizi bw'amatungo (Livestock insurance)",
    prefix: "IN",
    collection: "insurance",
    level: "farmer",
    phase: 2,
    evidenceRequired: true,
    fields: [
      { key: "insuranceId", label: "Nomero ya serivisi (Insurance ID)", type: "text", section: "Enrolment", readOnly: true },
      { key: "insurer", label: "Sosiyete y'ubwishingizi", type: "text", required: true, section: "Enrolment" },
      { key: "policyNumber", label: "Nomero ya polisi", type: "text", required: true, section: "Enrolment" },
      { key: "certificateNumber", label: "Nomero y'icyemezo", type: "text", section: "Enrolment" },
      { key: "coverType", label: "Ubwoko bw'ubwishingizi", type: "select", options: INSURANCE_COVER_TYPES, required: true, section: "Cover" },
      { key: "animalsCovered", label: "Umubare w'amatungo yishingiwe", type: "number", required: true, section: "Cover" },
      { key: "speciesCovered", label: "Ubwoko bwishingiwe", type: "multiselect", options: SPECIES_LIST, section: "Cover" },
      { key: "sumInsured", label: "Agaciro kishingiwe (RWF)", type: "number", section: "Cover" },
      { key: "premium", label: "Umusanzu (Premium RWF)", type: "number", section: "Cover" },
      { key: "subsidy", label: "Inkunga ya Leta (%)", type: "number", section: "Cover" },
      { key: "validFrom", label: "Itangira", type: "date", required: true, section: "Validity" },
      { key: "validTo", label: "Irangira", type: "date", required: true, section: "Validity" },
    ],
  },

  /* ---------------- Section 15 — AI ---------------- */
  "AI": {
    label: "Gutera intanga (Artificial Insemination)",
    prefix: "AI",
    collection: "aiRecords",
    level: "animal",
    phase: 1,
    evidenceRequired: true,
    specialized: true,
    fields: [
      { key: "aiId", label: "Nomero ya AI (AI ID)", type: "text", section: "AI", readOnly: true },
      { key: "heatObservedDate", label: "Itariki ubushyuhe bwabonetse", type: "date", section: "Heat" },
      { key: "heatTime", label: "Isaha ubushyuhe bwabonetse", type: "time", section: "Heat" },
      { key: "heatType", label: "Ubwoko bw'ubushyuhe", type: "select", options: ["Kamere (Natural)", "Byatewe (Induced)"], required: true, section: "Heat" },
      { key: "heatSigns", label: "Ibimenyetso by'ubushyuhe", type: "multiselect", options: ["Gutera hejuru", "Kubyimba imyanya", "Amazi atemba", "Guhora ivuga", "Kugabanya amata"], section: "Heat" },
      { key: "aiTime", label: "Isaha yo gutera intanga", type: "time", required: true, section: "AI" },
      { key: "aiSecondaryCenter", label: "AI secondary center", type: "text", section: "AI" },
      { key: "inseminator", label: "Uwateye intanga (Inseminator)", type: "text", required: true, section: "AI" },
      { key: "bull", label: "Bull ID / Amasohoro", type: "text", required: true, section: "Bull/Semen" },
      { key: "bullName", label: "Izina rya Bull", type: "text", section: "Bull/Semen" },
      { key: "bullRegNo", label: "Bull registration no.", type: "text", section: "Bull/Semen" },
      { key: "bullBreed", label: "Ubwoko bwa Bull (Breed)", type: "text", required: true, section: "Bull/Semen" },
      { key: "bullIntlCode", label: "International code", type: "text", section: "Bull/Semen" },
      { key: "aicNumber", label: "A.I.C. no.", type: "text", section: "Bull/Semen" },
      { key: "batchNumber", label: "Batch / Straw number", type: "text", required: true, section: "Bull/Semen" },
      { key: "semenFreezeDate", label: "Itariki intanga yabikiwe", type: "date", section: "Bull/Semen" },
      { key: "semenSource", label: "Aho intanga zavuye", type: "text", section: "Bull/Semen" },
      { key: "cervixPenetration", label: "Cervix penetration", type: "select", options: ["Byoroshye (Easy)", "Bigoye (Difficult)"], section: "Observations" },
      { key: "mucusStatus", label: "Mucus", type: "select", options: ["Ibisanzwe (Flow)", "Nta bimyira (Absence)", "Byanduye (Purulent)"], section: "Observations" },
      { key: "cervixOpened", label: "Cervix opened", type: "bool", section: "Observations" },
      { key: "previousAbortion", label: "Yigeze gukuramo (Abortion history)", type: "bool", section: "Observations" },
      { key: "uterusCondition", label: "Imiterere ya nyababyeyi", type: "select", options: ["Nziza", "Yanduye (Metritis)", "Ntibizwi"], section: "Observations" },
      { key: "observations", label: "Ibindi wabonye", type: "textarea", section: "Observations" },
      { key: "semenPrice", label: "Igiciro cy'intanga (RWF)", type: "number", section: "Costs" },
      { key: "servicePrice", label: "Igiciro cya serivisi (RWF)", type: "number", section: "Costs" },
      { key: "paymentStatus", label: "Uko yishyuye", type: "select", options: ["Yishyuye", "Ntiyishyuye", "Igice"], section: "Costs" },
    ],
  },

  /* ---------------- Section 18 — PD ---------------- */
  "PD": {
    label: "Gupima ko inka ihaka (Pregnancy Diagnosis)",
    prefix: "PD",
    collection: "pdRecords",
    level: "animal",
    phase: 1,
    evidenceRequired: false,
    specialized: true,
    fields: [
      { key: "pdId", label: "Nomero y'ipima (PD ID)", type: "text", section: "PD", readOnly: true },
      { key: "aiId", label: "AI Attempt (Link)", type: "ai_link", required: true, section: "Link" },
      { key: "method", label: "Uburyo (PD method)", type: "select", options: ["Ultrasound", "Palpation", "Blood Test"], required: true, section: "PD" },
      { key: "result", label: "Igisubizo", type: "select", options: ["Pregnant", "Not pregnant", "Inconclusive"], required: true, section: "PD" },
      { key: "pregnancyAge", label: "Ibyumweru inda imaze (weeks)", type: "number", dependsOn: { key: "result", value: "Pregnant" }, section: "PD" },
      { key: "fetalViability", label: "Uko umwana ahagaze", type: "select", options: ["Muzima (Viable)", "Yapfuye (Non-viable)", "Ntibizwi"], dependsOn: { key: "result", value: "Pregnant" }, section: "PD" },
      { key: "expectedCalvingDate", label: "Itariki yitezwe yo kubyara", type: "date", help: "Ibarwa: AI date + gestation", dependsOn: { key: "result", value: "Pregnant" }, section: "PD" },
      { key: "ovaryCondition", label: "Imiterere y'intanga (Ovary)", type: "select", options: ["Bisanzwe", "Cyst", "Inactive", "Ntibizwi"], dependsOn: { key: "result", value: "Not pregnant" }, section: "Findings" },
      { key: "findings", label: "Ibyagaragaye (Clinical notes)", type: "textarea", section: "Findings" },
      { key: "recommendation", label: "Icyakorwa (Recommendation)", type: "select", options: ["Gukurikirana inda", "Gusubiramo AI", "Kuvura nyababyeyi", "Kongera gupima", "Ikindi"], section: "Follow-up" },
      { key: "nextCheckDate", label: "Itariki yo kongera gupima", type: "date", section: "Follow-up" },
    ],
  },

  /* ---------------- Section 19 — Calving ---------------- */
  "Calving": {
    label: "Kubyara (Calving)",
    prefix: "CV",
    collection: "calvingRecords",
    level: "animal",
    phase: 1,
    evidenceRequired: false,
    specialized: true,
    fields: [
      { key: "calvingId", label: "Nomero yo kubyara (Calving ID)", type: "text", section: "Calving", readOnly: true },
      { key: "aiId", label: "AI Attempt (Link)", type: "ai_link", required: true, section: "Link" },
      { key: "expectedDate", label: "Itariki yari yitezwe", type: "date", section: "Link" },
      { key: "calvingType", label: "Ubwoko bwo kubyara", type: "select", options: ["Bisanzwe (Normal)", "Byafashijwe (Assisted)", "Kubagwa (Caesarean)", "Embryotomy"], required: true, section: "Calving" },
      { key: "calvingDifficulty", label: "Urugero rw'ingorane (1–4)", type: "select", options: ["1 — Nta ngorane", "2 — Gufasha gake", "3 — Gufasha cyane", "4 — Kubagwa"], section: "Calving" },
      { key: "outcome", label: "Iherezo", type: "select", options: ["Byagenze neza", "Inyana yapfuye ivuka (Stillbirth)", "Yakuyemo (Abortion)", "Nyina yapfuye", "Ibindi bibazo"], required: true, section: "Calving" },
      { key: "calfCount", label: "Umubare w'inyana zavutse", type: "number", required: true, section: "Calving" },
      { key: "calvesAlive", label: "Inyana zavutse ari nzima", type: "number", section: "Calving" },
      { key: "calvesDead", label: "Inyana zapfuye", type: "number", section: "Calving" },
      { key: "placentaExpelled", label: "Ingobyi yavuyemo?", type: "bool", section: "Dam" },
      { key: "retainedPlacentaTreated", label: "Yavuwe ingobyi yabuze gusohoka?", type: "bool", dependsOn: { key: "placentaExpelled", value: false }, section: "Dam" },
      { key: "damCondition", label: "Uko nyina ameze", type: "select", options: ["Nziza (Healthy)", "Irarwaye", "Yarapfuye"], required: true, section: "Dam" },
      { key: "milkStartDate", label: "Itariki yatangiye gukamwa", type: "date", section: "Dam" },
      { key: "observations", label: "Ibindi wabonye", type: "textarea", section: "Observations" },
    ],
  },

  /* ---------------- Section 20 — Calf registration ---------------- */
  "Calf Registration": {
    label: "Kwandikisha inyana (Calf registration)",
    prefix: "CR",
    collection: "calves",
    level: "animal",
    phase: 1,
    evidenceRequired: true,
    specialized: true,
    fields: [
      { key: "registrationId", label: "Nomero yo kwandikisha (Reg ID)", type: "text", section: "Identity", readOnly: true },
      { key: "calvingId", label: "Calving Event (Link)", type: "calving_link", required: true, section: "Link" },
      { key: "certificateNumber", label: "Nomero y'icyemezo (Certificate no.)", type: "text", section: "Certificate" },
      { key: "previousAiCertificateNo", label: "Nomero y'icyemezo cya AI", type: "text", section: "Certificate" },
      { key: "earTag", label: "Ear tag y'inyana", type: "text", required: true, section: "Identity" },
      { key: "name", label: "Izina ry'inyana", type: "text", required: true, section: "Identity" },
      { key: "sex", label: "Igitsina", type: "select", options: ["F", "M"], required: true, section: "Identity" },
      { key: "dob", label: "Itariki y'amavuko", type: "date", required: true, section: "Birth" },
      { key: "birthWeight", label: "Ibiro yavukanye (kg)", type: "number", section: "Birth" },
      { key: "birthCondition", label: "Uko yavutse imeze", type: "select", options: ["Nzima (Healthy)", "Intege nke (Weak)", "Yapfuye (Dead)"], required: true, section: "Birth" },
      { key: "coatColor", label: "Ibara (Coat color)", type: "text", section: "Birth" },
      { key: "breed", label: "Ubwoko (Breed)", type: "text", required: true, section: "Breed" },
      { key: "breedPct", label: "Ijanisha ry'irondo (%)", type: "text", section: "Breed" },
      { key: "sireName", label: "Izina rya se (Sire)", type: "text", section: "Father" },
      { key: "sireBreed", label: "Ubwoko bwa se", type: "text", section: "Father" },
      { key: "sireEarTag", label: "Ear tag / ID ya se", type: "text", section: "Father" },
      { key: "damName", label: "Izina rya nyina (Dam)", type: "text", section: "Mother" },
      { key: "damBreed", label: "Ubwoko bwa nyina", type: "text", section: "Mother" },
      { key: "damEarTag", label: "Ear tag ya nyina", type: "text", section: "Mother" },
      { key: "colostrumGiven", label: "Yahawe amata ya mbere (Colostrum)?", type: "bool", section: "Care" },
      { key: "navelTreated", label: "Umukondo wavuwe?", type: "bool", section: "Care" },
      { key: "observation", label: "Icyitonderwa", type: "textarea", section: "Observation" },
    ],
  },

  /* ---------------- Section 22 — Embryo transfer ---------------- */
  "ET": {
    label: "Embryo Transfer (ET)",
    prefix: "ET",
    collection: "et_records",
    level: "animal",
    phase: 2,
    evidenceRequired: true,
    fields: [
      { key: "etId", label: "ET ID", type: "text", section: "ET", readOnly: true },
      { key: "donorAnimalId", label: "Itungo ryatanze (Donor)", type: "animal_link", section: "ET" },
      { key: "donorInfo", label: "Amakuru ku donor (niba atari muri sisitemu)", type: "text", section: "ET" },
      { key: "embryoId", label: "Embryo ID", type: "text", required: true, section: "Embryo" },
      { key: "embryoType", label: "Ubwoko", type: "select", options: ["Fresh", "Frozen"], required: true, section: "Embryo" },
      { key: "embryoBreed", label: "Ubwoko bw'irondo", type: "text", section: "Embryo" },
      { key: "embryoGrade", label: "Embryo grade", type: "select", options: ["Grade 1", "Grade 2", "Grade 3"], section: "Embryo" },
      { key: "team", label: "Itsinda ryakoze ET", type: "text", required: true, section: "Team" },
      { key: "synchronizationProtocol", label: "Protocol ya synchronisation", type: "text", section: "Team" },
      { key: "outcome", label: "Iherezo", type: "select", options: ["Byakunze", "Ntibyakunze", "Bitegerejwe"], section: "Outcome" },
      { key: "followUpDate", label: "Itariki yo gukurikirana (PD)", type: "date", section: "Outcome" },
    ],
  },

  /* ---------------- Section 22 — Breeding selection ---------------- */
  "Breeding Selection": {
    label: "Guhitamo amatungo yororwa (Breeding selection)",
    prefix: "BS",
    collection: "breeding_selection",
    level: "animal",
    phase: 2,
    evidenceRequired: false,
    fields: [
      { key: "selectionId", label: "Nomero yo guhitamo (Selection ID)", type: "text", section: "Selection", readOnly: true },
      { key: "selectionDate", label: "Itariki ryahitiwemo", type: "date", required: true, section: "Selection" },
      { key: "breed", label: "Ubwoko (Breed)", type: "text", required: true, section: "Selection" },
      { key: "pedigreeKnown", label: "Amateka y'ababyeyi arazwi?", type: "bool", section: "Pedigree" },
      { key: "milkYield", label: "Amata ku munsi (litres)", type: "number", section: "Performance" },
      { key: "calvingInterval", label: "Iminsi hagati yo kubyara", type: "number", section: "Performance" },
      { key: "performanceNotes", label: "Ibindi bipimo", type: "textarea", section: "Performance" },
      { key: "selectionCriteria", label: "Ibyashingiweho", type: "multiselect", options: ["Amata", "Inyama", "Amateka y'ababyeyi", "Imiterere y'umubiri", "Kwihanganira indwara", "Ikindi"], required: true, section: "Criteria" },
      { key: "decision", label: "Icyemezo", type: "select", options: ["Ryemewe (Selected)", "Ryanzwe (Rejected)", "Ku buryo bugengwa (Conditional)"], required: true, section: "Decision" },
      { key: "approver", label: "Uwemeje", type: "text", section: "Decision" },
    ],
  },

  /* ---------------- Section 23 — Product / meat inspection ---------------- */
  "Inspection": {
    label: "Igenzura ry'ibikomoka ku matungo (Product inspection)",
    prefix: "IS",
    collection: "inspections",
    level: "facility",
    phase: 3,
    evidenceRequired: true,
    fields: [
      { key: "inspectionId", label: "Nomero y'igenzura", type: "text", section: "Inspection", readOnly: true },
      { key: "inspectionType", label: "Ubwoko bw'igenzura", type: "select", options: INSPECTION_TYPES, required: true, section: "Inspection" },
      { key: "inspectionTime", label: "Isaha ryabereyeho", type: "time", section: "Inspection" },
      { key: "facilityName", label: "Izina ry'ikigo/isoko", type: "text", required: true, section: "Facility" },
      { key: "facilityType", label: "Ubwoko bw'ikigo", type: "select", options: FACILITY_TYPES, required: true, section: "Facility" },
      { key: "facilityLicense", label: "Uruhushya rw'ikigo", type: "text", section: "Facility" },
      { key: "quantity", label: "Ingano", type: "number", required: true, section: "Quantity" },
      { key: "quantityUnit", label: "Igipimo", type: "select", options: ["Kg", "Litres", "Ibice (Units)", "Imitwe (Heads)"], required: true, section: "Quantity" },
      { key: "antemortemDone", label: "Ante-mortem yakozwe?", type: "bool", section: "Findings" },
      { key: "postmortemFindings", label: "Ibyagaragaye (Post-mortem)", type: "textarea", section: "Findings" },
      { key: "result", label: "Igisubizo", type: "select", options: INSPECTION_RESULTS, required: true, section: "Result" },
      { key: "condemnedQuantity", label: "Ingano yanzwe", type: "number", section: "Result" },
      { key: "condemnationReason", label: "Impamvu yo kwangwa", type: "textarea", dependsOn: { key: "result", value: "Fail (Byanzwe)" }, section: "Result" },
      { key: "certificateNumber", label: "Nomero y'icyemezo cya veterinaire", type: "text", required: true, section: "Certificate" },
      { key: "imihigoRef", label: "Imihigo indicator reference", type: "text", section: "Imihigo" },
    ],
  },

  /* ---------------- Section 24 — Pharmacy inspection ---------------- */
  "Pharmacy Inspection": {
    label: "Igenzura rya farumasi y'amatungo",
    prefix: "PI",
    collection: "pharmacy_inspections",
    level: "facility",
    phase: 3,
    evidenceRequired: true,
    fields: [
      { key: "inspectionId", label: "Nomero y'igenzura (Inspection ID)", type: "text", section: "Premises", readOnly: true },
      { key: "premisesName", label: "Izina rya farumasi", type: "text", required: true, section: "Premises" },
      { key: "premisesLicenseNo", label: "Nomero y'uruhushya", type: "text", required: true, section: "Premises" },
      { key: "responsiblePerson", label: "Ushinzwe farumasi", type: "text", section: "Premises" },
      { key: "checklist", label: "Checklist yagenzuwe", type: "multiselect", options: PHARMACY_CHECKLIST, required: true, section: "Checklist" },
      { key: "productsChecked", label: "Umubare w'imiti yagenzuwe", type: "number", section: "Products" },
      { key: "expiredProducts", label: "Imiti irengeje igihe", type: "number", section: "Products" },
      { key: "unauthorizedProducts", label: "Imiti itemewe", type: "number", section: "Products" },
      { key: "findings", label: "Ibyagaragaye", type: "textarea", required: true, section: "Findings" },
      { key: "result", label: "Icyemezo", type: "select", options: ["Yubahiriza (Compliant)", "Amakosa mato (Minor)", "Amakosa akomeye (Major)", "Yafunzwe (Closed)"], required: true, section: "Result" },
      { key: "correctiveAction", label: "Igikosorwa (Corrective action)", type: "textarea", section: "Corrective" },
      { key: "correctionDeadline", label: "Itariki ntarengwa yo gukosora", type: "date", section: "Corrective" },
      { key: "followUpDate", label: "Itariki yo gusubira", type: "date", section: "Follow-up" },
    ],
  },

  /* ---------------- Section 24 — Certificate issuance ---------------- */
  "Certificate": {
    label: "Gutanga icyemezo (Certificate issuance)",
    prefix: "CT",
    collection: "certificates",
    level: "farmer",
    phase: 3,
    evidenceRequired: true,
    fields: [
      { key: "certificateId", label: "Nomero ya serivisi (Certificate ID)", type: "text", section: "Certificate", readOnly: true },
      { key: "certificateType", label: "Ubwoko bw'icyemezo", type: "select", options: CERTIFICATE_TYPES, required: true, section: "Certificate" },
      { key: "certificateNumber", label: "Nomero y'icyemezo", type: "text", required: true, section: "Certificate" },
      { key: "linkedSubject", label: "Itungo/ibikomoka bifitanye isano", type: "text", section: "Certificate" },
      { key: "holderName", label: "Uwacyahawe (Holder)", type: "text", required: true, section: "Holder" },
      { key: "holderId", label: "Indangamuntu/Nomero y'ubucuruzi", type: "text", section: "Holder" },
      { key: "issueDate", label: "Itariki cyatangiweho", type: "date", required: true, section: "Validity" },
      { key: "validUntil", label: "Itariki kizarangiriraho", type: "date", required: true, section: "Validity" },
      { key: "purpose", label: "Icyo kigenewe", type: "text", section: "Validity" },
      { key: "destination", label: "Aho bijya (Destination)", type: "text", section: "Validity" },
    ],
  },

  /* ---------------- Ikindi ---------------- */
  "Ikindi": {
    label: "Ikindi (Other service)",
    prefix: "OT",
    collection: "services",
    level: "animal",
    phase: 1,
    evidenceRequired: false,
    fields: [
      { key: "serviceId", label: "Nomero ya serivisi (Service ID)", type: "text", section: "Service", readOnly: true },
      { key: "customName", label: "Izina rya serivisi", type: "text", required: true, section: "Service" },
      { key: "description", label: "Ibisobanuro birambuye", type: "textarea", required: true, section: "Service" },
      { key: "followUpDate", label: "Itariki yo gukurikirana", type: "date", section: "Follow-up" },
    ],
  },
};

export const STANDARD_SERVICE_TYPE_KEYS = Object.keys(SERVICE_TYPES);

// Uko serivisi zitondekanya muri form (Section 5)
export const SERVICE_GROUPS = [
  { group: "Kuvura no gukingira", types: ["Kuvura", "Gukingira", "Deworming", "Procedure"] },
  { group: "Kworora (Reproduction)", types: ["AI", "PD", "Calving", "Calf Registration", "ET", "Breeding Selection"] },
  { group: "Indwara na laboratoire", types: ["Surveillance", "Laboratory", "Autopsy"] },
  { group: "Igenzura n'ibyemezo", types: ["Inspection", "Pharmacy Inspection", "Certificate"] },
  { group: "Ibindi", types: ["Advisory", "Insurance", "Ikindi"] },
];

export const serviceLevel = (type) => SERVICE_TYPES[type]?.level || "animal";
export const serviceCollection = (type) => SERVICE_TYPES[type]?.collection || "services";
export const isEvidenceRequired = (type) => !!SERVICE_TYPES[type]?.evidenceRequired;
export const fieldsForType = (type) => SERVICE_TYPES[type]?.fields || [];
export const sectionsForType = (type) => {
  const seen = [];
  fieldsForType(type).forEach((f) => { const s = f.section || "Amakuru"; if (!seen.includes(s)) seen.push(s); });
  return seen;
};

export const isViewOnlyRole = (role) => ["DARO", "ADMIN"].includes(role);

export const NAV = [
  { key: "home", label: "Ahabanza", icon: "🏠", primary: true },
  { key: "farmers", label: "Aborozi", icon: "👥", primary: true },
  { key: "animals", label: "Amatungo", icon: "🐄", primary: true },
  { key: "reproduction", label: "Reproduction", icon: "🤰", primary: true },
  { key: "services", label: "Serivisi", icon: "📋" },
  { key: "tasks", label: "Imirimo", icon: "✅" },
  { key: "reports", label: "Raporo", icon: "📊" },
  { key: "corrective_actions", label: "Ibikosorwa", icon: "🛠️" },
  { key: "protocol", label: "Protocol", icon: "⚖️" },
  { key: "accounts", label: "Konti", icon: "⚙️" },
];

export const today = () => new Date().toISOString().slice(0, 10);

// Helper functions for UI display
export const practitionerLine = (name) => {
  const p = practitionerByName(name);
  return p.license ? `${p.name} (${p.license})` : p.name;
};

// VSM Zones - mapping sectors to responsible VSM companies
export const ZONES = {
  "Zone 1": ["Busogo", "Gataraga", "Cyuve", "Gacaca", "Kinigi", "Muhoza", "Musanze", "Nyange", "Shingiro"],
  "Zone 2": ["Gashaki", "Kimonyi", "Muko", "Nkotsi", "Remera", "Rwaza"]
};

export const zoneForSector = (sector) => {
  for (const [zone, sectors] of Object.entries(ZONES)) {
    if (sectors.includes(sector)) return zone;
  }
  return "Nta Zone yateganyijwe";
};

export const ALL_SECTORS = Object.keys(DISTRICTS).flatMap(d => Object.keys(DISTRICTS[d]));

/* =====================================================================
   VETLINK — Ifishi yo Kwandikisha Amatungo (registration schema)
   Ikomoka kuri: VETLINK_Amafishi_yo_Kwandikisha_Amatungo.xlsx
                 + vetlink_registration_schema.json

   Field types:
     text · number · date · select · multi · bool · microchip (15 digits) · gps · photo
   `required: true`  => "Itegetswe: Yego" (igomba kuzuzwa mbere yo kubika)
   `key`             => izina ry'umurima muri schema ya JSON (details.<key>)
   ===================================================================== */

/* ---------- Imirima rusange (ku bwoko bwose) ---------- */
// Nyir'itungo (amazina, NID, telefone, igitsina, aho atuye) afatwa ku mworozi
// wahiswemo muri app (collection "farmers"), ntiyongera kwandikwa.
export const REG_ORIGIN = ["Ryavukiye mu rugo", "Ryaguzwe", "Girinka", "Impano", "Ryatumijwe hanze"];
export const REG_PURPOSE = ["Amata", "Inyama", "Amagi", "Ubworozi", "Ubuhinzi", "Kurinda", "Indi"];
export const REG_STATUS = ["Rirakiriho", "Ryagurishijwe", "Ryapfuye", "Ryimuriwe"];

// Guhuza imiterere ya ifishi n'iya app isanzwe (ANIMAL_STATUS muri data.js)
export const REG_STATUS_TO_LEGACY = {
  Rirakiriho: "Muzima (Alive)",
  Ryagurishijwe: "Yagurishijwe (Sold)",
  Ryapfuye: "Yapfuye (Dead)",
  Ryimuriwe: "Yimuwe (Transferred)",
};

const ASF = ["Yuzuye", "Igice", "Nta yo"];
const HOUSING_SMALL = ["Ikiraro", "Ihambiriye", "Irishye"];
const SEX_SHEEP_GOAT = ["Isekurume", "Inyagazi"];

/* ---------- Imirima yihariye ya buri bwoko ---------- */
export const REG_SPECIES = {
  Inka: {
    mode: "single",
    label: "Itungo rimwe",
    fields: [
      { key: "ear_tag", label: "Numero y'ikarita y'ugutwi (ear tag)", type: "text", required: true, unique: true, hint: "Igomba kuba yihariye (unique)" },
      { key: "name", label: "Izina ry'inka", type: "text", hint: "Urugero: Inyambo" },
      { key: "birth_date", label: "Itariki y'amavuko (cyangwa imyaka)", type: "date", required: true },
      { key: "sex", label: "Igitsina", type: "select", required: true, options: ["Ikimasa", "Inyana", "Ishashi", "Ikimasa gikuze", "Inka"] },
      { key: "breed", label: "Ubwoko", type: "select", required: true, options: ["Inyambo", "Ankole", "Friesian", "Jersey", "Gakondo", "Zivanze (crossbreed)", "Ubundi"] },
      { key: "color", label: "Ibara n'ibimenyetso", type: "text", required: true },
      { key: "weight", label: "Ibiro / ubunini (kg)", type: "number" },
      { key: "milk_per_day", label: "Amata ku munsi (litiro)", type: "number", hint: "Ku nka zikamwa" },
      { key: "repro_status", label: "Imiterere y'ubworozi", type: "select", options: ["Ntiyaterwa", "Yaterewe intanga", "Irabyaye", "Irarera", "Irahaze"] },
      { key: "last_ai_date", label: "Itariki yo gutera intanga bwa nyuma (AI)", type: "date" },
      { key: "bull_ai", label: "Ikimasa/intanga zakoreshejwe", type: "text" },
      { key: "calving_date", label: "Itariki yo kubyara", type: "date" },
      { key: "vacc_fmd", label: "Urukingo rw'Uburondwe (FMD) - itariki", type: "date" },
      { key: "vacc_lsd", label: "Urukingo rw'Ibibyimba by'uruhu (LSD) - itariki", type: "date" },
      { key: "vacc_brucella", label: "Urukingo/ikizamini cya Brucellosis (Amakore) - itariki", type: "date" },
      { key: "vacc_anthrax", label: "Urukingo rwa Anthrax - itariki", type: "date" },
      { key: "deworm_date", label: "Itariki yo kuvura inzoka", type: "date" },
      { key: "movement_permit", label: "Uruhushya rwo kwimura itungo (nomero)", type: "text", hint: "Iyo ryimuwe" },
      { key: "girinka", label: "Ryatanzwe muri Girinka?", type: "bool" },
      { key: "insured", label: "Iri mu bwishingizi?", type: "bool", required: true, hint: "Yego → imirima y'ubwishingizi n'iya microchip iba itegetswe" },
    ],
    // Yemezwa gusa iyo details.insured === true
    insurance: {
      title: "MICROCHIP N'UBWISHINGIZI",
      fields: [
        { key: "microchip_no", label: "Numero ya microchip (digits 15, ISO 11784/11785)", type: "microchip", required: true, unique: true, hint: "Isomwa na scanner; igomba kuba yihariye" },
        { key: "chip_site", label: "Aho microchip yatewe", type: "select", required: true, options: ["Ugutwi kw'ibumoso", "Ijosi (ibumoso)"] },
        { key: "chip_date", label: "Itariki yatewe", type: "date", required: true },
        { key: "chip_by", label: "Uwateye microchip", type: "text", required: true, hint: "Veterineri/SARO" },
        { key: "insurer", label: "Ikigo cy'ubwishingizi", type: "text", required: true },
        { key: "policy_no", label: "Numero ya polisi", type: "text", required: true },
        { key: "insured_value", label: "Agaciro k'itungo ryishingiwe (RWF)", type: "number", required: true },
        { key: "policy_start", label: "Itariki ubwishingizi butangiriyeho", type: "date", required: true },
        { key: "policy_end", label: "Itariki burangiriraho", type: "date", required: true },
        { key: "photo_left", label: "Ifoto: urubavu rw'ibumoso", type: "photo", required: true },
        { key: "photo_right", label: "Ifoto: urubavu rw'iburyo", type: "photo", required: true },
        { key: "photo_front", label: "Ifoto: imbere (mu maso)", type: "photo", required: true },
      ],
    },
  },

  Ihene: {
    mode: "single",
    label: "Itungo rimwe",
    fields: [
      { key: "ear_tag", label: "Numero y'ikarita y'ugutwi", type: "text", required: true, unique: true },
      { key: "breed", label: "Ubwoko", type: "select", required: true, options: ["Galla", "Boer", "Gakondo", "Zivanze"] },
      { key: "sex", label: "Igitsina", type: "select", required: true, options: SEX_SHEEP_GOAT },
      { key: "birth_date", label: "Itariki y'amavuko (cyangwa imyaka)", type: "date", required: true },
      { key: "color", label: "Ibara", type: "text" },
      { key: "flock_size", label: "Ingano y'umukumbi wose", type: "number", required: true },
      { key: "pregnant", label: "Irahaze?", type: "bool" },
      { key: "kids_born", label: "Umubare w'abana yabyaye", type: "number" },
      { key: "vacc_ppr", label: "Urukingo rwa PPR - itariki", type: "date" },
      { key: "deworm_date", label: "Itariki yo kuvura inzoka", type: "date" },
      { key: "housing", label: "Aho iba", type: "select", options: HOUSING_SMALL },
    ],
  },

  Intama: {
    mode: "single",
    label: "Itungo rimwe",
    fields: [
      { key: "ear_tag", label: "Numero y'ikarita y'ugutwi", type: "text", required: true, unique: true },
      { key: "breed", label: "Ubwoko", type: "select", required: true, options: ["Gakondo", "Zivanze", "Ubundi"] },
      { key: "sex", label: "Igitsina", type: "select", required: true, options: SEX_SHEEP_GOAT },
      { key: "birth_date", label: "Itariki y'amavuko (cyangwa imyaka)", type: "date", required: true },
      { key: "color", label: "Ibara", type: "text" },
      { key: "flock_size", label: "Ingano y'umukumbi wose", type: "number", required: true },
      { key: "pregnant", label: "Irahaze?", type: "bool" },
      { key: "vacc_ppr", label: "Urukingo rwa PPR - itariki", type: "date" },
      { key: "deworm_date", label: "Itariki yo kuvura inzoka", type: "date" },
      { key: "housing", label: "Aho iba", type: "select", options: HOUSING_SMALL },
    ],
  },

  Ingurube: {
    mode: "single",
    label: "Itungo rimwe (cyangwa itsinda ku zibyibushywa)",
    fields: [
      { key: "ear_tag", label: "Numero y'ikarita y'ugutwi", type: "text", required: true, unique: true },
      { key: "breed", label: "Ubwoko", type: "select", required: true, options: ["Large White", "Landrace", "Gakondo", "Zivanze"] },
      { key: "sex", label: "Igitsina", type: "select", required: true, options: SEX_SHEEP_GOAT },
      { key: "birth_date", label: "Itariki y'amavuko (cyangwa imyaka)", type: "date", required: true },
      { key: "production", label: "Icyiciro cy'umusaruro", type: "select", required: true, options: ["Kubyaza", "Konsa", "Kubyibuha", "Ikimasa (boar)"] },
      { key: "farrow_date", label: "Itariki yo kubyara bwa nyuma", type: "date" },
      { key: "piglets", label: "Umubare w'ibyana", type: "number" },
      { key: "herd_size", label: "Ingano y'ingurube zose mu rugo", type: "number", required: true },
      { key: "feed", label: "Ibiribwa bikoreshwa", type: "select", options: ["Ibiryo by'inganda", "Ibisigazwa", "Ibyatsi", "Bivanze"] },
      { key: "asf_biosec", label: "Biosecurity ya ASF (uruzitiro, ubwiherero bw'inkweto, kutarya ibisigazwa bibisi)", type: "select", required: true, options: ASF },
      { key: "pig_source", label: "Aho zaturutse (kugira ngo zikurikiranwe)", type: "text", required: true },
      { key: "pen", label: "Ikiraro gifunze?", type: "bool", required: true },
    ],
  },

  Inkoko: {
    mode: "group",
    label: "Itsinda (umukumbi/inzu)",
    fields: [
      { key: "house_id", label: "Nomero/izina ry'inzu y'inkoko", type: "text", required: true, hint: "Urugero: Inzu 1" },
      { key: "type", label: "Ubwoko bw'inkoko", type: "select", required: true, options: ["Zitera amagi (layers)", "Zibyibushye (broilers)", "Kuroiler", "Gakondo", "Izindi"] },
      { key: "count", label: "Umubare w'inkoko ziriho", type: "number", required: true },
      { key: "capacity", label: "Ingano y'inzu (umubare ishobora kwakira)", type: "number", required: true },
      { key: "placement_date", label: "Itariki zashyiriweho (day-old)", type: "date", required: true },
      { key: "hatchery", label: "Aho ibyana byaguzwe (hatchery)", type: "text", required: true },
      { key: "age_weeks", label: "Imyaka y'inkoko (ibyumweru)", type: "number", required: true },
      { key: "eggs_day", label: "Amagi ku munsi", type: "number", hint: "Ku zitera amagi" },
      { key: "vacc_nd", label: "Urukingo rwa Newcastle - itariki", type: "date" },
      { key: "vacc_gumboro", label: "Urukingo rwa Gumboro - itariki", type: "date" },
      { key: "vacc_marek", label: "Urukingo rwa Marek - itariki", type: "date" },
      { key: "vacc_pox", label: "Urukingo rw'ibicurane/fowl pox - itariki", type: "date" },
      { key: "mortality", label: "Impfu mu kwezi", type: "number" },
      { key: "biosecurity", label: "Biosecurity (inkweto, uruzitiro, kwirinda abashyitsi)", type: "select", required: true, options: ASF },
    ],
  },

  "Imbwa/Injangwe": {
    mode: "single",
    label: "Itungo rimwe",
    fields: [
      { key: "species", label: "Imbwa cyangwa Injangwe", type: "select", required: true, options: ["Imbwa", "Injangwe"] },
      { key: "name", label: "Izina", type: "text", required: true },
      { key: "breed", label: "Ubwoko", type: "text" },
      { key: "sex", label: "Igitsina", type: "select", required: true, options: ["Gabo", "Gore"] },
      { key: "birth_date", label: "Itariki y'amavuko (cyangwa imyaka)", type: "date", required: true },
      { key: "color", label: "Ibara n'ibimenyetso", type: "text", required: true },
      { key: "vacc_rabies", label: "Urukingo rw'ibisazi (rabies) - itariki", type: "date", required: true },
      { key: "rabies_cert", label: "Numero y'icyemezo cy'urukingo", type: "text", required: true },
      { key: "rabies_next", label: "Itariki y'urukingo rutaha", type: "date" },
      { key: "sterilized", label: "Yabazwe (sterilization)?", type: "bool" },
      { key: "microchip_no", label: "Numero ya microchip (niba ihari)", type: "microchip", unique: true, hint: "Ntibitegetswe" },
      { key: "role", label: "Umumaro", type: "select", required: true, options: ["Kurinda", "Mu rugo", "Guhiga", "Kuragira"] },
    ],
  },

  Ifarashi: {
    mode: "single",
    label: "Itungo rimwe",
    fields: [
      { key: "name", label: "Izina", type: "text", required: true },
      { key: "microchip_no", label: "Numero ya microchip", type: "microchip", unique: true },
      { key: "breed", label: "Ubwoko", type: "text" },
      { key: "sex", label: "Igitsina", type: "select", required: true, options: ["Isekurume", "Inyagazi", "Yabazwe"] },
      { key: "birth_date", label: "Itariki y'amavuko (cyangwa imyaka)", type: "date", required: true },
      { key: "color", label: "Ibara n'ibimenyetso (umweru ku mutwe/amaguru)", type: "text", required: true },
      { key: "role", label: "Umumaro", type: "select", required: true, options: ["Gutwara", "Siporo", "Ubukerarugendo", "Ubworozi"] },
      { key: "vacc_ahs", label: "Urukingo rwa African Horse Sickness - itariki", type: "date" },
      { key: "vacc_tetanus", label: "Urukingo rwa Tetanus - itariki", type: "date" },
    ],
  },

  Ubuki: {
    mode: "group",
    label: "Itsinda (aho inzuki ziri/imizinga)",
    fields: [
      { key: "apiary_name", label: "Izina ry'aho imizinga iri (apiary)", type: "text", required: true },
      { key: "apiary_gps", label: "GPS y'aho imizinga iri", type: "gps", required: true },
      { key: "hive_count", label: "Umubare w'imizinga yose", type: "number", required: true },
      { key: "hive_occupied", label: "Imizinga irimo inzuki", type: "number", required: true },
      { key: "hive_traditional", label: "Imizinga gakondo", type: "number" },
      { key: "hive_kenya", label: "Imizinga ya Kenya Top Bar", type: "number" },
      { key: "hive_langstroth", label: "Imizinga ya Langstroth", type: "number" },
      { key: "strength", label: "Imbaraga z'inzuki muri rusange", type: "select", options: ["Nke", "Iringaniye", "Nyinshi"] },
      { key: "honey_kg", label: "Umusaruro w'ubuki ku mwaka (kg)", type: "number" },
      { key: "pests", label: "Indwara/ibyonnyi byabonetse", type: "multi", options: ["Varroa", "American foulbrood", "Ibindi", "Nta"] },
      { key: "coop", label: "Koperative y'abafashi (niba ihari)", type: "text" },
    ],
  },

  Amafi: {
    mode: "group",
    label: "Itsinda (ibidendezi)",
    fields: [
      { key: "pond_count", label: "Umubare w'ibidendezi", type: "number", required: true },
      { key: "pond_area", label: "Ubunini bw'igidendezi (m²)", type: "number", required: true },
      { key: "water_source", label: "Aho amazi aturuka", type: "select", required: true, options: ["Umugezi", "Imvura", "Isoko", "Pompe"] },
      { key: "species", label: "Ubwoko bw'amafi", type: "multi", required: true, options: ["Tilapia", "Clarias (Silure)", "Ayandi"] },
      { key: "stock_date", label: "Itariki yo gushyiramo ibyana (fingerlings)", type: "date", required: true },
      { key: "stock_count", label: "Umubare w'ibyana byashyizwemo", type: "number", required: true },
      { key: "hatchery", label: "Aho ibyana byaguzwe (hatchery)", type: "text", required: true },
      { key: "feed", label: "Ibiryo bikoreshwa", type: "select", options: ["Iby'inganda", "Iby'iwacu", "Bivanze"] },
      { key: "harvest_kg", label: "Umusaruro (kg)", type: "number" },
      { key: "mortality", label: "Impfu", type: "number" },
    ],
  },

  Urukwavu: {
    mode: "single-or-group",
    label: "Itungo rimwe cyangwa itsinda",
    fields: [
      { key: "ear_tag", label: "Numero/ikimenyetso (niba ari rimwe)", type: "text", unique: true },
      { key: "breed", label: "Ubwoko", type: "select", required: true, options: ["California", "New Zealand White", "Gakondo", "Zivanze"] },
      { key: "sex", label: "Igitsina", type: "select", required: true, options: ["Gabo", "Gore"] },
      { key: "count", label: "Umubare (ku itsinda)", type: "number", required: true },
      { key: "birth_date", label: "Itariki y'amavuko (cyangwa imyaka)", type: "date" },
      { key: "housing", label: "Aho ziba", type: "select", options: ["Utuzu (hutches)", "Mu nzu", "Ahandi"] },
    ],
  },
};

export const REG_SPECIES_LIST = Object.keys(REG_SPECIES);

/* ---------- Gutegura amakuru ya "legacy" ----------
   Ibindi bice bya app (Repro, Services, Reports) bisoma: earTag, name, sex ("F"/"M"),
   dob, breed, color, weight, category. Iyi function ibikura ku mirima mishya,
   kugira ngo nta gice gisanzwe cya app gicika. */
const MALE = ["Ikimasa", "Ikimasa gikuze", "Isekurume", "Gabo", "Yabazwe"];
const FEMALE = ["Ishashi", "Inka", "Inyagazi", "Gore"];
const sexToLegacy = (s) => (MALE.includes(s) ? "M" : FEMALE.includes(s) ? "F" : "");

export function legacyFromRegistration(species, d, ins) {
  const num = (v) => (v === "" || v == null ? "" : String(v));
  switch (species) {
    case "Inka":
      return {
        earTag: d.ear_tag, name: d.name || d.ear_tag, dob: d.birth_date, sex: sexToLegacy(d.sex),
        breed: d.breed, color: d.color, weight: num(d.weight), category: d.sex || "",
      };
    case "Ihene":
    case "Intama":
    case "Ingurube":
      return { earTag: d.ear_tag, name: d.ear_tag, dob: d.birth_date, sex: sexToLegacy(d.sex), breed: d.breed, color: d.color || "" };
    case "Imbwa/Injangwe":
      return { earTag: d.microchip_no || "", name: d.name, dob: d.birth_date, sex: sexToLegacy(d.sex), breed: d.breed || "", color: d.color };
    case "Ifarashi":
      return { earTag: d.microchip_no || "", name: d.name, dob: d.birth_date, sex: sexToLegacy(d.sex), breed: d.breed || "", color: d.color };
    case "Inkoko":
      return { earTag: d.house_id, name: `Inzu ${String(d.house_id).replace(/^inzu\s*/i, "")}`, dob: d.placement_date, sex: "", breed: d.type, color: "" };
    case "Ubuki":
      return { earTag: d.apiary_name, name: d.apiary_name, dob: "", sex: "", breed: "", color: "" };
    case "Amafi":
      return { earTag: "", name: `Amafi (ibidendezi ${d.pond_count})`, dob: d.stock_date, sex: "", breed: (d.species || []).join(", "), color: "" };
    case "Urukwavu":
      return {
        earTag: d.ear_tag || "", name: d.ear_tag || `Urukwavu (${d.count})`, dob: d.birth_date || "",
        sex: sexToLegacy(d.sex), breed: d.breed, color: "",
      };
    default:
      return {};
  }
}

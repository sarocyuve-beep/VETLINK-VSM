import { PROTOCOL, practitionerByName, serviceDisplayLabel, isEvidenceRequired, pdWindowForMethod } from "./data";

export const addDays = (dateStr, n) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  d.setDate(d.getDate() + n);
  try {
    return d.toISOString().slice(0, 10);
  } catch (e) {
    return "";
  }
};
export const daysBetween = (a, b) => {
  if (!a || !b) return 0;
  const da = new Date(a);
  const db = new Date(b);
  if (isNaN(da.getTime()) || isNaN(db.getTime())) return 0;
  return Math.round((db - da) / 86400000);
};
export const today = () => new Date().toISOString().slice(0, 10);

/**
 * Generates a unique service ID with a prefix, timestamp, and random suffix.
 * Example: AI-123456789-ABCDE
 */
export const genServiceId = (prefix = "SVC") => {
  const now = new Date();
  const timeStr = now.getHours().toString().padStart(2, '0') +
                  now.getMinutes().toString().padStart(2, '0') +
                  now.getSeconds().toString().padStart(2, '0');
  const stamp = now.toISOString().slice(0, 10).replace(/-/g, '') + timeStr;
  const randomStr = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}-${stamp}-${randomStr}`;
};

/**
 * Uploads an image to Cloudinary (Section 31: Evidence & Kobo Integration).
 */
export async function uploadToCloudinary(imageUri) {
  const cloudName = "fphl122l";
  const uploadPreset = "vetlink_evidence";
  const apiUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

  const data = new FormData();
  data.append("file", {
    uri: imageUri,
    type: "image/jpeg",
    name: "upload.jpg",
  });
  data.append("upload_preset", uploadPreset);

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      body: data,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    const result = await response.json();
    if (result.error) throw new Error(result.error.message);
    return result.secure_url;
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    throw error;
  }
}

// Raporo y'Incamake y'Ukingira (Vaccination Synthesis Report)
export function buildVaccinationSynthesis({ services, farmers, animals }) {
  const groups = new Map();
  services
    .filter((s) => s.type === "Gukingira")
    .forEach((s) => {
      const animal = animals.find((a) => a.id === s.animalId);
      const farmer = farmers.find((f) => f.id === s.farmerId);
      if (!animal || !farmer) return;
      const vaccine = s.fields?.vaccineProduct || "Ntizwi";
      const key = `${farmer.id}|${vaccine}|${animal.species}`;
      if (!groups.has(key)) {
        groups.set(key, { farmer, vaccine, species: animal.species, count: 0, evidenceUrls: [], evidenceLabels: [] });
      }
      const g = groups.get(key);
      g.count += 1;
      (s.evidence || []).forEach(e => {
        const url = typeof e === 'string' ? e : e.url;
        const label = typeof e === 'string' ? "Evidence" : e.type;
        if (url && !g.evidenceUrls.includes(url)) {
          g.evidenceUrls.push(url);
          g.evidenceLabels.push(label);
        }
      });
    });
  return Array.from(groups.values())
    .sort((a, b) => (a.farmer.name || "").localeCompare(b.farmer.name || "") || (a.vaccine || "").localeCompare(b.vaccine || ""))
    .map((row, i) => ({
      n0: i + 1,
      name: row.farmer.name,
      gender: row.farmer.gender || "",
      nationalId: row.farmer.nationalId || "",
      district: row.farmer.district,
      sector: row.farmer.sector,
      cell: row.farmer.cell,
      village: row.farmer.village,
      vaccine: row.vaccine,
      species: row.species,
      count: row.count,
      phone: row.farmer.phone,
      farmerId: row.farmer.id,
      evidence: row.evidenceUrls.join(" | "),
      evidenceLabels: row.evidenceLabels.join(" | ")
    }));
}

// Section 35 — automatic alerts, computed live from current records
export function computeAlerts({ animals = [], aiRecords = [], pdRecords = [], calvingRecords = [], services = [] }) {
  const TODAY = today();
  const alerts = [];
  const nameOf = (id) => (animals.find((a) => a.id === id) || {}).name || id;

  aiRecords.forEach((ai) => {
    const pd = pdRecords.find((p) => p.aiId === ai.id);
    const age = daysBetween(ai.date, TODAY);

    if (!pd) {
      const w = pdWindowForMethod(ai.plannedPdMethod);
      if (age >= w.start && age <= w.end) {
        alerts.push({ id: `pd-due-${ai.id}`, kind: "PD due", detail: `${ai.animalId} · ${nameOf(ai.animalId)} — PD igomba gukorwa (iminsi ${age} kuva AI)`, severity: "accent", animalId: ai.animalId });
      } else if (age > PROTOCOL.pdWindowEndDays) {
        alerts.push({ id: `pd-overdue-${ai.id}`, kind: "PD overdue", detail: `${ai.animalId} · ${nameOf(ai.animalId)} — PD yarengeje igihe (iminsi ${age})`, severity: "danger", animalId: ai.animalId });
      }
      // Section 35 — garuka ku bushyuhe (heat return) iyo nta PD irakorwa
      if (age >= PROTOCOL.heatReturnMinDays && age <= PROTOCOL.heatReturnMaxDays) {
        alerts.push({ id: `heat-${ai.id}`, kind: "Heat return window", detail: `${ai.animalId} · ${nameOf(ai.animalId)} — reba niba yagarutse mu bushyuhe (iminsi ${age})`, severity: "accent", animalId: ai.animalId });
      }
    } else if (pd.result === "Pregnant") {
      const expected = pd.expectedCalvingDate || addDays(ai.date, PROTOCOL.gestationDays);
      const toGo = daysBetween(TODAY, expected);
      const calved = calvingRecords.find((c) => c.aiId === ai.id);
      if (!calved) {
        if (toGo < -PROTOCOL.calvingWindowMinus) {
          alerts.push({ id: `calv-overdue-${ai.id}`, kind: "Calving overdue", detail: `${ai.animalId} · ${nameOf(ai.animalId)} — byari byitezwe ${expected}`, severity: "danger", animalId: ai.animalId });
        } else if (toGo <= PROTOCOL.calvingAlertDays) {
          alerts.push({ id: `calv-soon-${ai.id}`, kind: "Calving approaching", detail: `${ai.animalId} · ${nameOf(ai.animalId)} — byitezwe ${expected}`, severity: "success", animalId: ai.animalId });
        }
      } else if (Number(calved.calfCount || 0) > (calved.calfIds?.length || 0)) {
        alerts.push({ id: `calf-missing-${calved.id}`, kind: "Missing calf registration", detail: `${calved.id} — inyana ${Number(calved.calfCount || 0) - (calved.calfIds?.length || 0)} zitarandikwa`, severity: "danger", animalId: ai.animalId });
      }
    } else if (pd.result === "Not pregnant" && !aiRecords.some((a) => a.animalId === ai.animalId && a.date > pd.date)) {
      alerts.push({ id: `repeat-ai-${ai.id}`, kind: "Gusubiramo AI", detail: `${ai.animalId} · ${nameOf(ai.animalId)} — ntiyatwite, itegereje AI nshya`, severity: "accent", animalId: ai.animalId });
    }
  });

  services.forEach((s) => {
    // Evidence isabwa gusa kuri serivisi protocol isaba (Section 25/34)
    if (isEvidenceRequired(s.type) && (s.evidence?.length || 0) === 0 && s.status !== "Draft") {
      alerts.push({ id: `ev-${s.id}`, kind: "Evidence yabuze", detail: `${s.id} — ${serviceDisplayLabel(s)}: nta gihamya cyashyizweho`, severity: "danger", animalId: s.animalId });
    }
    // Drafts zitoherejwe
    if (s.status === "Draft" && daysBetween(s.date, TODAY) >= 2) {
      alerts.push({ id: `draft-${s.id}`, kind: "Draft itoherejwe", detail: `${s.id} — ${serviceDisplayLabel(s)} imaze iminsi ${daysBetween(s.date, TODAY)} itoherezwa`, severity: "accent", animalId: s.animalId });
    }
    // Ibyasubijwe (Returned) bisaba gukosorwa
    if (String(s.status || "").startsWith("Returned")) {
      alerts.push({ id: `ret-${s.id}`, kind: "Yasubijwe — ikosorwe", detail: `${s.id} — ${s.discrepancy || "reba impamvu"}`, severity: "danger", animalId: s.animalId });
    }
    // Next due date (vaccination/deworming) na follow-up
    const due = s.fields?.nextDueDate;
    if (due && daysBetween(TODAY, due) <= 7 && daysBetween(TODAY, due) >= -30) {
      alerts.push({ id: `due-${s.id}`, kind: "Igihe cyegereje", detail: `${serviceDisplayLabel(s)} — ${s.animalId || s.farmerId}: ${due}`, severity: "accent", animalId: s.animalId });
    }
    const fup = s.fields?.followUpDate;
    if (fup && daysBetween(TODAY, fup) <= 3 && daysBetween(TODAY, fup) >= -30) {
      alerts.push({ id: `fup-${s.id}`, kind: "Gukurikirana", detail: `${serviceDisplayLabel(s)} — ${s.animalId || s.farmerId}: ${fup}`, severity: "accent", animalId: s.animalId });
    }
    // Surveillance ifite risk ikomeye
    if (s.type === "Surveillance" && ["High", "Notifiable (Igomba kumenyeshwa)"].includes(s.fields?.riskClass)) {
      alerts.push({ id: `surv-${s.id}`, kind: "Indwara ifite akaga", detail: `${s.fields?.suspectedDisease || "Indwara"} — ${s.farmerId}: ${s.fields?.riskClass}`, severity: "danger", animalId: s.animalId });
    }
  });

  return alerts;
}

// Master ID generation
function shortSuffix() {
  return Math.floor(Math.random() * 0x10000).toString(16).padStart(4, "0");
}
function timestampTag(d = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return (
    String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) +
    pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds())
  );
}
export function genFarmerId() {
  return `F${timestampTag()}-${shortSuffix()}`;
}
export function genAnimalId(farmerId, earTag, existingIds = []) {
  const used = new Set(existingIds);
  let tag = (earTag && String(earTag).trim()) || "";
  let id = tag ? `${farmerId}-${tag}` : "";
  if (!tag || used.has(id)) {
    do { id = `${farmerId}-${tag ? tag + "-" : ""}${shortSuffix()}`; } while (used.has(id));
  }
  return id;
}
export function genAiId(animalId, date, existingIds = []) {
  const used = new Set(existingIds);
  let id = `AI-${animalId}-${date}`;
  if (used.has(id)) {
    do { id = `AI-${animalId}-${date}-${shortSuffix()}`; } while (used.has(id));
  }
  return id;
}

export function findPotentialDuplicateFarmers(candidate, existingFarmers = []) {
  const normalize = (s) => String(s || "").trim().toLowerCase();
  const name = normalize(candidate.name);
  const phone = normalize(candidate.phone);
  const nid = normalize(candidate.nationalId);
  return existingFarmers.filter((f) => {
    if (f.id === candidate.id) return false;
    const sameNid = nid && normalize(f.nationalId) === nid;
    const samePhoneAndName = phone && normalize(f.phone) === phone && normalize(f.name) === name;
    return sameNid || samePhoneAndName;
  });
}

// Reports
export function buildCalvesSynthesis({ calvingRecords, aiRecords, animals, farmers, services }) {
  const groups = new Map();
  calvingRecords.forEach((c) => {
    const ai = aiRecords.find((a) => a.id === c.aiId);
    if (!ai) return;
    const dam = animals.find((a) => a.id === (c.animalId || ai.animalId));
    const farmer = farmers.find((f) => f.id === (c.farmerId || dam?.farmerId));
    const service = services?.find(s => s.id === c.serviceId);
    if (!dam || !farmer) return;
    const sireBreed = ai.bullBreed || "";
    const key = `${farmer.id}|${c.date}|${sireBreed}`;
    if (!groups.has(key)) groups.set(key, { farmer, date: c.date, sireBreed, bulls: 0, heifers: 0, earTags: [], outcomes: [], evidenceUrls: [], evidenceLabels: [] });
    const g = groups.get(key);
    if (c.outcome && c.outcome !== "Byagenze neza" && !g.outcomes.includes(c.outcome)) g.outcomes.push(c.outcome);
    (c.calfIds || []).forEach((calfId) => {
      const calf = animals.find((a) => a.id === calfId);
      if (!calf) return;
      if (calf.sex === "M") g.bulls += 1;
      else if (calf.sex === "F") g.heifers += 1;
      if (calf.earTag) g.earTags.push(calf.earTag);
    });
    (service?.evidence || []).forEach(e => {
      const url = typeof e === 'string' ? e : e.url;
      const label = typeof e === 'string' ? "Evidence" : e.type;
      if (url && !g.evidenceUrls.includes(url)) {
        g.evidenceUrls.push(url);
        g.evidenceLabels.push(label);
      }
    });
  });
  return Array.from(groups.values())
    .sort((a, b) => (a.farmer.name || "").localeCompare(b.farmer.name || "") || (a.date || "").localeCompare(b.date || ""))
    .map((row, i) => ({
      n0: i + 1,
      name: row.farmer.name,
      gender: row.farmer.gender || "",
      nationalId: row.farmer.nationalId || "",
      phone: row.farmer.phone,
      district: row.farmer.district,
      sector: row.farmer.sector,
      cell: row.farmer.cell,
      village: row.farmer.village,
      date: row.date,
      sireBreed: row.sireBreed,
      bulls: row.bulls,
      heifers: row.heifers,
      earTags: row.earTags.join(", "),
      note: row.outcomes.join(", "),
      farmerId: row.farmer.id,
      evidence: row.evidenceUrls.join(" | "),
      evidenceLabels: row.evidenceLabels.join(" | ")
    }));
}

export function buildGenericServiceReport({ services, farmers, animals, filterFn, serviceLabels = {} }) {
  return services
    .filter(filterFn)
    .map((s) => {
      const farmer = farmers.find((f) => f.id === s.farmerId);
      const animal = animals.find((a) => a.id === s.animalId);
      if (!farmer) return null;
      return { s, farmer, animal };
    })
    .filter(Boolean)
    .sort((a, b) => (a.farmer.name || "").localeCompare(b.farmer.name || "") || (a.s.date || "").localeCompare(b.s.date || ""))
    .map((row, i) => ({
      n0: i + 1,
      name: row.farmer.name,
      gender: row.farmer.gender || "",
      nationalId: row.farmer.nationalId || "",
      phone: row.farmer.phone,
      district: row.farmer.district,
      sector: row.farmer.sector,
      cell: row.farmer.cell,
      village: row.farmer.village,
      date: row.s.date,
      animalType: row.animal ? (row.animal.breed || row.animal.species) : "",
      service: serviceDisplayLabel(row.s) || serviceLabels[row.s.type] || row.s.type,
      practitioner: row.s.practitioner || "",
      practitionerLicense: practitionerByName(row.s.practitioner)?.license || "",
      practitionerPhone: practitionerByName(row.s.practitioner)?.phone || "",
      farmerId: row.farmer.id,
      animalId: row.animal?.id,
      id: row.s.id,
      evidence: (row.s.evidence || []).map(e => typeof e === 'string' ? e : e.url).join(" | "),
      evidenceLabels: (row.s.evidence || []).map(e => typeof e === 'string' ? "Evidence" : e.type).join(" | "),
      note: [
        row.s.discrepancy,
        ...Object.values(row.s.fields || {}),
        ...(row.s.history || []).filter((h) => h.action === "Icyitonderwa" && h.note).map((h) => h.note),
      ].filter(Boolean).join(" · "),
    }));
}

export function buildAiIdentificationReport({ aiRecords, animals, farmers, services }) {
  return aiRecords
    .map((ai) => {
      const animal = animals.find((a) => a.id === ai.animalId);
      const farmer = farmers.find((f) => f.id === (ai.farmerId || animal?.farmerId));
      const service = services?.find(s => s.id === ai.serviceId);
      if (!animal || !farmer) return null;
      return { ai, animal, farmer, service };
    })
    .filter(Boolean)
    .sort((a, b) => (a.farmer.name || "").localeCompare(b.farmer.name || "") || (a.ai.date || "").localeCompare(b.ai.date || ""))
    .map((row, i) => ({
      n0: i + 1,
      name: row.farmer.name,
      gender: row.farmer.gender || "",
      nationalId: row.farmer.nationalId || "",
      phone: row.farmer.phone,
      district: row.farmer.district,
      sector: row.farmer.sector,
      cell: row.farmer.cell,
      village: row.farmer.village,
      cowBreed: row.animal.breed || row.animal.species || "Crossbreed",
      earTag: row.animal.earTag || "—",
      date: row.ai.date,
      bull: row.ai.bull || row.ai.bullCode || "—",
      bullBreed: row.ai.bullBreed || row.ai.breed || "—",
      batchNumber: row.ai.batchNumber || "—",
      farmerId: row.farmer.id,
      animalId: row.animal.id,
      id: row.ai.id,
      evidence: (row.service?.evidence || []).map(e => typeof e === 'string' ? e : e.url).join(" | "),
      evidenceLabels: (row.service?.evidence || []).map(e => typeof e === 'string' ? "Evidence" : e.type).join(" | "),
      note: [
        row.ai.heatType,
        row.ai.heatTime ? `Isaha y'ubushyuhe: ${row.ai.heatTime}` : "",
        row.ai.aiTime ? `Isaha yo gutera intanga: ${row.ai.aiTime}` : "",
        row.ai.semenFreezeDate ? `Intanga yabitswe: ${row.ai.semenFreezeDate}` : "",
        row.ai.batchNumber ? `Batch: ${row.ai.batchNumber}` : "",
        row.ai.observations,
      ].filter(Boolean).join(" · "),
    }));
}

export function buildPdReport({ pdRecords, aiRecords, animals, farmers, services }) {
  return (pdRecords || [])
    .map((pd) => {
      const ai = aiRecords.find((a) => a.id === pd.aiId);
      const animal = animals.find((a) => a.id === (pd.animalId || ai?.animalId));
      const farmer = farmers.find((f) => f.id === (pd.farmerId || animal?.farmerId));
      const service = services?.find(s => s.id === pd.serviceId);
      return { pd, ai, animal, farmer, service };
    })
    .filter(row => row.animal && row.farmer)
    .sort((a, b) => (a.farmer.name || "").localeCompare(b.farmer.name || "") || (a.pd.date || "").localeCompare(b.pd.date || ""))
    .map((row, i) => ({
      n0: i + 1,
      name: row.farmer.name,
      phone: row.farmer.phone,
      district: row.farmer.district,
      sector: row.farmer.sector,
      cell: row.farmer.cell,
      village: row.farmer.village,
      animalName: row.animal.name,
      earTag: row.animal.id || row.animal.earTag || "—",
      aiDate: row.ai?.date || "—",
      date: row.pd.date,
      method: row.pd.method || "—",
      pregnancyAge: row.pd.pregnancyAge ? `${row.pd.pregnancyAge} Weeks` : "—",
      result: row.pd.result === "Pregnant" ? "Yatwite" : (row.pd.result === "Not pregnant" ? "Ntiyatwite" : row.pd.result),
      expectedCalving: row.pd.result === "Pregnant" && row.ai ? addDays(row.ai.date, PROTOCOL.gestationDays) : "—",
      farmerId: row.farmer.id,
      animalId: row.animal.id,
      id: row.pd.id,
      evidence: (row.service?.evidence || []).map(e => typeof e === 'string' ? e : e.url).join(" | "),
      evidenceLabels: (row.service?.evidence || []).map(e => typeof e === 'string' ? "Evidence" : e.type).join(" | "),
    }));
}

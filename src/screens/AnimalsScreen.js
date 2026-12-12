import React, { useState } from "react";
import { View, Text, ScrollView, FlatList, Alert } from "react-native";
import { useVetlink } from "../store";
import {
  SectionHeader,
  PassportCard,
  PrimaryButton,
  InputField,
  SearchInput,
  DateField,
  Field,
  SelectField,
  Modal,
  ImagePickerField,
  Card,
  Mono,
  Chip,
  MultiSelectChips,
} from "../components";
import { COLORS } from "../theme";
import { isViewOnlyRole } from "../data";
import {
  REG_SPECIES,
  REG_SPECIES_LIST,
  REG_ORIGIN,
  REG_PURPOSE,
  REG_STATUS,
  REG_STATUS_TO_LEGACY,
  legacyFromRegistration,
} from "../registrationSchema";

/* =====================================================================
   VETLINK — Ifishi yo Kwandikisha Amatungo (kuri buri bwoko)
   Ikomoka kuri VETLINK_Amafishi_yo_Kwandikisha_Amatungo.xlsx
   Imirima isobanurwa muri ../registrationSchema.js
   ===================================================================== */

const todayStr = () => new Date().toISOString().slice(0, 10);

const sectionStyle = { fontSize: 10, textTransform: "uppercase", fontWeight: "700", color: COLORS.muted, marginTop: 14, marginBottom: 4 };

/* ---------------- Validation ---------------- */
const isEmpty = (def, v) => {
  switch (def.type) {
    case "bool": return v !== true && v !== false;
    case "multi": return !Array.isArray(v) || v.length === 0;
    case "gps": return !(v && String(v.lat ?? "").trim() && String(v.lng ?? "").trim());
    default: return v == null || String(v).trim() === "";
  }
};

const fieldError = (def, v) => {
  if (isEmpty(def, v)) return def.required ? "bitegetswe" : "";
  if (def.type === "microchip" && !/^\d{15}$/.test(String(v))) return "igomba kuba digits 15";
  if (def.type === "number" && !(Number(v) >= 0)) return "umubare utemewe";
  if (def.type === "gps") {
    const la = Number(v.lat), ln = Number(v.lng);
    if (!(la >= -90 && la <= 90 && ln >= -180 && ln <= 180)) return "GPS itemewe";
  }
  return "";
};

/* ---------------- Umurima umwe (ukurikije ubwoko bwawo) ---------------- */
function FieldInput({ def, value, onChange }) {
  switch (def.type) {
    case "select":
      return <SelectField value={value} options={def.options} onSelect={onChange} />;
    case "multi":
      return <MultiSelectChips options={def.options} value={value || []} onChange={onChange} columns={2} />;
    case "date":
      return <DateField value={value || ""} onChangeText={onChange} />;
    case "bool":
      return (
        <View style={{ flexDirection: "row" }}>
          <Chip label="Yego" active={value === true} onPress={() => onChange(true)} />
          <Chip label="Oya" active={value === false} onPress={() => onChange(false)} />
        </View>
      );
    case "number":
      return <InputField value={value == null ? "" : String(value)} onChangeText={(t) => onChange(t.replace(/[^0-9.]/g, ""))} keyboardType="numeric" />;
    case "microchip":
      return (
        <View>
          <InputField
            value={value || ""}
            onChangeText={(t) => onChange(t.replace(/\D/g, "").slice(0, 15))}
            keyboardType="numeric"
            maxLength={15}
            placeholder="15 digits"
          />
          <Text style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{(value || "").length}/15</Text>
        </View>
      );
    case "gps":
      return (
        <View style={{ flexDirection: "row", gap: 8 }}>
          <View style={{ flex: 1 }}>
            <InputField value={value?.lat == null ? "" : String(value.lat)} onChangeText={(t) => onChange({ ...(value || {}), lat: t.replace(/[^0-9.\-]/g, "") })} keyboardType="numeric" placeholder="Latitude (-1.50)" />
          </View>
          <View style={{ flex: 1 }}>
            <InputField value={value?.lng == null ? "" : String(value.lng)} onChangeText={(t) => onChange({ ...(value || {}), lng: t.replace(/[^0-9.\-]/g, "") })} keyboardType="numeric" placeholder="Longitude (29.60)" />
          </View>
        </View>
      );
    case "photo":
      return <ImagePickerField image={value} onImagePicked={onChange} onRemove={() => onChange(null)} />;
    default:
      return <InputField value={value || ""} onChangeText={onChange} autoCapitalize="sentences" />;
  }
}

function FieldRow({ def, value, onChange }) {
  return (
    <Field label={def.label} required={def.required}>
      <FieldInput def={def} value={value} onChange={onChange} />
      {def.hint ? <Text style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{def.hint}</Text> : null}
    </Field>
  );
}

/* Gukuraho undefined/"" no guhindura imibare mu mubare nyawo */
const cleanValues = (defs, values) => {
  const out = {};
  defs.forEach((def) => {
    const v = values[def.key];
    if (isEmpty(def, v) && def.type !== "bool") return;
    if (def.type === "bool" && v !== true && v !== false) return;
    if (def.type === "number") out[def.key] = Number(v);
    else if (def.type === "gps") out[def.key] = { lat: Number(v.lat), lng: Number(v.lng) };
    else out[def.key] = typeof v === "string" ? v.trim() : v;
  });
  return out;
};

/* =====================================================================
   FORM
   ===================================================================== */
function AnimalForm({ farmers, animals, onSave, registrar }) {
  const [farmerId, setFarmerId] = useState("");
  const [species, setSpecies] = useState("Inka");
  const [details, setDetails] = useState({});
  const [ins, setIns] = useState({});
  const [common, setCommon] = useState({ origin: "", purpose: [], status: "Rirakiriho", notes: "", photo: null, lat: "", lng: "" });
  const [ped, setPed] = useState({ damId: "", sireId: "", sireName: "", sireBreed: "" });

  const cfg = REG_SPECIES[species];
  const farmer = (farmers || []).find((f) => f.id === farmerId);
  const insured = species === "Inka" && details.insured === true;
  const insDefs = insured ? cfg.insurance.fields : [];
  const setD = (k, v) => setDetails((d) => ({ ...d, [k]: v }));
  const setI = (k, v) => setIns((d) => ({ ...d, [k]: v }));
  const setC = (k, v) => setCommon((c) => ({ ...c, [k]: v }));
  const femaleAnimals = (animals || []).filter((a) => a.sex === "F");

  const changeSpecies = (v) => { setSpecies(v); setDetails({}); setIns({}); };

  /* ---- Ibitaruzura ---- */
  const problems = [];
  if (!farmerId) problems.push("Nyir'ubwite (umworozi)");
  if (!common.origin) problems.push("Inkomoko y'itungo");
  if (common.purpose.length === 0) problems.push("Intego");
  if (!common.status) problems.push("Imiterere");
  if (!common.photo) problems.push("Ifoto");
  cfg.fields.forEach((def) => { if (def.required && isEmpty(def, details[def.key])) problems.push(def.label); });
  insDefs.forEach((def) => { if (def.required && isEmpty(def, ins[def.key])) problems.push(def.label); });

  /* ---- Amakosa y'imiterere (format) n'ibisubirwamo (unique) ---- */
  const errors = [];
  const takenBy = (def, v) => {
    const val = String(v).trim().toLowerCase();
    return (animals || []).find((a) => {
      if (def.type === "microchip") {
        return [a.details?.microchip_no, a.insurance_and_microchip?.microchip_no].some((x) => x && String(x).trim() === String(v).trim());
      }
      const inDetails = a.details?.[def.key] != null && String(a.details[def.key]).trim().toLowerCase() === val;
      const inLegacy = def.key === "ear_tag" && String(a.earTag || "").trim().toLowerCase() === val;
      return inDetails || inLegacy;
    });
  };
  const checkDef = (def, v) => {
    const e = fieldError(def, v);
    if (e && e !== "bitegetswe") errors.push(`${def.label}: ${e}`);
    if (!e && def.unique && !isEmpty(def, v)) {
      const hit = takenBy(def, v);
      if (hit) errors.push(`${def.label}: isanzwe ifitwe n'itungo ${hit.name || hit.id} (${hit.id})`);
    }
  };
  cfg.fields.forEach((def) => checkDef(def, details[def.key]));
  insDefs.forEach((def) => checkDef(def, ins[def.key]));
  if (insured && ins.policy_start && ins.policy_end && ins.policy_end < ins.policy_start) errors.push("Itariki ubwishingizi burangiriraho iri mbere y'iyo butangiriyeho");
  if (species === "Ubuki" && Number(details.hive_occupied) > Number(details.hive_count)) errors.push("Imizinga irimo inzuki ntishobora kurenza imizinga yose");
  if ((common.lat || common.lng)) {
    const la = Number(common.lat), ln = Number(common.lng);
    if (!(la >= -90 && la <= 90 && ln >= -180 && ln <= 180)) errors.push("GPS y'aho riherereye itemewe");
  }

  const canSave = problems.length === 0 && errors.length === 0;

  const submit = () => {
    if (!canSave) return;
    const d = cleanValues(cfg.fields, details);
    const legacy = legacyFromRegistration(species, d, ins);
    const payload = {
      ...legacy,
      species,
      farmerId,
      registrationMode: cfg.mode,
      details: d,
      // nyir'itungo (snapshot ku munsi wo kwandikisha)
      ownerName: farmer?.name || "",
      ownerNid: farmer?.nationalId || "",
      ownerPhone: farmer?.phone || "",
      ownerSex: farmer?.gender === "M" ? "Gabo" : farmer?.gender === "F" ? "Gore" : "",
      origin: common.origin,
      purpose: common.purpose,
      regStatus: common.status,
      status: REG_STATUS_TO_LEGACY[common.status] || "Muzima (Alive)",
      regDate: todayStr(),
      registrar: registrar || "",
      ownershipStatus: common.origin === "Girinka" || d.girinka ? "Girinka" : "Uwe bwite (Owned)",
      notes: common.notes.trim(),
      image: common.photo,
    };
    if (common.lat && common.lng) payload.gps = { lat: Number(common.lat), lng: Number(common.lng) };
    if (insured) {
      const i = cleanValues(insDefs, ins);
      payload.insurance_and_microchip = i;
      payload.microchipNo = i.microchip_no;
      payload.insurancePolicyNo = i.policy_no;
    } else if (d.microchip_no) {
      payload.microchipNo = d.microchip_no;
    }
    if (species === "Inka") {
      payload.damId = ped.damId;
      payload.sireId = ped.sireId.trim();
      payload.sireName = ped.sireName.trim();
      payload.sireBreed = ped.sireBreed.trim();
    }
    onSave(payload);
  };

  return (
    <ScrollView keyboardShouldPersistTaps="handled">
      <Text style={sectionStyle}>Nyir'itungo</Text>
      <Field label="Nyir'ubwite (Umworozi)" required>
        <SelectField
          value={farmerId}
          placeholder="— Hitamo umworozi —"
          options={(farmers || []).map((f) => ({ value: f.id, label: `${f.id} — ${f.name}` }))}
          onSelect={setFarmerId}
          renderLabel={(v) => { const f = (farmers || []).find((x) => x.id === v); return f ? `${f.id} — ${f.name}` : v; }}
        />
      </Field>
      {farmer && (
        <Card>
          <Text style={{ fontSize: 12, color: COLORS.ink }}>Amazina: {farmer.name}</Text>
          <Text style={{ fontSize: 12, color: COLORS.ink }}>NID: {farmer.nationalId || "—"} · Tel: {farmer.phone || "—"}</Text>
          <Text style={{ fontSize: 12, color: COLORS.ink }}>Igitsina: {farmer.gender === "M" ? "Gabo" : farmer.gender === "F" ? "Gore" : "—"}</Text>
          <Text style={{ fontSize: 11, color: COLORS.muted }}>{[farmer.village, farmer.cell, farmer.sector, farmer.district].filter(Boolean).join(", ")}</Text>
        </Card>
      )}

      <Text style={sectionStyle}>Ubwoko bw'itungo</Text>
      <Field label="Ubwoko (Species)" required>
        <SelectField value={species} options={REG_SPECIES_LIST} onSelect={changeSpecies} />
      </Field>
      <Text style={{ fontSize: 11, color: COLORS.muted, marginBottom: 6 }}>Uburyo bwo kwandika: {cfg.label}</Text>

      <Text style={sectionStyle}>Imirima y'ubwoko: {species}</Text>
      {cfg.fields.map((def) => (
        <FieldRow key={def.key} def={def} value={details[def.key]} onChange={(v) => setD(def.key, v)} />
      ))}

      {insured && (
        <>
          <Text style={sectionStyle}>{cfg.insurance.title} (bitegetswe)</Text>
          {cfg.insurance.fields.map((def) => (
            <FieldRow key={def.key} def={def} value={ins[def.key]} onChange={(v) => setI(def.key, v)} />
          ))}
        </>
      )}

      {species === "Inka" && (
        <>
          <Text style={sectionStyle}>Pedigree (ntibitegetswe)</Text>
          <Field label="Inyina (Dam) — niba izwi">
            <SelectField
              value={ped.damId}
              placeholder="— Ntizwi —"
              options={femaleAnimals.map((a) => ({ value: a.id, label: `${a.id} — ${a.name}` }))}
              onSelect={(v) => setPed((p) => ({ ...p, damId: v }))}
              renderLabel={(v) => { const a = femaleAnimals.find((x) => x.id === v); return a ? `${a.id} — ${a.name}` : v; }}
            />
          </Field>
          <Field label="Ise/Bull (Sire ID)"><InputField value={ped.sireId} onChangeText={(t) => setPed((p) => ({ ...p, sireId: t }))} placeholder="urugero: BULL-FRI-220" /></Field>
          <Field label="Izina rya se"><InputField value={ped.sireName} onChangeText={(t) => setPed((p) => ({ ...p, sireName: t }))} /></Field>
          <Field label="Ubwoko bwa se"><InputField value={ped.sireBreed} onChangeText={(t) => setPed((p) => ({ ...p, sireBreed: t }))} /></Field>
        </>
      )}

      <Text style={sectionStyle}>Imirima rusange</Text>
      <Field label="Inkomoko y'itungo" required>
        <SelectField value={common.origin} placeholder="— Hitamo —" options={REG_ORIGIN} onSelect={(v) => setC("origin", v)} />
      </Field>
      <Field label="Intego" required>
        <MultiSelectChips options={REG_PURPOSE} value={common.purpose} onChange={(v) => setC("purpose", v)} columns={2} />
      </Field>
      <Field label="Imiterere" required>
        <SelectField value={common.status} options={REG_STATUS} onSelect={(v) => setC("status", v)} />
      </Field>
      <Field label="Aho riherereye (GPS) — niba uzi">
        <View style={{ flexDirection: "row", gap: 8 }}>
          <View style={{ flex: 1 }}><InputField value={common.lat} onChangeText={(t) => setC("lat", t.replace(/[^0-9.\-]/g, ""))} keyboardType="numeric" placeholder="Latitude" /></View>
          <View style={{ flex: 1 }}><InputField value={common.lng} onChangeText={(t) => setC("lng", t.replace(/[^0-9.\-]/g, ""))} keyboardType="numeric" placeholder="Longitude" /></View>
        </View>
      </Field>
      <ImagePickerField
        label={species === "Inkoko" || species === "Ubuki" || species === "Amafi" ? "Ifoto (inzu / aho imizinga iri / ibidendezi) *" : "Ifoto y'itungo *"}
        image={common.photo}
        onImagePicked={(uri) => setC("photo", uri)}
        onRemove={() => setC("photo", null)}
      />
      <Field label="Icyitonderwa"><InputField value={common.notes} onChangeText={(t) => setC("notes", t)} multiline autoCapitalize="sentences" /></Field>
      <Text style={{ fontSize: 11, color: COLORS.muted }}>
        Itariki yo kwandikisha: {todayStr()} · Uwandikishije: {registrar || "—"} (byifata byonyine)
      </Text>

      {problems.length > 0 && (
        <Text style={{ fontSize: 11, color: COLORS.danger, marginTop: 10 }}>Hasigaye kuzuza: {problems.join(" · ")}</Text>
      )}
      {errors.length > 0 && (
        <View style={{ marginTop: 6 }}>
          {errors.map((e, i) => <Text key={i} style={{ fontSize: 11, color: COLORS.danger }}>⚠ {e}</Text>)}
        </View>
      )}

      <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 10, marginBottom: 24 }}>
        <PrimaryButton title="Bika Itungo" onPress={submit} disabled={!canSave} />
      </View>
    </ScrollView>
  );
}

/* ---------------- Pedigree / family tree (Section 21) ---------------- */
function PedigreeCard({ animal, animals, aiRecords }) {
  const dam = animals.find((a) => a.id === animal.damId);
  const offspring = animals.filter((a) => a.damId === animal.id);
  const ais = (aiRecords || []).filter((a) => a.animalId === animal.id);
  return (
    <Card>
      <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 6 }}>Pedigree (Section 21)</Text>
      <Text style={{ fontSize: 12, color: COLORS.ink }}>Inyina: {dam ? `${dam.name} (${dam.id})` : animal.damName || "Ntizwi"}</Text>
      <Text style={{ fontSize: 12, color: COLORS.ink }}>Ise: {animal.sireName || animal.sireId || "Ntizwi"}</Text>
      <Text style={{ fontSize: 12, color: COLORS.ink, marginTop: 6 }}>Abana ({offspring.length}):</Text>
      {offspring.length === 0 ? (
        <Text style={{ fontSize: 11, color: COLORS.muted }}>Nta nyana yanditswe.</Text>
      ) : offspring.map((o) => (
        <Text key={o.id} style={{ fontSize: 11, color: COLORS.muted }}>• {o.name} ({o.id}) · {o.sex} · {o.dob}</Text>
      ))}
      <Text style={{ fontSize: 12, color: COLORS.ink, marginTop: 6 }}>Bulls zakoreshejwe ({ais.length}):</Text>
      {ais.length === 0 ? (
        <Text style={{ fontSize: 11, color: COLORS.muted }}>Nta AI yanditswe.</Text>
      ) : ais.map((a) => (
        <Text key={a.id} style={{ fontSize: 11, color: COLORS.muted }}>• {a.date}: {a.bull || a.bullCode} ({a.bullBreed || "—"})</Text>
      ))}
      {animal.sireId && dam && (dam.sireId === animal.sireId) && (
        <Text style={{ fontSize: 11, color: COLORS.danger, marginTop: 6, fontWeight: "700" }}>
          ⚠ Consanguinity warning: iri tungo na nyina basangiye se. Witondere guhitamo bull.
        </Text>
      )}
    </Card>
  );
}

/* ---------------- Uko agaciro kagaragara ---------------- */
const showValue = (def, v) => {
  if (v == null || v === "") return null;
  if (def.type === "bool") return v ? "Yego" : "Oya";
  if (def.type === "multi") return Array.isArray(v) ? v.join(", ") : String(v);
  if (def.type === "gps") return `${v.lat}, ${v.lng}`;
  if (def.type === "photo") return "✓ Yafashwe";
  return String(v);
};

const detailRows = (def, src) => (def || []).map((d) => [d.label, showValue(d, src?.[d.key])]).filter(([, v]) => v);

function Rows({ rows }) {
  return rows.map(([k, v]) => (
    <View key={k} style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 3 }}>
      <Text style={{ fontSize: 12, color: COLORS.muted, flex: 1, paddingRight: 8 }}>{k}:</Text>
      <Text style={{ fontSize: 12, color: COLORS.ink, fontWeight: "600", flex: 1, textAlign: "right" }}>{String(v)}</Text>
    </View>
  ));
}

/* ---------------- Imirongo y'ikarita y'urutonde ---------------- */
const cardLines = (a, farmers, animals) => {
  const owner = (farmers || []).find((f) => f.id === a.farmerId);
  const lines = [];
  const cfg = REG_SPECIES[a.species];
  if (a.earTag) lines.push({ k: cfg?.mode === "group" ? "Izina/Nomero" : "Eartag", v: a.earTag });
  if (a.breed) lines.push({ k: "Ubwoko", v: `${a.breed}${a.breedPct ? ` (${a.breedPct})` : ""}` });
  if (a.sex || a.dob) lines.push({ k: "Igitsina / DOB", v: `${a.sex || "—"} · ${a.dob || "—"}` });
  const d = a.details || {};
  if (d.count != null) lines.push({ k: "Umubare", v: String(d.count) });
  if (d.hive_count != null) lines.push({ k: "Imizinga", v: `${d.hive_count} (irimo inzuki: ${d.hive_occupied ?? "—"})` });
  if (d.pond_count != null) lines.push({ k: "Ibidendezi", v: String(d.pond_count) });
  if (a.microchipNo) lines.push({ k: "Microchip", v: a.microchipNo });
  lines.push({ k: "Uko riri", v: a.regStatus || a.status || "Muzima (Alive)" });
  lines.push({ k: "Nyir'ubwite", v: owner ? `${owner.name} (${owner.id})` : (a.ownerName || "—") });
  if (a.species === "Inka") {
    const dam = (animals || []).find((x) => x.id === a.damId);
    lines.push({ k: "Inyina", v: dam ? `${dam.name} (${dam.id})` : (a.damName || "Ntizwi") });
    lines.push({ k: "Ise/Bull", v: a.sireName || a.sireId || "Ntizwi" });
  }
  return lines;
};

export default function AnimalsScreen() {
  const { farmers = [], animals = [], aiRecords = [], addAnimal, currentRole, currentPractitioner, user } = useVetlink() || {};
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const readOnly = isViewOnlyRole(currentRole);
  const selectedAnimal = animals.find((a) => a.id === selected);
  const registrar = currentPractitioner || user?.name || user?.email || "";

  const q = search.trim().toLowerCase();
  const visible = q
    ? animals.filter((a) => [a.name, a.earTag, a.id, a.breed, a.microchipNo].some((x) => String(x || "").toLowerCase().includes(q)))
    : animals;

  const selCfg = selectedAnimal ? REG_SPECIES[selectedAnimal.species] : null;

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <SectionHeader title="Amatungo" subtitle="Ifishi yo kwandikisha amatungo — kuri buri bwoko" />
      {!readOnly && <PrimaryButton title="+ Itungo rishya" onPress={() => setShowForm(true)} />}
      <View style={{ marginTop: 10 }}>
        <SearchInput placeholder="Shakisha: izina / eartag / microchip / ID" value={search} onChangeText={setSearch} />
      </View>

      <FlatList
        style={{ marginTop: 12 }}
        data={visible}
        keyExtractor={(a, i) => a?.id || String(i)}
        ListEmptyComponent={<Text style={{ color: COLORS.muted, textAlign: "center", marginTop: 24 }}>Nta tungo riraboneka.</Text>}
        renderItem={({ item: a }) => {
          if (!a) return null;
          return (
            <PassportCard
              title={`${a.name || a.earTag || a.id} (${a.species})`}
              idLabel="Animal ID"
              id={a.id}
              tone={COLORS.accent}
              image={a.image}
              synced={a._synced}
              onPress={() => setSelected(a.id)}
              lines={cardLines(a, farmers, animals)}
            />
          );
        }}
      />

      {!readOnly && (
        <Modal visible={showForm} title="Kwandikisha Itungo Rishya" onClose={() => setShowForm(false)}>
          <AnimalForm
            farmers={farmers}
            animals={animals}
            registrar={registrar}
            onSave={async (data) => {
              try {
                const res = await addAnimal(data);
                setShowForm(false);
                if (res?.duplicates?.length > 0) {
                  Alert.alert(
                    "Icyitonderwa: eartag isanzwe ihari",
                    `Iyi eartag (${data.earTag}) isanzwe ifitwe n'itungo: ${res.duplicates.map((d) => `${d.name} (${d.id})`).join(", ")}. Reba niba atari itungo ryamaze kwandikwa.`
                  );
                }
              } catch (e) {
                Alert.alert("Ikosa", "Kwandika itungo byanze: " + e.message);
              }
            }}
          />
        </Modal>
      )}

      <Modal visible={!!selectedAnimal} title="Amakuru y'Itungo" onClose={() => setSelected(null)}>
        {selectedAnimal && (
          <ScrollView>
            <Text style={{ fontSize: 18, fontWeight: "700", color: COLORS.ink }}>{selectedAnimal.name || selectedAnimal.earTag}</Text>
            <Mono style={{ fontSize: 12, color: COLORS.muted }}>{selectedAnimal.id}</Mono>

            {selectedAnimal.details && selCfg ? (
              <>
                <Card>
                  <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 6 }}>{selectedAnimal.species} — {selCfg.label}</Text>
                  <Rows rows={detailRows(selCfg.fields, selectedAnimal.details)} />
                </Card>
                {selectedAnimal.insurance_and_microchip && (
                  <Card>
                    <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 6 }}>{selCfg.insurance?.title}</Text>
                    <Rows rows={detailRows(selCfg.insurance?.fields, selectedAnimal.insurance_and_microchip)} />
                  </Card>
                )}
                <Card>
                  <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 6 }}>Rusange</Text>
                  <Rows
                    rows={[
                      ["Nyir'itungo", selectedAnimal.ownerName],
                      ["NID", selectedAnimal.ownerNid],
                      ["Telefone", selectedAnimal.ownerPhone],
                      ["Aho riri", [selectedAnimal.village, selectedAnimal.cell, selectedAnimal.sector, selectedAnimal.district].filter(Boolean).join(", ")],
                      ["Inkomoko", selectedAnimal.origin],
                      ["Intego", (selectedAnimal.purpose || []).join(", ")],
                      ["Imiterere", selectedAnimal.regStatus],
                      ["GPS", selectedAnimal.gps ? `${selectedAnimal.gps.lat}, ${selectedAnimal.gps.lng}` : ""],
                      ["Itariki yo kwandikisha", selectedAnimal.regDate],
                      ["Uwandikishije", selectedAnimal.registrar],
                      ["Icyitonderwa", selectedAnimal.notes],
                    ].filter(([, v]) => v)}
                  />
                </Card>
              </>
            ) : (
              /* Inyandiko za kera (zitarimo "details") */
              <Card>
                <Rows
                  rows={Object.entries({
                    Eartag: selectedAnimal.earTag,
                    Ubwoko: selectedAnimal.species,
                    Icyiciro: selectedAnimal.category,
                    Irondo: selectedAnimal.breed,
                    "Ijanisha ry'irondo": selectedAnimal.breedPct,
                    Igitsina: selectedAnimal.sex,
                    "Itariki y'amavuko": selectedAnimal.dob,
                    "Aho ryavuye": selectedAnimal.birthSource,
                    "Uburyo abufitemo": selectedAnimal.ownershipStatus,
                    "Uko riri": selectedAnimal.status,
                    Icyemezo: selectedAnimal.registrationCertNo,
                    "Aho riri": [selectedAnimal.village, selectedAnimal.cell, selectedAnimal.sector, selectedAnimal.district].filter(Boolean).join(", "),
                  }).filter(([, v]) => v)}
                />
              </Card>
            )}
            {selectedAnimal.species === "Inka" && <PedigreeCard animal={selectedAnimal} animals={animals} aiRecords={aiRecords} />}
          </ScrollView>
        )}
      </Modal>
    </View>
  );
}

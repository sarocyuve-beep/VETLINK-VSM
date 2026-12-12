import React, { useState } from "react";
import { View, Text, ScrollView, FlatList, TouchableOpacity } from "react-native";
import { useVetlink } from "../store";
import {
  SectionHeader,
  Card,
  PrimaryButton,
  GhostButton,
  InputField,
  DateField,
  TimeField,
  Field,
  SelectField,
  Modal,
  StatusStamp,
  Mono,
  ImagePickerField,
  SyncBadge
} from "../components";
import { COLORS, STATUS_STYLES } from "../theme";
import { PROTOCOL, isViewOnlyRole, provinceOfDistrict } from "../data";
import { addDays, today, daysBetween } from "../utils";
import {
  ServiceFieldsForm,
  applyAutoFields,
  missingRequiredFields,
  pdWindowHint
} from "../serviceFields";

/* ---------------- Farmer recall (reused pattern) ---------------- */
function FarmerRecallCard({ farmer }) {
  if (!farmer) return null;
  return (
    <View style={{ backgroundColor: COLORS.bg, borderRadius: 6, padding: 10, marginBottom: 12 }}>
      <Text style={{ fontSize: 13, fontWeight: "700", color: COLORS.ink }}>{farmer.name} <Mono style={{ fontSize: 11 }}>({farmer.id})</Mono></Text>
      <Text style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{farmer.village}, {farmer.cell}, {farmer.sector}, {farmer.district}, {provinceOfDistrict(farmer.district)} · {farmer.phone}</Text>
    </View>
  );
}

// Amakuru y'inka akenewe ku cyemezo cya AI (Cattle Artificial Insemination
// Certificate): Age, Number of calving, Date of previous calving, Insemination
// No — byose bibarwa (derived) uhereye ku makuru asanzwe ari muri sisitemu,
// nta kwandika intoki bisaba.
function cowCertificateInfo(animal, aiRecords, pdRecords, calvingRecords) {
  if (!animal) return null;
  const ageYears = animal.dob ? (daysBetween(animal.dob, today()) / 365).toFixed(1) : null;
  const safeAi = aiRecords || [];
  const safeCalving = calvingRecords || [];
  const priorAi = safeAi.filter((a) => a && a.animalId === animal.id).sort((a, b) => ((b && b.date) || "").localeCompare((a && a.date) || ""));
  const priorCalvings = priorAi
    .map((a) => safeCalving.find((c) => c && c.aiId === a.id))
    .filter(Boolean)
    .sort((a, b) => ((b && b.date) || "").localeCompare((a && a.date) || ""));
  const last = priorAi[0] || null;
  return {
    age: ageYears ? `${ageYears} imyaka` : "—",
    numberOfCalving: priorCalvings.length,
    dateOfPreviousCalving: priorCalvings[0]?.date || "—",
    inseminationNo: priorAi.length + 1,
    // Serivisi ya mbere (Previous insemination) — ibarwa automatiquement uhereye
    // ku AI record ya nyuma iriho kuri iyi nka (niba ihari).
    previousInsemination: last ? { no: priorAi.length, date: last.date, bull: last.bull, bullBreed: last.bullBreed || "—", inseminator: last.inseminator } : null,
  };
}

/* ---------------- Batch AI Form (Section 15-17) ----------------
   Umworozi umwe -> inka nyinshi, buri nka ifite Bull yayo bwite,
   byose muri submission imwe. */
function AIForm({ farmers, animals, onSave, onClose }) {
  const { currentPractitioner, aiRecords, pdRecords, calvingRecords } = useVetlink() || {};
  const [farmerId, setFarmerId] = useState("");
  const [date, setDate] = useState(today());
  const [lines, setLines] = useState([]);

  const safeFarmers = farmers || [];
  const safeAnimals = animals || [];
  const safeAiRecords = aiRecords || [];
  const safePdRecords = pdRecords || [];
  const safeCalvingRecords = calvingRecords || [];

  const farmer = safeFarmers.find((f) => f && f.id === farmerId);
  const farmerFemales = safeAnimals.filter((a) => a && a.farmerId === farmerId && a.sex === "F");
  const usedIds = lines.map((l) => l.animalId).filter(Boolean);

  const ctx = { animals: safeAnimals, aiRecords: safeAiRecords, pdRecords: safePdRecords, calvingRecords: safeCalvingRecords, serviceDate: date };

  const selectFarmer = (id) => { setFarmerId(id); setLines([]); };
  const addLine = () => {
    const next = farmerFemales.find((a) => a && !usedIds.includes(a.id));
    setLines((ls) => [...ls, { id: `L${ls.length}-${Date.now()}`, animalId: next?.id || "", fields: { inseminator: currentPractitioner || "" } }]);
  };
  const removeLine = (lid) => setLines((ls) => ls.filter((l) => l.id !== lid));
  const updateLine = (lid, animalId, fields) => setLines((ls) => ls.map((l) => (
    l.id === lid ? { ...l, animalId: animalId !== undefined ? animalId : l.animalId, fields: applyAutoFields("AI", fields, { ...ctx, animalId: animalId || l.animalId }) } : l
  )));

  const problems = [];
  if (!date) problems.push("Itariki ya AI");
  if (!farmerId) problems.push("Umworozi");
  if (lines.length === 0) problems.push("Nta nka yatoranyijwe");
  lines.forEach((l, i) => {
    if (!l.animalId) problems.push(`Itungo #${i + 1}: Animal ID`);
    missingRequiredFields("AI", l.fields).forEach((m) => problems.push(`Itungo #${i + 1}: ${m}`));
  });
  const canSave = problems.length === 0;

  // Amatariki yitezwe (aya ni ubugereranyo — PD/kubyara ni ho hazemeza ukuri):
  const pdWindowFrom = date ? addDays(date, PROTOCOL?.pdWindowStartDays || 60) : "—";
  const pdWindowTo = date ? addDays(date, PROTOCOL?.pdWindowEndDays || 90) : "—";
  const expectedCalving = date ? addDays(date, PROTOCOL?.gestationDays || 283) : "—";
  const expectedHeatReturn = date ? addDays(date, PROTOCOL?.heatReturnAvgDays || 21) : "—";

  return (
    <ScrollView>
      <Field label="Itariki ya AI" required><DateField value={date} onChangeText={setDate} /></Field>
      <Field label="Umworozi" required>
        <SelectField value={farmerId} placeholder="— Hitamo umworozi —" options={safeFarmers.map((f) => ({ value: f?.id, label: `${f?.id} — ${f?.name}` }))} onSelect={selectFarmer} renderLabel={(v) => { const f = safeFarmers.find((x) => x && x.id === v); return f ? `${f.id} — ${f.name}` : v; }} />
      </Field>
      <FarmerRecallCard farmer={farmer} />

      {farmerId && (
        <View style={{ borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted }}>Inka ziterwa intanga ({lines.length})</Text>
            <TouchableOpacity onPress={addLine} disabled={usedIds.length >= farmerFemales.length} style={{ minHeight: 44, paddingHorizontal: 8, justifyContent: "center" }}>
              <Text style={{ color: COLORS.primary, fontSize: 13, fontWeight: "600" }}>+ Ongeramo inka</Text>
            </TouchableOpacity>
          </View>
          {farmerFemales.length === 0 && <Text style={{ fontSize: 12, color: COLORS.muted }}>Uyu mworozi nta nka z'igitsina gore afite.</Text>}

          {lines.map((l, idx) => {
            const options = farmerFemales.filter((a) => a && (a.id === l.animalId || !usedIds.includes(a.id)));
            const cowInfo = cowCertificateInfo(safeAnimals.find((a) => a && a.id === l.animalId), safeAiRecords, safePdRecords, safeCalvingRecords);
            return (
              <View key={l.id} style={{ backgroundColor: COLORS.bg, borderRadius: 6, padding: 10, marginBottom: 10 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <Text style={{ fontSize: 12, fontWeight: "700", color: COLORS.ink }}>Itungo #{idx + 1}</Text>
                  <TouchableOpacity onPress={() => removeLine(l.id)}><Text style={{ color: COLORS.danger, fontSize: 13 }}>Kuraho</Text></TouchableOpacity>
                </View>

                <SelectField
                  value={l.animalId}
                  placeholder="— Hitamo inka —"
                  options={options.map((a) => ({ value: a?.id, label: `${a?.id} — ${a?.name}` }))}
                  onSelect={(v) => updateLine(l.id, v, l.fields)}
                  renderLabel={(v) => { const a = safeAnimals.find((x) => x && x.id === v); return a ? `${a.id} — ${a.name}` : v; }}
                />

                {cowInfo && (
                  <View style={{ marginTop: 8 }}>
                    <Text style={{ fontSize: 11, color: COLORS.muted }}>
                      Age: {cowInfo.age} · Number of calving: {cowInfo.numberOfCalving} · Date of previous calving: {cowInfo.dateOfPreviousCalving} · Insemination No: {cowInfo.inseminationNo}
                    </Text>
                  </View>
                )}
                {cowInfo?.previousInsemination && (
                  <View style={{ backgroundColor: "#E4EEF0", borderRadius: 6, padding: 8, marginTop: 8, marginBottom: 4 }}>
                    <Text style={{ fontSize: 11, fontWeight: "700", color: COLORS.ink, marginBottom: 2 }}>Serivisi ya mbere (Previous insemination):</Text>
                    <Text style={{ fontSize: 11, color: COLORS.muted }}>
                      No {cowInfo.previousInsemination.no} · Itariki: {cowInfo.previousInsemination.date} · Bull: {cowInfo.previousInsemination.bull} · Ubwoko: {cowInfo.previousInsemination.bullBreed} · Inseminator: {cowInfo.previousInsemination.inseminator}
                    </Text>
                  </View>
                )}

                <ServiceFieldsForm
                  type="AI"
                  values={l.fields}
                  onChange={(vals) => updateLine(l.id, undefined, vals)}
                  ctx={{ ...ctx, animalId: l.animalId }}
                />

                <View style={{ marginTop: 10 }}>
                  <ImagePickerField
                    label="Ifoto y'icyemezo cya AI (Evidence):"
                    image={l.fields?.image}
                    onImagePicked={(uri) => updateLine(l.id, undefined, { ...l.fields, image: uri })}
                    onRemove={() => updateLine(l.id, undefined, { ...l.fields, image: null })}
                  />
                </View>
              </View>
            );
          })}
        </View>
      )}

      {problems.length > 0 && (
        <View style={{ marginTop: 12, padding: 10, backgroundColor: COLORS.dangerSoft, borderRadius: 6 }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: COLORS.danger, marginBottom: 4 }}>Ibisabwa bitarujujwe:</Text>
          {problems.slice(0, 6).map((p, i) => (
            <Text key={i} style={{ fontSize: 11, color: COLORS.danger }}>• {p}</Text>
          ))}
        </View>
      )}

      <View style={{ backgroundColor: "#F3E3C6", borderRadius: 6, padding: 10, marginTop: 8 }}>
        <Text style={{ fontSize: 12, color: "#8A5E1D", fontWeight: "600" }}>Amatariki yitezwe (uhereye kuri Itariki ya AI):</Text>
        <Text style={{ fontSize: 12, color: "#8A5E1D", marginTop: 4 }}>• PD (Gupima ko inka ihaka): hagati ya {pdWindowFrom} na {pdWindowTo} ({PROTOCOL?.pdWindowStartDays || 60}–{PROTOCOL?.pdWindowEndDays || 90} iminsi).</Text>
        <Text style={{ fontSize: 12, color: "#8A5E1D", marginTop: 2 }}>• Kubyara (niba PD igaragaje ko yatwite): hafi ya {expectedCalving} (nyuma y'iminsi {PROTOCOL?.gestationDays || 283}).</Text>
        <Text style={{ fontSize: 12, color: "#8A5E1D", marginTop: 2 }}>• Kugaruka mu bushyuhe (niba AI itagenze neza): hafi ya {expectedHeatReturn} (hagati ya {PROTOCOL?.heatReturnMinDays || 18}–{PROTOCOL?.heatReturnMaxDays || 24} iminsi).</Text>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 12, marginBottom: 24 }}>
        <PrimaryButton title={`Bika AI (${lines.length} nka)`} onPress={() => canSave && onSave(lines.map((l) => ({ ...l.fields, date, farmerId, animalId: l.animalId, type: "AI" })))} disabled={!canSave} />
      </View>
    </ScrollView>
  );
}

function PDForm({ aiRecords, pdRecords, animals, onSave, onClose }) {
  const safeAiRecords = aiRecords || [];
  const safePdRecords = pdRecords || [];
  const safeAnimals = animals || [];

  const openAI = safeAiRecords.filter((ai) => ai && !safePdRecords.find((p) => p && p.aiId === ai.id));
  const [values, setValues] = useState({});
  const [date, setDate] = useState(today());
  const [image, setImage] = useState(null);
  const selectedAI = safeAiRecords.find((a) => a && a.id === values.aiId);
  const animal = selectedAI ? safeAnimals.find(a => a && a.id === selectedAI.animalId) : null;

  const ctx = { animals: safeAnimals, aiRecords: safeAiRecords, pdRecords: safePdRecords, serviceDate: date, animalId: animal?.id };

  const updateValues = (vals) => setValues(applyAutoFields("PD", vals, ctx));

  const problems = missingRequiredFields("PD", values);
  if (!date) problems.push("Itariki ya PD");
  const canSave = problems.length === 0;

  const hint = selectedAI ? pdWindowHint(selectedAI.date, values.method) : null;

  return (
    <ScrollView>
      <Field label="Itariki ya PD" required><DateField value={date} onChangeText={setDate} /></Field>

      <ServiceFieldsForm
        type="PD"
        values={values}
        onChange={updateValues}
        ctx={ctx}
      />

      <View style={{ marginTop: 10, marginBottom: 10 }}>
        <ImagePickerField
          label="Ifoto ya PD (Evidence):"
          image={image}
          onImagePicked={setImage}
          onRemove={() => setImage(null)}
        />
      </View>

      {hint ? <Text style={{ fontSize: 11, color: COLORS.accent, marginTop: 8 }}>{hint}</Text> : null}

      {values.result === "Pregnant" && selectedAI && (
        <View style={{ backgroundColor: "#DCEBDF", borderRadius: 6, padding: 10, marginTop: 10 }}>
          <Text style={{ fontSize: 12, color: COLORS.success }}>Itariki yitezwe yo kubyara: {values.expectedCalvingDate || addDays(selectedAI.date, PROTOCOL?.gestationDays || 283)} (Calving schedule izahita itangira).</Text>
        </View>
      )}
      {values.result === "Not pregnant" && selectedAI && (
        <View style={{ backgroundColor: "#F3E3C6", borderRadius: 6, padding: 10, marginTop: 10 }}>
          <Text style={{ fontSize: 12, color: "#8A5E1D" }}>AI yatanzwe ku itariki {selectedAI.date} ntiyagenze neza. Itariki yitezwe yo kugaruka mu bushyuhe yari hafi ya {addDays(selectedAI.date, PROTOCOL?.heatReturnAvgDays || 21)}.</Text>
        </View>
      )}

      {problems.length > 0 && (
        <View style={{ marginTop: 12, padding: 10, backgroundColor: COLORS.dangerSoft, borderRadius: 6 }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: COLORS.danger, marginBottom: 4 }}>Ibisabwa bitarujujwe:</Text>
          {problems.map((p, i) => (
            <Text key={i} style={{ fontSize: 11, color: COLORS.danger }}>• {p}</Text>
          ))}
        </View>
      )}

      <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 12, marginBottom: 24 }}>
        <PrimaryButton title="Bika PD" onPress={() => canSave && onSave({ ...values, date, farmerId: selectedAI?.farmerId, animalId: animal?.id, type: "PD", image })} disabled={!canSave} />
      </View>
    </ScrollView>
  );
}

function CalvingForm({ aiRecords, pdRecords, calvingRecords, animals, onSave, onClose }) {
  const safeAiRecords = aiRecords || [];
  const safePdRecords = pdRecords || [];
  const safeCalvingRecords = calvingRecords || [];
  const safeAnimals = animals || [];

  const [values, setValues] = useState({});
  const [date, setDate] = useState(today());
  const [image, setImage] = useState(null);
  const selectedAI = safeAiRecords.find((a) => a && a.id === values.aiId);
  const animal = selectedAI ? safeAnimals.find(a => a && a.id === selectedAI.animalId) : null;

  const ctx = { animals: safeAnimals, aiRecords: safeAiRecords, pdRecords: safePdRecords, calvingRecords: safeCalvingRecords, serviceDate: date, animalId: animal?.id };

  const updateValues = (vals) => setValues(applyAutoFields("Calving", vals, ctx));

  const problems = missingRequiredFields("Calving", values);
  if (!date) problems.push("Itariki yo kubyara");
  const canSave = problems.length === 0;

  return (
    <ScrollView>
      <Field label="Itariki nyayo yo kubyara" required><DateField value={date} onChangeText={setDate} /></Field>

      <ServiceFieldsForm
        type="Calving"
        values={values}
        onChange={updateValues}
        ctx={ctx}
      />

      <View style={{ marginTop: 10, marginBottom: 10 }}>
        <ImagePickerField
          label="Ifoto ya Calving (Evidence):"
          image={image}
          onImagePicked={setImage}
          onRemove={() => setImage(null)}
        />
      </View>

      {problems.length > 0 && (
        <View style={{ marginTop: 12, padding: 10, backgroundColor: COLORS.dangerSoft, borderRadius: 6 }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: COLORS.danger, marginBottom: 4 }}>Ibisabwa bitarujujwe:</Text>
          {problems.map((p, i) => (
            <Text key={i} style={{ fontSize: 11, color: COLORS.danger }}>• {p}</Text>
          ))}
        </View>
      )}

      <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 12, marginBottom: 24 }}>
        <PrimaryButton title="Bika Kubyara" onPress={() => canSave && onSave({ ...values, date, farmerId: selectedAI?.farmerId, animalId: animal?.id, type: "Calving", image })} disabled={!canSave} />
      </View>
    </ScrollView>
  );
}

function CalfForm({ calvingRecords, aiRecords, animals, onSave, onClose }) {
  const safeCalvingRecords = calvingRecords || [];
  const safeAiRecords = aiRecords || [];
  const safeAnimals = animals || [];

  const [values, setValues] = useState({});
  const [image, setImage] = useState(null);
  const calving = safeCalvingRecords.find((c) => c && c.id === values.calvingId);
  const ai = calving ? safeAiRecords.find((a) => a && a.id === calving.aiId) : null;
  const dam = ai ? safeAnimals.find((a) => a && a.id === ai.animalId) : null;
  const pedigreeWarning = dam && ai && (dam.sireId === ai.bull || dam.damId === ai.bull);

  const ctx = { animals: safeAnimals, aiRecords: safeAiRecords, calvingRecords: safeCalvingRecords, animalId: dam?.id };

  const problems = missingRequiredFields("Calf Registration", values);
  const canSave = problems.length === 0;

  return (
    <ScrollView>
      <ServiceFieldsForm
        type="Calf Registration"
        values={values}
        onChange={setValues}
        ctx={ctx}
      />

      <View style={{ marginTop: 10, marginBottom: 10 }}>
        <ImagePickerField
          label="Ifoto y'inyana (Evidence):"
          image={image}
          onImagePicked={setImage}
          onRemove={() => setImage(null)}
        />
      </View>

      {dam && (
        <View style={{ marginTop: 8, padding: 8, backgroundColor: COLORS.bg, borderRadius: 6 }}>
          <Text style={{ fontSize: 12, color: COLORS.muted }}>
            Nyina: <Text style={{ color: COLORS.ink, fontWeight: "600" }}>{dam.name} ({dam.id})</Text> · Ubwoko: {dam.breed || dam.species}
          </Text>
          <Text style={{ fontSize: 12, color: COLORS.muted }}>
            Ise/Bull: <Text style={{ color: COLORS.ink, fontWeight: "600" }}>{ai?.bull}</Text> · Ubwoko: {ai?.bullBreed || "—"}
          </Text>
        </View>
      )}

      {pedigreeWarning && (
        <View style={{ backgroundColor: "#F3DCD5", borderRadius: 6, padding: 10, marginTop: 8 }}>
          <Text style={{ fontSize: 12, color: COLORS.danger }}>⚠ Iburira: Bull ashobora guhuza n'umuryango wa hafi w'inyina (consanguinity) — Section 21.</Text>
        </View>
      )}

      {problems.length > 0 && (
        <View style={{ marginTop: 12, padding: 10, backgroundColor: COLORS.dangerSoft, borderRadius: 6 }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: COLORS.danger, marginBottom: 4 }}>Ibisabwa bitarujujwe:</Text>
          {problems.map((p, i) => (
            <Text key={i} style={{ fontSize: 11, color: COLORS.danger }}>• {p}</Text>
          ))}
        </View>
      )}

      <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 12, marginBottom: 24 }}>
        <PrimaryButton title="Andikisha Inyana" onPress={() => onSave({ ...values, type: "Calf Registration", farmerId: dam?.farmerId, image })} disabled={!canSave} />
      </View>
    </ScrollView>
  );
}

export default function ReproScreen() {
  const { farmers, animals, aiRecords, pdRecords, calvingRecords, addAI, addPD, addCalving, addCalf, currentRole } = useVetlink() || {};
  const [modal, setModal] = useState(null);
  const readOnly = isViewOnlyRole(currentRole);

  const safeFarmers = farmers || [];
  const safeAnimals = animals || [];
  const safeAiRecords = aiRecords || [];
  const safePdRecords = pdRecords || [];
  const safeCalvingRecords = calvingRecords || [];

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <SectionHeader title="AI n'Uburumbuke" subtitle="AI → PD → Calving → Calf (Section 16-20)" />
      {!readOnly && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <GhostButton title="+ AI" onPress={() => setModal("ai")} />
          <GhostButton title="+ PD" onPress={() => setModal("pd")} />
          <GhostButton title="+ Kubyara" onPress={() => setModal("calving")} />
          <GhostButton title="+ Inyana" onPress={() => setModal("calf")} />
        </View>
      )}

      <FlatList
        data={safeAiRecords.slice().reverse()}
        keyExtractor={(ai) => ai?.id || Math.random().toString()}
        renderItem={({ item: ai }) => {
          if (!ai) return null;
          const animal = safeAnimals.find((a) => a && a.id === ai.animalId);
          const pd = safePdRecords.find((p) => p && p.aiId === ai.id);
          const calving = safeCalvingRecords.find((c) => c && c.aiId === ai.id);
          const steps = [
            { label: "AI", done: true, detail: `${ai.date || '—'} · ${ai.bull || '—'}`, synced: ai._synced },
            {
              label: "PD",
              done: !!pd,
              detail: pd ? `${pd.date || '—'} · ${pd.result || '—'}` : (ai.date ? `Bitegerejwe (${addDays(ai.date, PROTOCOL?.pdWindowStartDays || 60)}–${addDays(ai.date, PROTOCOL?.pdWindowEndDays || 90)})` : "Itariki ya AI ntiyabonetse"),
              synced: pd?._synced
            },
            {
              label: "Kubyara",
              done: !!calving,
              detail: calving ? (calving.date || '—') : (pd?.result === "Pregnant" && ai.date ? `Byitezwe ${addDays(ai.date, PROTOCOL?.gestationDays || 280)}` : (pd?.result === "Not pregnant" && ai.date ? `AI ntiyagenze — byitezwe kugaruka mu bushyuhe ${addDays(ai.date, PROTOCOL?.heatReturnAvgDays || 21)}` : "—")),
              synced: calving?._synced
            },
            { label: "Inyana", done: !!(calving?.calfIds?.length), detail: calving ? `${calving.calfIds?.length || 0}/${calving.calfCount}` : "—" },
          ];
          return (
            <Card>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "700", color: COLORS.ink }}>{animal?.name} <Mono style={{ fontSize: 11 }}>{animal?.id}</Mono></Text>
                  <SyncBadge synced={ai._synced} />
                </View>
                <StatusStamp status={ai.status} />
              </View>
              {steps.map((s, i) => (
                <View key={s.label} style={{ marginBottom: 6 }}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: s.done ? COLORS.success : COLORS.bg, borderWidth: 1, borderColor: s.done ? COLORS.success : COLORS.border, alignItems: "center", justifyContent: "center", marginRight: 8 }}>
                      <Text style={{ fontSize: 11, color: s.done ? "#fff" : COLORS.muted }}>{i + 1}</Text>
                    </View>
                    <Text style={{ fontSize: 12, color: COLORS.ink, width: 70 }}>{s.label}</Text>
                    <Text style={{ fontSize: 11, color: COLORS.muted, flex: 1 }}>{s.detail}</Text>
                    {s.done && s.synced !== undefined && <SyncBadge synced={s.synced} />}
                  </View>
                </View>
              ))}
            </Card>
          );
        }}
      />

      <Modal visible={modal === "ai"} title="AI Nshya" onClose={() => setModal(null)}>
        <AIForm farmers={safeFarmers} animals={safeAnimals} onClose={() => setModal(null)} onSave={async (d) => {
          try {
            await addAI(d);
            setModal(null);
          } catch (e) {
            alert("Kubika AI byanze: " + e.message);
          }
        }} />
      </Modal>
      <Modal visible={modal === "pd"} title="PD Nshya" onClose={() => setModal(null)}>
        <PDForm aiRecords={safeAiRecords} pdRecords={safePdRecords} animals={safeAnimals} onClose={() => setModal(null)} onSave={async (d) => {
          try {
            await addPD(d);
            setModal(null);
          } catch (e) {
            alert("Kubika PD byanze: " + e.message);
          }
        }} />
      </Modal>
      <Modal visible={modal === "calving"} title="Kubyara Gushya" onClose={() => setModal(null)}>
        <CalvingForm aiRecords={safeAiRecords} pdRecords={safePdRecords} calvingRecords={safeCalvingRecords} animals={safeAnimals} onClose={() => setModal(null)} onSave={async (d) => {
          try {
            await addCalving(d);
            setModal(null);
          } catch (e) {
            alert("Kubika kubyara byanze: " + e.message);
          }
        }} />
      </Modal>
      <Modal visible={modal === "calf"} title="Kwandikisha Inyana" onClose={() => setModal(null)}>
        <CalfForm calvingRecords={safeCalvingRecords} aiRecords={safeAiRecords} animals={safeAnimals} onClose={() => setModal(null)} onSave={async (d) => {
          try {
            await addCalf(d);
            setModal(null);
          } catch (e) {
            alert("Kwandika inyana byanze: " + e.message);
          }
        }} />
      </Modal>
    </View>
  );
}

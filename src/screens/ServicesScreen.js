import React, { useState } from "react";
import { View, Text, ScrollView, FlatList, TouchableOpacity, Image, Alert } from "react-native";
import { useVetlink } from "../store";
import {
  SectionHeader,
  PrimaryButton,
  GhostButton,
  InputField,
  DateField,
  Field,
  SelectField,
  Modal,
  StatusStamp,
  Mono,
  ImagePickerField,
  SyncBadge,
  Card
} from "../components";
import { COLORS } from "../theme";
import {
  SERVICE_TYPES,
  SERVICE_GROUPS,
  serviceLevel,
  isEvidenceRequired,
  fieldsForType,
  isViewOnlyRole,
  serviceDisplayLabel,
  EVIDENCE_TYPES,
  ISSUE_TYPES,
} from "../data";
import { today } from "../utils";
import { ServiceFieldsForm, missingRequiredFields, applyAutoFields, pdWindowHint } from "../serviceFields";

function FarmerRecallCard({ farmer }) {
  if (!farmer) return null;
  return (
    <View style={{ backgroundColor: COLORS.bg, borderRadius: 6, padding: 10, marginBottom: 12 }}>
      <Text style={{ fontSize: 13, fontWeight: "700", color: COLORS.ink }}>{farmer.name} <Mono style={{ fontSize: 11 }}>({farmer.id})</Mono></Text>
      <Text style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{farmer.village}, {farmer.cell}, {farmer.sector}, {farmer.district} · {farmer.phone}</Text>
    </View>
  );
}

/* =====================================================================
   SERVICE FORM — ikora ku bwoko bwose bwa serivisi ziri muri dictionary
   (Section 5-24). Level:
     animal   -> umworozi + amatungo (line imwe kuri buri tungo)
     farmer   -> umworozi gusa (advisory, insurance, certificate)
     facility -> ikigo/isoko (inspection, pharmacy) - umworozi si itegeko
   ===================================================================== */
function ServiceForm({ farmers = [], animals = [], aiRecords = [], calvingRecords = [], onSave }) {
  const [group, setGroup] = useState(SERVICE_GROUPS[0].group);
  const [type, setType] = useState("Kuvura");
  const [farmerId, setFarmerId] = useState("");
  const [date, setDate] = useState(today());
  const [lines, setLines] = useState([]);
  const [singleValues, setSingleValues] = useState({});
  const [evidenceUris, setEvidenceUris] = useState([]);
  const [evidenceType, setEvidenceType] = useState(EVIDENCE_TYPES[0]);

  const config = SERVICE_TYPES[type] || { fields: [] };
  const level = serviceLevel(type);
  const farmer = (farmers || []).find((f) => f.id === farmerId);
  const farmerAnimals = (animals || []).filter((a) => a.farmerId === farmerId);
  const usedIds = lines.map((l) => l.animalId).filter(Boolean);
  const groupTypes = (SERVICE_GROUPS.find((g) => g.group === group) || SERVICE_GROUPS[0]).types;

  const ctx = { animals, aiRecords, calvingRecords, serviceDate: date };

  const resetAll = () => { setLines([]); setSingleValues({}); };
  const selectType = (t) => {
    setType(t);
    setLines([]);
    setSingleValues(applyAutoFields(t, {}, ctx));
  };
  const selectGroup = (g) => {
    setGroup(g);
    const first = (SERVICE_GROUPS.find((x) => x.group === g) || SERVICE_GROUPS[0]).types[0];
    selectType(first);
  };
  const selectFarmer = (id) => { setFarmerId(id); setLines([]); };

  const addLine = () => {
    const next = farmerAnimals.find((a) => !usedIds.includes(a.id));
    setLines((ls) => {
      const newLine = { id: `L${ls.length}-${Date.now()}`, animalId: next?.id || "", fields: {} };
      newLine.fields = applyAutoFields(type, {}, { ...ctx, animalId: newLine.animalId });
      return [...ls, newLine];
    });
  };
  const removeLine = (lid) => setLines((ls) => ls.filter((l) => l.id !== lid));
  const updateLineFields = (lid, fields) => setLines((ls) => ls.map((l) => (
    l.id === lid ? { ...l, fields: applyAutoFields(type, fields, { ...ctx, animalId: l.animalId }) } : l
  )));

  /* ---------------- Validation (Section 34) ---------------- */
  const problems = [];
  if (!date) problems.push("Itariki ya serivisi");
  if (level !== "facility" && !farmerId) problems.push("Umworozi");
  if (level === "animal") {
    if (lines.length === 0) problems.push("Nta tungo ryatoranyijwe");
    lines.forEach((l, i) => {
      if (!l.animalId) problems.push(`Itungo #${i + 1}: Animal ID`);
      missingRequiredFields(type, l.fields).forEach((m) => problems.push(`Itungo #${i + 1}: ${m}`));
    });
  } else {
    missingRequiredFields(type, singleValues).forEach((m) => problems.push(m));
  }
  const canSave = problems.length === 0;

  const buildPayload = (status) => {
    if (level === "animal") {
      return lines.map((l) => ({
        type, farmerId, animalId: l.animalId, date, status,
        fields: applyAutoFields(type, l.fields, { ...ctx, animalId: l.animalId }),
        evidenceUris, evidenceType,
      }));
    }
    return [{
      type, farmerId: farmerId || "", animalId: "", date, status,
      fields: applyAutoFields(type, singleValues, ctx),
      evidenceUris, evidenceType,
    }];
  };

  const submit = (status) => {
    if (isEvidenceRequired(type) && evidenceUris.length === 0 && status === "Submitted") {
      Alert.alert(
        "Ikimenyetso gisabwa",
        `Serivisi "${config.label || type}" isaba ikimenyetso (evidence). Ongeraho ifoto, cyangwa ubike nka Draft uzayongeraho nyuma.`,
        [{ text: "Sawa" }]
      );
      return;
    }
    onSave(buildPayload(status));
  };

  const pdHintFor = (l) => {
    if (type !== "PD") return null;
    const ai = aiRecords.find((a) => a.id === l.fields?.aiId);
    if (!ai) return null;
    return pdWindowHint(ai.date, l.fields?.method);
  };

  return (
    <ScrollView>
      <Field label="Icyiciro cya serivisi" required>
        <SelectField value={group} options={SERVICE_GROUPS.map((g) => g.group)} onSelect={selectGroup} />
      </Field>
      <Field label="Ubwoko bwa serivisi" required>
        <SelectField
          value={type}
          options={groupTypes.map((t) => ({ value: t, label: SERVICE_TYPES[t]?.label || t }))}
          onSelect={selectType}
        />
      </Field>
      <Field label="Itariki ya serivisi" required><DateField value={date} onChangeText={setDate} /></Field>

      <Field label={level === "facility" ? "Umworozi/Nyir'ikigo (si itegeko)" : "Umworozi (Farmer ID / izina)"} required={level !== "facility"}>
        <SelectField
          value={farmerId}
          placeholder="— Hitamo umworozi —"
          options={(farmers || []).map((f) => ({ value: f.id, label: `${f.id} — ${f.name}` }))}
          onSelect={selectFarmer}
        />
      </Field>
      <FarmerRecallCard farmer={farmer} />

      {/* ---------- LEVEL: ANIMAL ---------- */}
      {level === "animal" && farmerId && (
        <View style={{ borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted }}>Amatungo ({lines.length})</Text>
            <TouchableOpacity onPress={addLine} disabled={usedIds.length >= farmerAnimals.length} style={{ minHeight: 44, paddingHorizontal: 8, justifyContent: "center" }}>
              <Text style={{ color: COLORS.primary, fontSize: 13, fontWeight: "600" }}>+ Ongeramo itungo</Text>
            </TouchableOpacity>
          </View>
          {farmerAnimals.length === 0 && (
            <Text style={{ fontSize: 12, color: COLORS.muted }}>Uyu mworozi nta tungo yanditse. Banza umwandikishirize itungo.</Text>
          )}

          {lines.map((l, idx) => {
            const hint = pdHintFor(l);
            return (
              <View key={l.id} style={{ backgroundColor: COLORS.bg, borderRadius: 6, padding: 10, marginBottom: 10 }}>
                <Text style={{ fontSize: 12, fontWeight: "700", marginBottom: 4, color: COLORS.ink }}>Itungo #{idx + 1}</Text>
                <SelectField
                  value={l.animalId}
                  placeholder="— Hitamo itungo —"
                  options={farmerAnimals
                    .filter((a) => a.id === l.animalId || !usedIds.includes(a.id))
                    .map((a) => ({ value: a.id, label: `${a.id} — ${a.name} (${a.earTag || "nta eartag"})` }))}
                  onSelect={(v) => setLines((ls) => ls.map((x) => (x.id === l.id ? { ...x, animalId: v } : x)))}
                />

                <ServiceFieldsForm
                  type={type}
                  values={l.fields}
                  onChange={(vals) => updateLineFields(l.id, vals)}
                  ctx={{ ...ctx, animalId: l.animalId }}
                />

                {hint ? <Text style={{ fontSize: 10, color: COLORS.accent, marginTop: 6 }}>{hint}</Text> : null}

                <TouchableOpacity onPress={() => removeLine(l.id)} style={{ alignSelf: "flex-end", padding: 6, marginTop: 6 }}>
                  <Text style={{ color: COLORS.danger, fontSize: 13 }}>Kuraho</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      )}

      {/* ---------- LEVEL: FARMER / FACILITY ---------- */}
      {level !== "animal" && (
        <View style={{ borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 4 }}>
          <ServiceFieldsForm
            type={type}
            values={singleValues}
            onChange={(vals) => setSingleValues(applyAutoFields(type, vals, ctx))}
            ctx={ctx}
          />
        </View>
      )}

      {/* ---------- EVIDENCE (Section 25) ---------- */}
      <View style={{ marginTop: 16, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10 }}>
        <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 6 }}>
          Ibimenyetso (Evidence){isEvidenceRequired(type) ? " — birasabwa *" : ""}
        </Text>
        <SelectField value={evidenceType} options={EVIDENCE_TYPES} onSelect={setEvidenceType} />
        <ImagePickerField
          label="Fata / hitamo ifoto y'ikimenyetso"
          onImagePicked={(uri) => setEvidenceUris((p) => [...p, uri])}
        />
        {evidenceUris.length > 0 && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            {evidenceUris.map((u, i) => (
              <TouchableOpacity key={i} onLongPress={() => setEvidenceUris((p) => p.filter((_, x) => x !== i))}>
                <Image source={{ uri: u }} style={{ width: 64, height: 64, borderRadius: 4 }} />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* ---------- Ibisabwa bitujuje ---------- */}
      {problems.length > 0 && (
        <View style={{ marginTop: 12, padding: 10, backgroundColor: COLORS.dangerSoft, borderRadius: 6 }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: COLORS.danger, marginBottom: 4 }}>Ibisabwa bitarujujwe:</Text>
          {problems.slice(0, 6).map((p, i) => (
            <Text key={i} style={{ fontSize: 11, color: COLORS.danger }}>• {p}</Text>
          ))}
          {problems.length > 6 && <Text style={{ fontSize: 11, color: COLORS.danger }}>• (n'ibindi {problems.length - 6})</Text>}
        </View>
      )}

      <View style={{ marginTop: 12, marginBottom: 24, gap: 8 }}>
        <PrimaryButton title="Ohereza (Submit)" onPress={() => submit("Submitted")} disabled={!canSave} />
        <GhostButton title="Bika nka Draft (offline)" onPress={() => onSave(buildPayload("Draft"))} />
      </View>
    </ScrollView>
  );
}

/* =====================================================================
   SERVICE DETAIL — verification workflow (Section 26/27)
   ===================================================================== */
/* =====================================================================
   SERVICE DETAIL — verification workflow (Section 26/27)

   Uburyo bwo kwemeza: Practitioner (Draft/Submit) -> VSM (Approve/Return) ->
   SARO (Verify/Return) -> DARO (Consolidate/Return + Comment).
   Buri cyiciro gifite UMUNTU UMWE wemerewe gukora ikintu icyo ari cyo cyose:
   ntabwo ari ukuba atari "readOnly" muri rusange (DARO/ADMIN bakoresha
   izindi za app nka view-only, ariko DARO ni actor MUKURU muri iyi workflow
   — agomba kubasha Consolidate no gushyiraho comments).

   `readOnly` (optional): iyo watanzwe na true, ihagarika BYOSE (nta na kimwe
   gikorwa), uko EvidenceScreen ikoresha iyi component nka viewer gusa.
   Aho kutayitanga (cyangwa gutanga false), buri gikorwa kigenzurwa ukurikije
   urwego (role) n'imimerere (status) by'inyandiko — ntabwo bigenzurwa na
   "isViewOnlyRole" muri rusange, kuko iyo yakuraga DARO ububasha bwose.
   ===================================================================== */
export const WORKFLOW_ROLES = ["Umuganga (Practitioner)", "VSM", "SARO", "DARO"];
export const NEXT_ACTOR = { Draft: "Umuganga (Practitioner)", Submitted: "VSM", "VSM Approved": "SARO", "SARO Verified": "DARO" };
const RETURN_TARGET = { VSM: "Umuganga (Practitioner)", SARO: "VSM", DARO: "SARO" };

export function ServiceDetail({
  service,
  farmers = [],
  animals = [],
  currentRole,
  currentPractitioner,
  readOnly,
  onAddEvidence,
  onAdvance,
  onReturn,
  onResubmit,
  onAddComment,
  correctiveActions = [],
  onAddCorrectiveAction
}) {
  const [comment, setComment] = useState("");
  const [returnReason, setReturnReason] = useState("");
  const [showReturn, setShowReturn] = useState(false);
  const [newCa, setNewCa] = useState({ issueType: ISSUE_TYPES[0], description: "" });
  if (!service) return null;

  const farmer = farmers.find((f) => f.id === service.farmerId);
  const animal = animals.find((a) => a.id === service.animalId);
  const dict = fieldsForType(service.type);
  const labelFor = (k) => dict.find((f) => f.key === k)?.label || k;
  const display = (v) => Array.isArray(v) ? v.join(", ") : typeof v === "boolean" ? (v ? "Yego" : "Oya") : String(v);

  const isOwner = !service.practitioner || !currentPractitioner || service.practitioner === currentPractitioner;
  const canParticipate = !readOnly && WORKFLOW_ROLES.includes(currentRole);
  const canAddEvidence = !readOnly && ["Umuganga (Practitioner)", "VSM", "SARO"].includes(currentRole);

  const canSubmitDraft = canParticipate && service.status === "Draft" && currentRole === "Umuganga (Practitioner)" && isOwner;
  const canAdvanceVsm = canParticipate && service.status === "Submitted" && currentRole === "VSM";
  const canAdvanceSaro = canParticipate && service.status === "VSM Approved" && currentRole === "SARO";
  const canAdvanceDaro = canParticipate && service.status === "SARO Verified" && currentRole === "DARO";
  const canReturn = canParticipate && ["Submitted", "VSM Approved", "SARO Verified"].includes(service.status) && currentRole === NEXT_ACTOR[service.status];
  const canResubmit = canParticipate && String(service.status || "").startsWith("Returned") && currentRole === "Umuganga (Practitioner)" && isOwner;
  const canComment = canParticipate && !!onAddComment;

  const awaiting = NEXT_ACTOR[service.status];

  return (
    <ScrollView style={{ paddingBottom: 20 }}>
      <View style={{ marginBottom: 16 }}>
        <Text style={{ fontSize: 18, fontWeight: "700", color: COLORS.ink }}>{serviceDisplayLabel(service)}</Text>
        <Mono style={{ fontSize: 12, color: COLORS.muted }}>{service.id}</Mono>
        <StatusStamp status={service.status} />
        {awaiting && (
          <Text style={{ fontSize: 11, color: COLORS.muted, marginTop: 4 }}>
            Bitegereje: <Text style={{ fontWeight: "700", color: COLORS.ink }}>{awaiting}</Text>
          </Text>
        )}
      </View>

      <Card>
        <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 4 }}>Umworozi n'Itungo</Text>
        <Text style={{ fontWeight: "600" }}>{farmer?.name || "—"} ({service.farmerId || "—"})</Text>
        <Text style={{ fontSize: 12, color: COLORS.muted }}>{farmer?.village}, {farmer?.cell}, {farmer?.sector}</Text>
        {service.animalId ? (
          <View>
            <View style={{ height: 1, backgroundColor: COLORS.border, marginVertical: 8 }} />
            <Text style={{ fontWeight: "600" }}>{animal?.name || "—"} ({service.animalId})</Text>
            <Text style={{ fontSize: 12, color: COLORS.muted }}>{animal?.species} · {animal?.breed} · {animal?.earTag}</Text>
          </View>
        ) : null}
      </Card>

      <Card>
        <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 4 }}>Amakuru ya Serivisi</Text>
        <Text>Itariki: {service.date}</Text>
        <Text>Umutanga: {service.practitioner}</Text>
        {service.vsmCompany ? <Text>VSM: {service.vsmCompany}</Text> : null}
        <View style={{ marginTop: 8, gap: 4 }}>
          {Object.entries(service.fields || {})
            .filter(([, v]) => v !== "" && v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0))
            .map(([k, v]) => (
              <View key={k} style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                <Text style={{ fontSize: 13, color: COLORS.muted, flex: 1 }}>{labelFor(k)}:</Text>
                <Text style={{ fontSize: 13, fontWeight: "600", color: COLORS.ink, flex: 1, textAlign: "right" }}>{display(v)}</Text>
              </View>
            ))}
        </View>
        {service.discrepancy ? (
          <View style={{ marginTop: 10, padding: 8, backgroundColor: "#FFF5F5", borderRadius: 4, borderWidth: 1, borderColor: "#FEB2B2" }}>
            <Text style={{ color: COLORS.danger, fontWeight: "700", fontSize: 12 }}>IMPAMVU YASUBIJWE:</Text>
            <Text style={{ color: COLORS.danger, fontSize: 12 }}>{service.discrepancy}</Text>
          </View>
        ) : null}
      </Card>

      <Card>
        <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 8 }}>
          Ibimenyetso (Evidence){isEvidenceRequired(service.type) ? " — birasabwa" : ""}
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
          {(service.evidence || []).map((e, i) => (
            <Image key={i} source={{ uri: e.url || e }} style={{ width: 80, height: 80, borderRadius: 4, backgroundColor: COLORS.bg }} />
          ))}
          {!(service.evidence || []).length && <Text style={{ fontSize: 12, color: COLORS.muted }}>Nta kimenyetso kirongerwaho.</Text>}
        </View>
        {canAddEvidence && onAddEvidence && (
          <ImagePickerField
            label="Ongeraho ifoto y'ikimenyetso"
            onImagePicked={async (uri) => {
              try { await onAddEvidence(service.id, uri); }
              catch (e) { Alert.alert("Ikosa", "Gushyiraho ifoto byanze: " + e.message); }
            }}
          />
        )}
      </Card>

      {(service.comments || []).length > 0 && (
        <Card>
          <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 6 }}>Ibitekerezo</Text>
          {service.comments.map((c, i) => (
            <View key={i} style={{ marginBottom: 6 }}>
              <Text style={{ fontSize: 12, color: COLORS.ink }}>{c.text}</Text>
              <Text style={{ fontSize: 10, color: COLORS.muted }}>{c.author} · {c.timestamp}</Text>
            </View>
          ))}
        </Card>
      )}

      {/* ---------- CORRECTIVE ACTIONS (Section 27) ---------- */}
      {correctiveActions.filter((ca) => ca.recordId === service.id).length > 0 && (
        <Card>
          <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 8 }}>
            Ibikosorwa (Corrective Actions)
          </Text>
          {correctiveActions
            .filter((ca) => ca.recordId === service.id)
            .map((ca, i) => (
              <View
                key={i}
                style={{
                  marginBottom: 10,
                  padding: 8,
                  backgroundColor: ca.status === "Open" ? COLORS.accentSoft : COLORS.successSoft,
                  borderRadius: 6,
                }}
              >
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontWeight: "700", fontSize: 12 }}>{ca.issueType}</Text>
                  <StatusStamp status={ca.status} />
                </View>
                <Text style={{ fontSize: 12, marginTop: 2 }}>{ca.description}</Text>
                <Text style={{ fontSize: 10, color: COLORS.muted, marginTop: 4 }}>
                  Byatanzwe na: {ca.raisedByName} · Tariki ntarengwa: {ca.dueDate}
                </Text>
              </View>
            ))}
        </Card>
      )}

      {canParticipate && ["SARO", "DARO"].includes(currentRole) && (
        <Card>
          <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 8 }}>
            Tanga igikosorwa (Raise Corrective Action)
          </Text>
          <Field label="Ubwoko bw'ikibazo">
            <SelectField
              value={newCa.issueType}
              options={ISSUE_TYPES}
              onSelect={(v) => setNewCa({ ...newCa, issueType: v })}
            />
          </Field>
          <InputField
            placeholder="Ibisobanuro ku gikwiriye gukosorwa..."
            value={newCa.description}
            onChangeText={(v) => setNewCa({ ...newCa, description: v })}
            multiline
          />
          <View style={{ marginTop: 8 }}>
            <PrimaryButton
              title="Ohereza Igikosorwa"
              size="compact"
              onPress={async () => {
                if (!newCa.description) return;
                try {
                  await onAddCorrectiveAction({
                    recordId: service.id,
                    issueType: newCa.issueType,
                    description: newCa.description,
                    assignedTo: service.practitioner,
                  });
                  setNewCa({ issueType: ISSUE_TYPES[0], description: "" });
                  Alert.alert("Byoherejwe", "Igikosorwa cyamaze gutangwa.");
                } catch (e) {
                  Alert.alert("Ikosa", "Gutanga igikosorwa byanze: " + e.message);
                }
              }}
              disabled={!newCa.description}
            />
          </View>
        </Card>
      )}

      {canParticipate && (
        <View style={{ marginTop: 12, gap: 8 }}>
          {canSubmitDraft && (
            <PrimaryButton title="Ohereza (Submit)" onPress={() => onAdvance && onAdvance("Submitted")} />
          )}
          {canAdvanceVsm && (
            <PrimaryButton title="Emeza (VSM Approved)" onPress={() => onAdvance("VSM Approved")} />
          )}
          {canAdvanceSaro && (
            <PrimaryButton title="Verify (SARO Verified)" onPress={() => onAdvance("SARO Verified")} />
          )}
          {canAdvanceDaro && (
            <PrimaryButton title="Consolidate (DARO Consolidated)" onPress={() => onAdvance("DARO Consolidated")} />
          )}

          {canReturn && !showReturn && (
            <GhostButton title={`Subiza inyuma kuri ${RETURN_TARGET[currentRole]}`} onPress={() => setShowReturn(true)} />
          )}

          {canResubmit && (
            <PrimaryButton title="Resubmit (Ohereza nanone)" onPress={onResubmit} />
          )}

          {canComment && (
            <View style={{ marginTop: 8 }}>
              <InputField placeholder="Andika icyitonderwa..." value={comment} onChangeText={setComment} multiline />
              <GhostButton title="Ongeraho icyitonderwa" onPress={() => { if (comment) { onAddComment(comment); setComment(""); } }} />
            </View>
          )}
        </View>
      )}

      {showReturn && (
        <View style={{ marginTop: 12, padding: 12, backgroundColor: COLORS.bg, borderRadius: 8 }}>
          <InputField placeholder="Impamvu yo gusubiza inyuma..." value={returnReason} onChangeText={setReturnReason} multiline />
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <PrimaryButton
              title="Ohereza"
              onPress={() => {
                onReturn(returnReason, `Returned to ${RETURN_TARGET[currentRole]}`);
                setShowReturn(false);
              }}
              disabled={!returnReason}
            />
            <GhostButton title="Hagarika" onPress={() => setShowReturn(false)} />
          </View>
        </View>
      )}
    </ScrollView>
  );
}

/* ===================================================================== */
export default function ServicesScreen() {
  const {
    farmers = [], animals = [], services = [], aiRecords = [], calvingRecords = [], correctiveActions = [],
    addService, currentRole, currentPractitioner, advanceService, returnService, resubmitService, addComment, addEvidenceToService,
    addCorrectiveAction, syncError, syncInfo = {}, isDemoMode
  } = useVetlink() || {};
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [filterType, setFilterType] = useState("");
  const selectedService = (services || []).find((s) => s.id === selected);
  const readOnly = isViewOnlyRole(currentRole);

  const visible = (services || []).filter((s) => !filterType || s.type === filterType);

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <SectionHeader title="Serivisi" subtitle="Standard + specialized record tools (Section 5–24)" />
      {!readOnly && <PrimaryButton title="+ Serivisi nshya" onPress={() => setShowForm(true)} />}

      <View style={{ marginTop: 10 }}>
        <SelectField
          value={filterType}
          placeholder="Ubwoko bwose bwa serivisi"
          options={[{ value: "", label: "Ubwoko bwose" }, ...Object.keys(SERVICE_TYPES).map((t) => ({ value: t, label: SERVICE_TYPES[t].label }))]}
          onSelect={setFilterType}
        />
      </View>

      {/* Uburyo bwo kugenzura: ni serivisi zingahe zavuye muri Firestore, kandi ni kuri seriveri cyangwa kuri telefone? */}
      <Text style={{ fontSize: 11, color: COLORS.muted, marginTop: 8 }}>
        Serivisi: {visible.length}{filterType ? ` / ${(services || []).length}` : ""}
        {isDemoMode ? " · DEMO (amakuru y'icyitegererezo gusa)" : ""}
        {!isDemoMode && syncInfo.services?.fromCache ? " · ⚠ ziturutse kuri telefone, seriveri ntiragera" : ""}
      </Text>
      {!!syncError && !isDemoMode && (
        <Text style={{ fontSize: 11, color: COLORS.danger, marginTop: 2 }}>Ikosa rya sync: {syncError}</Text>
      )}

      <FlatList
        style={{ marginTop: 12 }}
        data={visible.slice().reverse()}
        keyExtractor={(s) => s?.id || Math.random().toString()}
        ListEmptyComponent={<Text style={{ color: COLORS.muted, textAlign: "center", marginTop: 24 }}>Nta serivisi iraboneka.</Text>}
        renderItem={({ item: s }) => {
          if (!s) return null;
          return (
            <TouchableOpacity onPress={() => setSelected(s.id)} style={{ backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 12, marginBottom: 8 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "700", color: COLORS.ink }}>{serviceDisplayLabel(s)}</Text>
                  <Mono style={{ fontSize: 11, color: COLORS.muted }}>{s.id} · {s.animalId || s.farmerId} · {s.date}</Mono>
                  <SyncBadge synced={s._synced} />
                </View>
                <StatusStamp status={s.status} />
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <Modal visible={showForm} title="Kwandika Serivisi" onClose={() => setShowForm(false)}>
        <ServiceForm
          farmers={farmers} animals={animals} aiRecords={aiRecords} calvingRecords={calvingRecords}
          onSave={async (payload) => {
            try {
              await addService(payload);
              setShowForm(false);
            } catch (e) {
              Alert.alert("Ikosa", "Kubika serivisi byanze: " + e.message);
            }
          }}
        />
      </Modal>

      <Modal visible={!!selectedService} title="Amakuru ya Serivisi" onClose={() => setSelected(null)}>
        {selectedService && (
          <ServiceDetail
            service={selectedService}
            farmers={farmers}
            animals={animals}
            currentRole={currentRole}
            currentPractitioner={currentPractitioner}
            correctiveActions={correctiveActions}
            onAddCorrectiveAction={addCorrectiveAction}
            onAdvance={(next) => advanceService(selectedService.id, next)}
            onReturn={(reason, status) => returnService(selectedService.id, reason, status)}
            onResubmit={() => resubmitService(selectedService.id)}
            onAddEvidence={addEvidenceToService}
            onAddComment={(text) => addComment(selectedService.id, text)}
          />
        )}
      </Modal>
    </View>
  );
}

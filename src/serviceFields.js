/* =====================================================================
   VETLINK — SERVICE FIELD ENGINE
   Iyi file ihindura "data dictionary" (SERVICE_TYPES muri data.js) ikayigira
   form nyayo ku murima: skip logic (dependsOn), validation (required),
   n'ibarurwa ryikora (auto-calculations) nk'uko Section 17 ibiteganya.
   ===================================================================== */
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { InputField, DateField, TimeField, SelectField, MultiSelectChips } from "./components";
import { COLORS } from "./theme";
import { PROTOCOL, fieldsForType, sectionsForType, pdWindowForMethod, SERVICE_TYPES } from "./data";
import { addDays, genServiceId } from "./utils";

/* ---------- Skip logic (Section: KoboToolbox relevance) ---------- */
export function isFieldVisible(field, values = {}) {
  if (!field.dependsOn) return true;
  const { key, value } = field.dependsOn;
  const current = values[key];
  if (typeof value === "boolean") return !!current === value;
  return current === value;
}

export function visibleFields(type, values = {}) {
  return fieldsForType(type).filter((f) => isFieldVisible(f, values));
}

/* ---------- Validation (Section 34 — Data Quality Rules) ---------- */
export function missingRequiredFields(type, values = {}) {
  return visibleFields(type, values)
    .filter((f) => f.required)
    .filter((f) => {
      const v = values[f.key];
      if (f.type === "bool") return v === undefined || v === null;
      if (f.type === "multiselect") return !Array.isArray(v) || v.length === 0;
      return v === undefined || v === null || String(v).trim() === "";
    })
    .map((f) => f.label);
}

export function isTypeComplete(type, values = {}) {
  return missingRequiredFields(type, values).length === 0;
}

/* ---------- Auto-calculations (Section 17 & 35) ----------
   Amatariki akurikira ntagomba kwandikwa n'intoki iyo protocol ibasha
   kuyabara. Umukoresha ashobora kuyahindura nyuma. */
export function applyAutoFields(type, values = {}, ctx = {}) {
  const next = { ...values };
  const { aiRecords = [], serviceDate } = ctx;

  const config = SERVICE_TYPES[type];

  try {
    // Generate ID automatically if the first field is readOnly and empty
    const firstField = config?.fields?.[0];
    if (firstField?.readOnly && !next[firstField.key] && config?.prefix) {
      next[firstField.key] = genServiceId(config.prefix);
    }

    if (type === "PD") {
      const ai = aiRecords.find((a) => a.id === next.aiId);
      if (ai && next.result === "Pregnant" && !next.expectedCalvingDate) {
        next.expectedCalvingDate = addDays(ai.date, PROTOCOL.gestationDays);
      }
      if (ai && next.result === "Not pregnant" && !next.nextCheckDate) {
        next.nextCheckDate = addDays(serviceDate || ai.date, PROTOCOL.heatReturnAvgDays);
      }
    }

    if (type === "Calving") {
      const ai = aiRecords.find((a) => a.id === next.aiId);
      if (ai && !next.expectedDate) next.expectedDate = addDays(ai.date, PROTOCOL.gestationDays);
    }

    if (type === "Gukingira" && serviceDate && !next.nextDueDate) {
      next.nextDueDate = addDays(serviceDate, PROTOCOL.vaccinationDefaultIntervalDays);
    }

    if (type === "Deworming" && serviceDate && !next.nextDueDate) {
      next.nextDueDate = addDays(serviceDate, PROTOCOL.dewormingDefaultIntervalDays);
    }
  } catch (err) {
    console.error("Auto-calculation failed for type:", type, err.message);
    // Keep next as-is, don't crash the form
  }

  return next;
}

/* PD window ihabwa umuganga nk'inama (Section 17) */
export function pdWindowHint(aiDate, method) {
  if (!aiDate) return "";
  const w = pdWindowForMethod(method);
  return `PD window: ${addDays(aiDate, w.start)} → ${addDays(aiDate, w.end)} (iminsi ${w.start}–${w.end})`;
}

/* ---------- Single field input ---------- */
export function ServiceFieldInput({ field, value, onChange, ctx = {} }) {
  const { animals = [], aiRecords = [], calvingRecords = [], animalId } = ctx;

  switch (field.type) {
    case "select":
      return (
        <SelectField
          value={value || ""}
          placeholder={`— ${field.label} —`}
          options={field.options || []}
          onSelect={onChange}
        />
      );

    case "multiselect":
      return (
        <MultiSelectChips
          options={field.options || []}
          value={Array.isArray(value) ? value : []}
          onChange={onChange}
        />
      );

    case "bool":
      return (
        <TouchableOpacity
          onPress={() => onChange(!value)}
          style={{ flexDirection: "row", alignItems: "center", minHeight: 44 }}
        >
          <Text style={{ fontSize: 18, marginRight: 8 }}>{value ? "☑" : "☐"}</Text>
          <Text style={{ fontSize: 13, color: COLORS.ink, flex: 1 }}>{value ? "Yego" : "Oya"}</Text>
        </TouchableOpacity>
      );

    case "date":
      return <DateField value={value || ""} onChangeText={onChange} />;

    case "time":
      return <TimeField value={value || ""} onChangeText={onChange} />;

    case "number":
      return (
        <InputField
          placeholder={field.label}
          value={value === undefined || value === null ? "" : String(value)}
          onChangeText={onChange}
          keyboardType="numeric"
        />
      );

    case "textarea":
      return (
        <InputField
          placeholder={field.label}
          value={value || ""}
          onChangeText={onChange}
          multiline
        />
      );

    case "ai_link": {
      const valid = (aiRecords || []).filter((a) => !animalId || a.animalId === animalId);
      return (
        <SelectField
          value={value || ""}
          placeholder="— Hitamo AI Attempt —"
          options={valid.map((a) => ({ value: a.id, label: `${a.date} · ${a.bull || a.bullCode || "Nta Bull ID"}` }))}
          onSelect={onChange}
        />
      );
    }

    case "calving_link": {
      const valid = (calvingRecords || []).filter((c) => !animalId || c.animalId === animalId);
      return (
        <SelectField
          value={value || ""}
          placeholder="— Hitamo Calving Event —"
          options={valid.map((c) => ({ value: c.id, label: `Kubyara kuri ${c.date}` }))}
          onSelect={onChange}
        />
      );
    }

    case "animal_link": {
      return (
        <SelectField
          value={value || ""}
          placeholder="— Hitamo itungo —"
          options={(animals || []).map((a) => ({ value: a.id, label: `${a.id} — ${a.name}` }))}
          onSelect={onChange}
        />
      );
    }

    default:
      return (
        <InputField
          placeholder={field.label}
          value={value === undefined ? "" : String(value)}
          onChangeText={onChange}
          editable={!field.readOnly}
          style={field.readOnly ? { backgroundColor: COLORS.bg, color: COLORS.muted } : {}}
        />
      );
  }
}

/* ---------- Whole form body for one service type ---------- */
export function ServiceFieldsForm({ type, values = {}, onChange, ctx = {} }) {
  const sections = sectionsForType(type);
  const update = (key, v) => onChange({ ...values, [key]: v });

  return (
    <View>
      {sections.map((section) => {
        const fields = visibleFields(type, values).filter((f) => (f.section || "Amakuru") === section);
        if (fields.length === 0) return null;
        return (
          <View key={section} style={{ marginTop: 12 }}>
            <Text style={{ fontSize: 10, textTransform: "uppercase", fontWeight: "700", color: COLORS.muted, letterSpacing: 0.5, marginBottom: 6 }}>
              {section}
            </Text>
            {fields.map((f) => (
              <View key={f.key} style={{ marginBottom: 8 }}>
                <Text style={{ fontSize: 12, color: COLORS.ink, marginBottom: 4 }}>
                  {f.label}{f.required ? <Text style={{ color: COLORS.danger }}> *</Text> : null}
                </Text>
                <ServiceFieldInput field={f} value={values[f.key]} onChange={(v) => update(f.key, v)} ctx={ctx} />
                {f.help ? <Text style={{ fontSize: 10, color: COLORS.muted, marginTop: 2 }}>{f.help}</Text> : null}
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}

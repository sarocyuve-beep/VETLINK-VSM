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
  Chip,
  Modal,
  ImagePickerField,
} from "../components";
import { COLORS } from "../theme";
import {
  DISTRICTS,
  SPECIES_LIST,
  INSURANCE_COVER_TYPES,
  isViewOnlyRole,
  provinceOfDistrict,
} from "../data";

/* =====================================================================
   FARMER MASTER RECORD — Section 7
   Identity · Location · Livestock · Insurance · Status · Audit
   ===================================================================== */
function FarmerForm({ onSave }) {
  const [form, setForm] = useState({
    name: "", gender: "", nationalId: "", phone: "", altPhone: "",
    farmerType: "Umworozi ku giti cye",
    district: "Musanze", sector: "", cell: "", village: "",
    species: [], herdSize: "",
    insuranceEnrolled: false, insurer: "", policyNo: "", coverType: "", insuranceValidTo: "",
    status: "active", notes: "", image: null,
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const sectors = Object.keys(DISTRICTS[form.district] || {});
  const cells = Object.keys(DISTRICTS[form.district]?.[form.sector] || {});
  const villages = DISTRICTS[form.district]?.[form.sector]?.[form.cell] || [];
  const toggleSpecies = (sp) =>
    setForm((f) => ({ ...f, species: f.species.includes(sp) ? f.species.filter((s) => s !== sp) : [...f.species, sp] }));

  const canSave =
    form.name && form.gender && form.nationalId && form.phone &&
    form.sector && form.cell && form.village && form.species.length > 0 &&
    (!form.insuranceEnrolled || (form.insurer && form.policyNo));

  const save = () => {
    // Insurance ibikwa nk'igice kimwe (Section 7) kugira ngo igaragare kuri card
    const payload = {
      ...form,
      insurance: {
        enrolled: !!form.insuranceEnrolled,
        insurer: form.insurer,
        policyNo: form.policyNo,
        coverType: form.coverType,
        validTo: form.insuranceValidTo,
      },
    };
    onSave(payload);
  };

  return (
    <ScrollView>
      <ImagePickerField
        label="Ifoto y'umworozi:"
        image={form.image}
        onImagePicked={(uri) => set("image", uri)}
        onRemove={() => set("image", null)}
      />

      <Text style={{ fontSize: 10, textTransform: "uppercase", fontWeight: "700", color: COLORS.muted, marginTop: 8 }}>Identity</Text>
      <Field label="Amazina y'umworozi" required><InputField value={form.name} onChangeText={(t) => set("name", t)} /></Field>
      <Field label="Igitsina (Gender)" required>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Chip label="Gabo (M)" active={form.gender === "M"} onPress={() => set("gender", "M")} />
          <Chip label="Gore (F)" active={form.gender === "F"} onPress={() => set("gender", "F")} />
        </View>
      </Field>
      <Field label="Indangamuntu (National ID)" required>
        <InputField value={form.nationalId} onChangeText={(t) => set("nationalId", t)} keyboardType="numeric" placeholder="119XXXXXXXXXXXXX" />
      </Field>
      <Field label="Telefoni" required><InputField value={form.phone} onChangeText={(t) => set("phone", t)} keyboardType="phone-pad" placeholder="07XX XXX XXX" /></Field>
      <Field label="Indi telefoni (si itegeko)"><InputField value={form.altPhone} onChangeText={(t) => set("altPhone", t)} keyboardType="phone-pad" /></Field>
      <Field label="Ubwoko bw'umworozi">
        <SelectField
          value={form.farmerType}
          options={["Umworozi ku giti cye", "Koperative", "Ishuri/Ikigo", "Ferme nini", "Ikindi"]}
          onSelect={(v) => set("farmerType", v)}
        />
      </Field>

      <Text style={{ fontSize: 10, textTransform: "uppercase", fontWeight: "700", color: COLORS.muted, marginTop: 8 }}>Location</Text>
      <Field label="Akarere" required>
        <SelectField value={form.district} options={Object.keys(DISTRICTS)} onSelect={(v) => setForm({ ...form, district: v, sector: "", cell: "", village: "" })} />
      </Field>
      <Field label="Umurenge" required>
        <SelectField value={form.sector} options={sectors} onSelect={(v) => setForm({ ...form, sector: v, cell: "", village: "" })} />
      </Field>
      <Field label="Akagari" required>
        <SelectField value={form.cell} options={cells} onSelect={(v) => setForm({ ...form, cell: v, village: "" })} />
      </Field>
      <Field label="Umudugudu" required>
        <SelectField value={form.village} options={villages} onSelect={(v) => set("village", v)} />
      </Field>

      <Text style={{ fontSize: 10, textTransform: "uppercase", fontWeight: "700", color: COLORS.muted, marginTop: 8 }}>Livestock</Text>
      <Field label="Ubworozi" required>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {SPECIES_LIST.map((sp) => <Chip key={sp} label={sp} active={form.species.includes(sp)} onPress={() => toggleSpecies(sp)} />)}
        </View>
      </Field>
      <Field label="Umubare w'amatungo yose afite"><InputField value={form.herdSize} onChangeText={(t) => set("herdSize", t)} keyboardType="numeric" /></Field>

      <Text style={{ fontSize: 10, textTransform: "uppercase", fontWeight: "700", color: COLORS.muted, marginTop: 8 }}>Insurance</Text>
      <Field label="Yiyandikishije mu bwishingizi?">
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Chip label="Yego" active={form.insuranceEnrolled === true} onPress={() => set("insuranceEnrolled", true)} />
          <Chip label="Oya" active={form.insuranceEnrolled === false} onPress={() => set("insuranceEnrolled", false)} />
        </View>
      </Field>
      {form.insuranceEnrolled && (
        <View>
          <Field label="Sosiyete y'ubwishingizi" required><InputField value={form.insurer} onChangeText={(t) => set("insurer", t)} /></Field>
          <Field label="Nomero ya polisi/icyemezo" required><InputField value={form.policyNo} onChangeText={(t) => set("policyNo", t)} /></Field>
          <Field label="Ubwoko bw'ubwishingizi"><SelectField value={form.coverType} options={INSURANCE_COVER_TYPES} onSelect={(v) => set("coverType", v)} /></Field>
          <Field label="Irangira"><DateField value={form.insuranceValidTo} onChangeText={(t) => set("insuranceValidTo", t)} /></Field>
        </View>
      )}

      <Text style={{ fontSize: 10, textTransform: "uppercase", fontWeight: "700", color: COLORS.muted, marginTop: 8 }}>Status</Text>
      <Field label="Imimerere ya dosiye">
        <SelectField value={form.status} options={[{ value: "active", label: "Ikora (Active)" }, { value: "inactive", label: "Itakora (Inactive)" }]} onSelect={(v) => set("status", v)} />
      </Field>
      <Field label="Icyitonderwa"><InputField value={form.notes} onChangeText={(t) => set("notes", t)} multiline /></Field>

      <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 8, marginTop: 8, marginBottom: 24 }}>
        <PrimaryButton title="Bika Umworozi" onPress={() => canSave && save()} disabled={!canSave} />
      </View>
    </ScrollView>
  );
}

function VerificationForm({ farmer, onVerify }) {
  const [form, setForm] = useState({
    afiteInka: null, // true/false
    yarituye: null,  // true/false
    notes: ""
  });

  const canSave = form.afiteInka !== null && form.yarituye !== null;

  return (
    <View style={{ paddingBottom: 20 }}>
      <Text style={{ fontSize: 13, color: COLORS.muted, marginBottom: 12 }}>
        Emeza amakuru y'umugenerwabikorwa: <Text style={{ fontWeight: "700", color: COLORS.ink }}>{farmer.name}</Text>
      </Text>

      <Field label="Ese uyu mugenerwabikorwa afite inka?" required>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Chip label="Yego" active={form.afiteInka === true} onPress={() => setForm({ ...form, afiteInka: true })} />
          <Chip label="Oya" active={form.afiteInka === false} onPress={() => setForm({ ...form, afiteInka: false })} />
        </View>
      </Field>

      <Field label="Ese uyu mugenerwabikorwa yarituye?" required>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Chip label="Yego" active={form.yarituye === true} onPress={() => setForm({ ...form, yarituye: true })} />
          <Chip label="Oya" active={form.yarituye === false} onPress={() => setForm({ ...form, yarituye: false })} />
        </View>
      </Field>

      <Field label="Icyitonderwa (Notes)">
        <InputField value={form.notes} onChangeText={(t) => setForm({ ...form, notes: t })} multiline placeholder="Andika andi makuru hano..." />
      </Field>

      <View style={{ marginTop: 12 }}>
        <PrimaryButton title="Emeza Amakuru" onPress={() => onVerify(form)} disabled={!canSave} />
      </View>
    </View>
  );
}

export default function FarmersScreen() {
  const { farmers = [], animals = [], addFarmer, verifyFarmer, currentRole } = useVetlink() || {};
  const [showForm, setShowForm] = useState(false);
  const [verifyTarget, setVerifyTarget] = useState(null);
  const [search, setSearch] = useState("");
  const readOnly = isViewOnlyRole(currentRole);

  const q = search.trim().toLowerCase();
  const visible = q
    ? farmers.filter((f) => [f.name, f.phone, f.nationalId, f.id, f.village].some((x) => String(x || "").toLowerCase().includes(q)))
    : farmers;

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <SectionHeader title="Aborozi (Girinka)" subtitle="Igenzura ry'aborozi ku rwego rw'Akagari n'Umudugudu" />
      {!readOnly && <PrimaryButton title="+ Umworozi mushya" onPress={() => setShowForm(true)} />}
      <View style={{ marginTop: 10 }}>
        <SearchInput placeholder="Shakisha: izina / telefoni / indangamuntu" value={search} onChangeText={setSearch} />
      </View>

      <FlatList
        style={{ marginTop: 12 }}
        data={visible}
        keyExtractor={(f) => f?.id || Math.random().toString()}
        ListEmptyComponent={<Text style={{ color: COLORS.muted, textAlign: "center", marginTop: 24 }}>Nta mworozi uraboneka.</Text>}
        renderItem={({ item: f }) => {
          if (!f) return null;
          const count = (animals || []).filter((a) => a.farmerId === f.id).length;
          const isVerified = !!f.verification;

          return (
            <PassportCard
              title={f.name}
              idLabel="Farmer ID"
              id={f.id}
              tone={isVerified ? COLORS.success : COLORS.primary}
              image={f.image}
              synced={f._synced}
              onPress={() => !isVerified && !readOnly && setVerifyTarget(f)}
              lines={[
                { k: "Indangamuntu", v: f.nationalId || "—" },
                { k: "Aho atuye", v: `${f.village}, ${f.cell}` },
                { k: "Status", v: isVerified ? "✅ YEMEJEWE" : "⏳ ITEGEREJE KWEMEZWA" },
                ...(isVerified ? [
                  { k: "Afite Inka?", v: f.verification.afiteInka ? "Yego" : "Oya" },
                  { k: "Yarituye?", v: f.verification.yarituye ? "Yego" : "Oya" },
                  { k: "Uwabyemeje", v: f.verification.verifiedByName },
                ] : [])
              ]}
            />
          );
        }}
      />

      {!readOnly && (
        <Modal visible={showForm} title="Kwandikisha Umworozi Mushya" onClose={() => setShowForm(false)}>
          <FarmerForm
            onSave={async (data) => {
              try {
                const { duplicates } = await addFarmer(data);
                setShowForm(false);
                if (duplicates && duplicates.length > 0) {
                  Alert.alert(
                    "Icyitonderwa: hari uwasa n'uyu",
                    `${data.name} asa na: ${duplicates.map((d) => `${d.name} (${d.id})`).join(", ")}. Nyamuneka reba niba atari uwo mworozi wamaze kwandikwa.`
                  );
                }
              } catch (e) {
                Alert.alert("Ikosa", "Kwandika umworozi byanze: " + e.message);
              }
            }}
          />
        </Modal>
      )}

      {verifyTarget && (
        <Modal visible={!!verifyTarget} title="Igenzura ry'Umugenerwabikorwa" onClose={() => setVerifyTarget(null)}>
          <VerificationForm
            farmer={verifyTarget}
            onVerify={async (verificationData) => {
              try {
                await verifyFarmer(verifyTarget.id, verificationData);
                setVerifyTarget(null);
              } catch (e) {
                Alert.alert("Ikosa", "Kwemeza umworozi byanze: " + e.message);
              }
            }}
          />
        </Modal>
      )}
    </View>
  );
}

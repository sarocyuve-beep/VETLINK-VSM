import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity, Alert } from "react-native";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { useVetlink } from "../store";
import { InputField, PrimaryButton, GhostButton, Card, Field, SelectField, MultiSelectChips } from "../components";
import { COLORS } from "../theme";
import { ROLES, ALL_DISTRICTS, DISTRICTS } from "../data";

export default function AuthScreen() {
  const { login, register, enterDemo } = useVetlink();
  const [mode, setMode] = useState(null); // null, 'real', 'demo'
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState(ROLES[0]);
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState(ALL_DISTRICTS[0]);
  const [license, setLicense] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [tin, setTin] = useState("");
  const [legalRep, setLegalRep] = useState("");
  const [vsmCompany, setVsmCompany] = useState("");
  const [vsmCompanyUid, setVsmCompanyUid] = useState("");
  const [vsmOptions, setVsmOptions] = useState([]);
  const [vsmLookupFailed, setVsmLookupFailed] = useState(false);
  const [sectors, setSectors] = useState([]);

  const districtSectors = DISTRICTS[district] ? Object.keys(DISTRICTS[district]) : [];
  const [sector, setSector] = useState(districtSectors[0] || "");

  // Umuganga (Practitioner) agomba guhitamo VSM ye kuri lisiti (Section 3:
  // "controlled lists wherever possible") aho kuyandika mu ntoki — kwandika
  // mu ntoki byatumaga VSM itamenya ko afite abaganga bategereje kwemezwa,
  // kuko izina ryandikwa n'umuganga rikeneye guhuza neza n'iryo VSM yakoresheje.
  useEffect(() => {
    if (role !== "Umuganga (Practitioner)") return;
    let cancelled = false;
    (async () => {
      try {
        const q = query(
          collection(db, "vsm_companies"),
          where("status", "==", "Approved"),
          where("district", "==", district)
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        const list = snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
        setVsmOptions(list);
        setVsmLookupFailed(false);
      } catch (e) {
        // Offline cyangwa nta VSM zaboneka — reka umuganga yandike izina mu ntoki
        if (!cancelled) setVsmLookupFailed(true);
      }
    })();
    return () => { cancelled = true; };
  }, [role, district]);

  const handleDistrictChange = (d) => {
    setDistrict(d);
    const s = DISTRICTS[d] ? Object.keys(DISTRICTS[d]) : [];
    setSector(s[0] || "");
    setSectors([]);
  };

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert("Ikosa", "Injiza imeri n'ijambo ry'ibanga.");
      return;
    }
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        const profileData = { name, role, email, district, phone };
        if (role === "Umuganga (Practitioner)") {
          if (!license) throw new Error("Andika nomero ya lisansi (License).");
          if (!vsmCompany) throw new Error("Hitamo VSM ukorera mu karere wahisemo, cyangwa uyandike mu ntoki.");
          Object.assign(profileData, { license, vsmCompany, vsmCompanyUid });
        } else if (role === "SARO") {
          Object.assign(profileData, { sector });
        } else if (role === "VSM") {
          if (!name) throw new Error("Andika izina rya VSM (Company Name).");
          if (!legalRep) throw new Error("Andika amazina y'uhagarariye VSM (MD/CEO).");
          if (!tin) throw new Error("Andika nomero ya TIN.");
          if (sectors.length === 0) throw new Error("Hitamo nibura umurenge umwe.");
          Object.assign(profileData, { name, legalRep, tin, sectors, sectorsStatus: "Pending" });
        }
        await register(email, password, profileData);
        Alert.alert("Byagenze neza", "Konti yaremwe! Niba uri DARO/ADMIN injira, abandi mutegereze kwemezwa.");
        setIsLogin(true);
      }
    } catch (e) {
      Alert.alert("Ikosa rya Login", e.message);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 60 }}>
        <View style={{ alignItems: "center", marginBottom: 24 }}>
          <Text style={{ fontSize: 32, fontWeight: "800", color: COLORS.primary }}>VETLINK</Text>
          <Text style={{ fontSize: 14, color: COLORS.muted }}>Rwanda Livestock Track & Sync</Text>
        </View>

        {!mode ? (
          <View style={{ gap: 16, marginTop: 20 }}>
            <PrimaryButton
              title="Koresha Real Mode (Login)"
              onPress={() => setMode('real')}
              icon="🔐"
            />
            <PrimaryButton
              title="Hita unjira nka Practitioner (Demo)"
              onPress={() => enterDemo("Umuganga (Practitioner)")}
              icon="🚀"
              tone="success"
            />
            <GhostButton
              title="Reba izindi Role za Demo"
              onPress={() => setMode('demo')}
            />
            <Text style={{ textAlign: 'center', color: COLORS.muted, fontSize: 12, marginTop: 10 }}>
              Hitamo 'Real' niba ushaka kwinjira kuri konti yawe, cyangwa ukanze kuri buto ya 'Practitioner (Demo)' niba ushaka guhita ureba porogaramu itanga serivisi zose z'uburumbuke byihuse.
            </Text>
          </View>
        ) : mode === 'demo' ? (
          <Card style={{ padding: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: "700", color: COLORS.ink, marginBottom: 16, textAlign: "center" }}>
              Hitamo urwego ushaka kureberaho (Demo)
            </Text>
            <View style={{ gap: 10 }}>
              {ROLES.map(r => (
                <PrimaryButton
                  key={r}
                  title={`Injira nka ${r}`}
                  onPress={() => enterDemo(r)}
                  tone="primary"
                  size="compact"
                />
              ))}
              <GhostButton title="Guma inyuma" onPress={() => setMode(null)} size="compact" />
            </View>
          </Card>
        ) : (
          <Card style={{ padding: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <TouchableOpacity onPress={() => setMode(null)}>
                <Text style={{ color: COLORS.primary, fontWeight: '600' }}>← Hitamo Mode (Real/Demo)</Text>
              </TouchableOpacity>
              <Text style={{ fontSize: 20, fontWeight: "700", color: COLORS.ink }}>
                {isLogin ? "Kwinjira" : "Kwiyandikisha"}
              </Text>
              <View style={{ width: 40 }} />
            </View>

            {!isLogin && (
              <>
                <Field label={role === "VSM" ? "Izina rya VSM (Company Name)" : "Amazina Yombi"} required>
                  <InputField value={name} onChangeText={setName} placeholder={role === "VSM" ? "VSM Musanze Ltd" : "Dr. Mugisha P."} />
                </Field>
                <Field label="Urwego (Role)" required>
                  <SelectField value={role} options={ROLES} onSelect={setRole} />
                </Field>
                {role === "VSM" && (
                  <>
                    <Field label="Uhagarariye VSM (MD/CEO)" required>
                      <InputField value={legalRep} onChangeText={setLegalRep} placeholder="Amazina y'uhagarariye VSM" />
                    </Field>
                    <Field label="TIN Number" required>
                      <InputField value={tin} onChangeText={setTin} placeholder="000XXXXXX" keyboardType="numeric" />
                    </Field>
                  </>
                )}
                {role === "VSM" ? null : (
                  <Field label="Akarere (District)" required>
                    <SelectField value={district} options={ALL_DISTRICTS} onSelect={handleDistrictChange} />
                  </Field>
                )}
                {role === "SARO" && (
                  <Field label="Umurenge (Sector)" required>
                    <SelectField value={sector} options={districtSectors} onSelect={setSector} />
                  </Field>
                )}
                {role === "VSM" && (
                  <>
                    <Field label="Imirenge uzakoreramo" required>
                      <MultiSelectChips options={districtSectors} value={sectors} onChange={setSectors} />
                    </Field>
                  </>
                )}
                {role === "Umuganga (Practitioner)" && (
                  <>
                    <Field label="Nomero ya Lisansi (License)" required>
                      <InputField value={license} onChangeText={setLicense} placeholder="RVC-P-XXX" />
                    </Field>
                    <Field label="Akarere ka VSM ukorera" required>
                      <SelectField
                        value={district}
                        options={ALL_DISTRICTS}
                        onSelect={handleDistrictChange}
                      />
                    </Field>
                    <Field label="VSM ukorera" required>
                      {vsmOptions.length > 0 ? (
                        <SelectField
                          value={vsmCompanyUid}
                          placeholder="— Hitamo VSM —"
                          options={vsmOptions.map((v) => ({ value: v.uid, label: v.name }))}
                          onSelect={(uid) => {
                            const v = vsmOptions.find((x) => x.uid === uid);
                            setVsmCompanyUid(uid);
                            setVsmCompany(v?.name || "");
                          }}
                        />
                      ) : (
                        <InputField
                          value={vsmCompany}
                          onChangeText={(t) => { setVsmCompany(t); setVsmCompanyUid(""); }}
                          placeholder="Andika izina rya VSM niba itarimo"
                        />
                      )}
                      {vsmLookupFailed && (
                        <Text style={{ fontSize: 11, color: COLORS.muted, marginTop: 4 }}>
                          Ntitwabashije gushaka lisiti ya VSM (offline?). Andika izina ryayo neza nk'uko ryanditswe.
                        </Text>
                      )}
                      {vsmOptions.length === 0 && !vsmLookupFailed && (
                        <Text style={{ fontSize: 11, color: COLORS.muted, marginTop: 4 }}>
                          Nta VSM zemejwe zabonetse muri aka karere. Andika izina ryayo neza mu ntoki.
                        </Text>
                      )}
                    </Field>
                  </>
                )}
                <Field label="Telefoni" required>
                  <InputField value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                </Field>
              </>
            )}

            <Field label="Imeri (Email)" required>
              <InputField value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            </Field>
            <Field label="Ijambo ry'ibanga" required>
              <InputField value={password} onChangeText={setPassword} secureTextEntry />
            </Field>

            <View style={{ marginTop: 10 }}>
              <PrimaryButton title={isLogin ? "Injira" : "Iyandikishe"} onPress={handleSubmit} />
            </View>

            <TouchableOpacity onPress={() => setIsLogin(!isLogin)} style={{ marginTop: 20, alignItems: "center" }}>
              <Text style={{ color: COLORS.primary, fontWeight: "600" }}>
                {isLogin ? "Nta konti ufite? Iyandikishe" : "Usanzwe ufite konti? Injira"}
              </Text>
            </TouchableOpacity>
          </Card>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

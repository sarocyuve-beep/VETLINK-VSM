import React, { useState } from "react";
import { View, Text, ScrollView, Alert, TouchableOpacity } from "react-native";
import { useVetlink } from "../store";
import { SectionHeader, Card, InputField, PrimaryButton, GhostButton, StatusStamp } from "../components";
import { COLORS } from "../theme";

/* ---------------- Ibisanzwe (shared bits) ---------------- */
const sectionTitle = { fontSize: 13, fontWeight: "700", color: COLORS.ink, textTransform: "uppercase", marginBottom: 8, marginTop: 4 };
const mutedNote = { fontSize: 12, color: COLORS.muted, marginBottom: 10 };

// AccountRow — urwego rumwe rw'urutonde: izina + ibisobanuro + status, hamwe
// n'amabuto yo Kwemeza/Kwanga (iyo abishoboye kandi iyo status ikiri
// "Pending"). Ikoreshwa kuri VSM, SARO na Umuganga byose.
function AccountRow({ title, subtitle, status, rejectReason, onApprove, onReject, approveLabel = "Emeza", extra }) {
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [reason, setReason] = useState("");
  const canAct = (onApprove || onReject) && status === "Pending";
  return (
    <Card>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={{ fontWeight: "700", color: COLORS.ink, fontSize: 15 }}>{title}</Text>
          {subtitle ? <Text style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>{subtitle}</Text> : null}
        </View>
        <StatusStamp status={status} />
      </View>
      {extra}
      {status === "Rejected" && rejectReason ? (
        <View style={{ marginTop: 8, padding: 8, backgroundColor: '#FFF5F5', borderRadius: 6 }}>
          <Text style={{ fontSize: 12, color: COLORS.danger }}>Impamvu: {rejectReason}</Text>
        </View>
      ) : null}
      {canAct && (
        showRejectForm ? (
          <View style={{ marginTop: 12 }}>
            <InputField placeholder="Impamvu yo kwanga..." value={reason} onChangeText={setReason} multiline />
            <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
              <TouchableOpacity
                onPress={() => { onReject(reason); setShowRejectForm(false); }}
                style={{ backgroundColor: COLORS.danger, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8, flex: 1, alignItems: 'center' }}
              >
                <Text style={{ color: '#fff', fontWeight: '700' }}>Emeza kwanga</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowRejectForm(false)}
                style={{ backgroundColor: COLORS.border, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8, flex: 1, alignItems: 'center' }}
              >
                <Text style={{ color: COLORS.ink, fontWeight: '700' }}>Reka</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
            {onApprove && (
              <TouchableOpacity
                onPress={onApprove}
                style={{ backgroundColor: COLORS.primary, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, flex: 1, alignItems: 'center', elevation: 2 }}
              >
                <Text style={{ color: '#fff', fontWeight: '700' }}>{approveLabel}</Text>
              </TouchableOpacity>
            )}
            {onReject && (
              <TouchableOpacity
                onPress={() => setShowRejectForm(true)}
                style={{ backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.danger, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, flex: 1, alignItems: 'center' }}
              >
                <Text style={{ color: COLORS.danger, fontWeight: '700' }}>Anga</Text>
              </TouchableOpacity>
            )}
          </View>
        )
      )}
    </Card>
  );
}

/* ---------------- Screen ---------------- */
export default function AccountsScreen() {
  const { currentRole, currentDistrict, user, allUsers = [], approveUser, rejectUser, confirmVsmSectors, seedCloud } = useVetlink() || {};
  const [seeding, setSeeding] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedCloud();
      Alert.alert("Success", "Amakuru y'icyitegererezo yagezemo neza!");
    } catch (e) {
      Alert.alert("Error", "Gushyiramo amakuru byanze: " + e.message);
    }
    setSeeding(false);
  };

  const isAdmin = currentRole === "ADMIN";
  const isDaro = currentRole === "DARO";
  const isVsm = currentRole === "VSM";
  const users = allUsers || [];

  const pendingVsm = (users || []).filter((u) => u.role === "VSM" && u.status === "Pending");
  const pendingSaro = (users || []).filter((u) => u.role === "SARO" && u.status === "Pending");
  // Guhuza umuganga na VSM ye: mbere byakoreshaga izina (u.vsmCompany === user?.name)
  // gusa iyo string ntiyari igenda ihuza neza (cyangwa ikaba ari ubusa — reba
  // AuthScreen.js: license/vsmCompany field zari zibuze burundu ku ipaji, ku
  // buryo VSM itigeze ibona abaganga bategereje). Ubu duhuza mbere na mbere
  // kuri vsmCompanyUid (nta gushidikanya), hanyuma izina rikaba fallback ku
  // makuru ya kera (demo/seed) atagira uid nyayo.
  const pendingPractitioners = (users || []).filter((u) =>
    u.role === "Umuganga (Practitioner)" && u.status === "Pending" &&
    (u.vsmCompanyUid ? u.vsmCompanyUid === user?.uid : u.vsmCompany === user?.name)
  );
  // VSM ziremejwe (na ADMIN) ariko imirenge zihisemo itarizwe na DARO w'aka
  // karere — aha niho DARO yemeza (cyangwa yanga) ko VSM ishobora gukorera muri
  // iyo mirenge (reba AuthScreen.js: kwiyandikisha kwa VSM).
  // Abaganga bategereje (bose) — ADMIN arabababona bose. VSM zihuye/zitahuye:
  // umuganga ufite vsmCompany ubusa cyangwa idahuye na VSM iyo ari yo yose
  // (mbere ya AuthScreen fix) nta VSM yamubona, bityo ADMIN/DARO nibo bamwemeza.
  const allPendingPractitioners = (users || []).filter((u) => u.role === "Umuganga (Practitioner)" && u.status === "Pending");
  const vsmUids = new Set((users || []).filter((u) => u.role === "VSM").map((u) => u.uid));
  const vsmNames = new Set((users || []).filter((u) => u.role === "VSM").map((u) => u.name));
  const unmatchedPractitioners = allPendingPractitioners.filter((u) =>
    u.vsmCompanyUid ? !vsmUids.has(u.vsmCompanyUid) : !(u.vsmCompany && vsmNames.has(u.vsmCompany))
  );
  const practitionerSubtitle = (u) =>
    `Lisansi: ${u.license || "—"} · Tel: ${u.phone || "—"} · VSM: ${u.vsmCompany || "nta VSM yahiswemo"}${u.district ? ` · ${u.district}` : ""}`;
  const vsmSectorReview = (users || []).filter((u) => u.role === "VSM" && u.status === "Approved" && (u.sectorsStatus === "Pending" || !u.sectorsStatus));

  const handleApprove = async (uid, name) => {
    try {
      await approveUser(uid);
      Alert.alert("Byakozwe", `${name} yemejwe neza kuri sisitemu.`);
    } catch (e) {
      Alert.alert("Ikosa", "Ntibishoboye kwemezwa: " + e.message);
    }
  };

  const handleReject = async (uid, name, reason) => {
    try {
      await rejectUser(uid, reason);
      Alert.alert("Byakozwe", `Konti ya ${name} yanzwe.`);
    } catch (e) {
      Alert.alert("Ikosa", "Ntibishoboye kwangwa: " + e.message);
    }
  };

  const handleSectorConfirm = async (uid, name, approved, reason = "") => {
    try {
      await confirmVsmSectors(uid, approved, reason);
      Alert.alert("Byakozwe", `Imirenge ya ${name} ${approved ? "yemejwe" : "yanzwe"} neza.`);
    } catch (e) {
      Alert.alert("Ikosa", "Byanze: " + e.message);
    }
  };

  return (
    <ScrollView style={{ flex: 1, padding: 16 }} contentContainerStyle={{ paddingBottom: 30 }}>
      <SectionHeader title="Konti / Imyirondoro" subtitle="Ubugenzuzi n'Ubwemeze bw'Abakoresha" />

      <Card>
        <Text style={sectionTitle}>Ahabanza (Development Tool)</Text>
        <Text style={mutedNote}>Kanda hano kugira ngo ushyiremo aborozi, amatungo, n'abakozi bo kugereranya (Seed Data) muri Musanze.</Text>
        <PrimaryButton
          title={seeding ? "Birashyirwamo..." : "Seed Database (Gushyiramo amakuru)"}
          onPress={handleSeed}
          disabled={seeding}
        />
      </Card>

      {isAdmin && (
        <View style={{ marginBottom: 22 }}>
          <Text style={sectionTitle}>ADMIN — Kwemeza VSM ({pendingVsm.length} bitegereje)</Text>
          {pendingVsm.length === 0 ? (
            <Text style={mutedNote}>Nta VSM itegereje kwemezwa.</Text>
          ) : (
            pendingVsm.map((u) => (
              <AccountRow
                key={u.uid} title={u.name} subtitle={`Email: ${u.email} · Tel: ${u.phone} · Akarere: ${u.district}`} status={u.status}
                onApprove={() => handleApprove(u.uid, u.name)} onReject={(reason) => handleReject(u.uid, u.name, reason)}
              />
            ))
          )}

          <Text style={[sectionTitle, { marginTop: 12 }]}>ADMIN — Kwemeza SARO ({pendingSaro.length} bitegereje)</Text>
          {pendingSaro.length === 0 ? (
            <Text style={mutedNote}>Nta SARO itegereje kwemezwa.</Text>
          ) : (
            pendingSaro.map((u) => (
              <AccountRow
                key={u.uid} title={u.name} subtitle={`Email: ${u.email} · Umurenge: ${u.sector} · Tel: ${u.phone}`} status={u.status}
                onApprove={() => handleApprove(u.uid, u.name)} onReject={(reason) => handleReject(u.uid, u.name, reason)}
              />
            ))
          )}

          <Text style={[sectionTitle, { marginTop: 12 }]}>ADMIN — Kwemeza Abaganga ({allPendingPractitioners.length} bitegereje)</Text>
          {allPendingPractitioners.length === 0 ? (
            <Text style={mutedNote}>Nta muganga utegereje kwemezwa.</Text>
          ) : (
            allPendingPractitioners.map((u) => (
              <AccountRow
                key={u.uid} title={u.name} subtitle={practitionerSubtitle(u)} status={u.status}
                onApprove={() => handleApprove(u.uid, u.name)} onReject={(reason) => handleReject(u.uid, u.name, reason)}
              />
            ))
          )}
        </View>
      )}

      {isDaro && (
        <View style={{ marginBottom: 22 }}>
          <Text style={sectionTitle}>DARO — Kwemeza Abakozi b'Akarere ({pendingVsm.length + pendingSaro.length} bitegereje)</Text>

          {pendingVsm.length > 0 && (
            <View style={{ marginBottom: 10 }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: COLORS.primary, marginBottom: 4 }}>Aba VSM bashya:</Text>
              {pendingVsm.map((u) => (
                <AccountRow
                  key={u.uid} title={u.name} subtitle={`Email: ${u.email} · Tel: ${u.phone} · Imirenge: ${(u.sectors || []).join(", ")}`} status={u.status}
                  onApprove={() => handleApprove(u.uid, u.name)} onReject={(reason) => handleReject(u.uid, u.name, reason)}
                />
              ))}
            </View>
          )}

          {pendingSaro.length > 0 && (
            <View style={{ marginBottom: 10 }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: COLORS.primary, marginBottom: 4 }}>Aba SARO bashya:</Text>
              {pendingSaro.map((u) => (
                <AccountRow
                  key={u.uid} title={u.name} subtitle={`Email: ${u.email} · Umurenge: ${u.sector} · Tel: ${u.phone}`} status={u.status}
                  onApprove={() => handleApprove(u.uid, u.name)} onReject={(reason) => handleReject(u.uid, u.name, reason)}
                />
              ))}
            </View>
          )}

          {pendingVsm.length === 0 && pendingSaro.length === 0 && (
            <Text style={mutedNote}>Nta mukozi mushya utegereje kwemezwa.</Text>
          )}

          {unmatchedPractitioners.length > 0 && (
            <View style={{ marginTop: 6, marginBottom: 10 }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: COLORS.primary, marginBottom: 4 }}>Abaganga badafite VSM ibemeza ({unmatchedPractitioners.length}):</Text>
              {unmatchedPractitioners.map((u) => (
                <AccountRow
                  key={u.uid} title={u.name} subtitle={practitionerSubtitle(u)} status={u.status}
                  onApprove={() => handleApprove(u.uid, u.name)} onReject={(reason) => handleReject(u.uid, u.name, reason)}
                />
              ))}
            </View>
          )}

          <Text style={[sectionTitle, { marginTop: 16 }]}>DARO — Kwemeza Imirenge ya VSM ({vsmSectorReview.length} bitegereje)</Text>
          {vsmSectorReview.length === 0 ? (
            <Text style={mutedNote}>Nta VSM itegereje kwemererwa imirenge.</Text>
          ) : (
            vsmSectorReview.map((u) => (
              <AccountRow
                key={u.uid}
                title={u.name}
                subtitle={`Tel: ${u.phone} · Akarere: ${u.district}`}
                status={u.sectorsStatus || "Pending"}
                approveLabel="Emeza imirenge"
                extra={<Text style={{ fontSize: 12, color: COLORS.ink, marginTop: 6 }}>Imirenge yifuza: {(u.sectors || []).join(", ") || "—"}</Text>}
                onApprove={() => handleSectorConfirm(u.uid, u.name, true)}
                onReject={(reason) => handleSectorConfirm(u.uid, u.name, false, reason)}
              />
            ))
          )}
        </View>
      )}

      {isVsm && (
        <View style={{ marginBottom: 22 }}>
          <Text style={sectionTitle}>VSM — Kwemeza Abaganga ({pendingPractitioners.length} bitegereje)</Text>
          {pendingPractitioners.length === 0 ? (
            <Text style={mutedNote}>Nta muganga utegereje kwemezwa.</Text>
          ) : (
            pendingPractitioners.map((u) => (
              <AccountRow
                key={u.uid} title={u.name} subtitle={`Lisansi: ${u.license} · Tel: ${u.phone}`} status={u.status}
                onApprove={() => handleApprove(u.uid, u.name)} onReject={(reason) => handleReject(u.uid, u.name, reason)}
              />
            ))
          )}
        </View>
      )}

      {/* Uko konti zose zihagaze — kureba gusa (audit trail). DARO abona
          gusa iz'akarere ke (byakorewe muri store.js), abandi bose babona
          urutonde bahawe. */}
      <View>
        <Text style={sectionTitle}>Uko imyirondoro ihagaze</Text>
        {users.length === 0 ? (
          <Text style={mutedNote}>Nta myirondoro iraboneka.</Text>
        ) : (
          users.map((u) => (
            <AccountRow
              key={u.uid}
              title={u.name}
              subtitle={`${u.role} · ${u.email || ""} · ${u.phone || ""}${u.district ? ` · ${u.district}` : ""}${u.sector ? ` · ${u.sector}` : ""}`}
              status={u.status}
              rejectReason={u.rejectReason}
              extra={u.role === "VSM" && u.sectors?.length ? <Text style={{ fontSize: 11, color: COLORS.muted, marginTop: 4 }}>Imirenge: {u.sectors.join(", ")} ({u.sectorsStatus || "Pending"})</Text> : null}
            />
          ))
        )}
      </View>
    </ScrollView>
  );
}

import React, { useState, useMemo } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert, Image } from "react-native";
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as XLSX from "xlsx";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useVetlink } from "../store";
import { SectionHeader, StatCard, Card, StatusStamp, Mono, Modal, PrimaryButton, SyncBadge } from "../components";
import { ServiceDetail } from "./ServicesScreen";
import { COLORS, STATUS_STYLES } from "../theme";
import { buildVaccinationSynthesis, buildAiIdentificationReport, buildCalvesSynthesis, buildGenericServiceReport, buildPdReport } from "../utils";
import { SERVICE_TYPES } from "../data";

const INDICATORS = [
  { key: "ai", label: "Gutera Intanga", icon: "🧬", filter: (s) => s.type === "AI" },
  { key: "pd", label: "Gupima ko inka ihaka", icon: "🔍", filter: (s) => s.type === "PD" },
  { key: "vaccination", label: "Gukingira", icon: "💉", filter: (s) => s.type === "Gukingira" },
  { key: "treatment", label: "Kuvura", icon: "💊", filter: (s) => s.type === "Kuvura" },
  { key: "calves", label: "Imitavu", icon: "🐄", filter: (s) => s.type === "Calving" },
  { key: "other", label: "Ikindi", icon: "📋", filter: (s) => s.type === "Ikindi" },
];

const SynthesisTable = ({ data, type, onRowPress }) => {
  const colConfigs = {
    vaccination: [
      { k: 'n0', l: 'No', w: 35 },
      { k: 'name', l: 'Umworozi', w: 150 },
      { k: 'gender', l: 'G', w: 25 },
      { k: 'nationalId', l: 'ID', w: 110 },
      { k: 'district', l: 'Akarere', w: 80 },
      { k: 'sector', l: 'Sector', w: 80 },
      { k: 'cell', l: 'Cell', w: 80 },
      { k: 'village', l: 'Village', w: 80 },
      { k: 'phone', l: 'Phone', w: 90 },
      { k: 'species', l: 'Itungo', w: 70 },
      { k: 'vaccine', l: 'Vaccine', w: 100 },
      { k: 'count', l: 'Qty', w: 40, a: 'right' }
    ],
    ai: [
      { k: 'n0', l: 'No', w: 35 },
      { k: 'name', l: 'Umworozi', w: 150 },
      { k: 'gender', l: 'G', w: 25 },
      { k: 'nationalId', l: 'ID', w: 110 },
      { k: 'phone', l: 'Phone', w: 90 },
      { k: 'district', l: 'Akarere', w: 80 },
      { k: 'sector', l: 'Umurenge', w: 80 },
      { k: 'cell', l: 'Akagari', w: 80 },
      { k: 'village', l: 'Umudugudu', w: 80 },
      { k: 'cowBreed', l: 'Inka', w: 100 },
      { k: 'earTag', l: 'EarTag', w: 90 },
      { k: 'date', l: 'Itariki', w: 90 },
      { k: 'bull', l: 'Bull Used', w: 90 },
      { k: 'bullBreed', l: 'Ubwoko (Bull)', w: 110 },
      { k: 'note', l: 'Icyongerwaho', w: 200 }
    ],
    calves: [
       { k: 'n0', l: 'No', w: 35 },
       { k: 'name', l: 'Umworozi', w: 150 },
       { k: 'gender', l: 'G', w: 25 },
       { k: 'nationalId', l: 'ID', w: 110 },
       { k: 'phone', l: 'Phone', w: 90 },
       { k: 'district', l: 'Akarere', w: 80 },
       { k: 'sector', l: 'Umurenge', w: 80 },
       { k: 'cell', l: 'Akagari', w: 80 },
       { k: 'village', l: 'Umudugudu', w: 80 },
       { k: 'date', l: 'Itariki', w: 90 },
       { k: 'sireBreed', l: 'Sire', w: 100 },
       { k: 'bulls', l: 'M', w: 30, a: 'right' },
       { k: 'heifers', l: 'F', w: 30, a: 'right' },
       { k: 'earTags', l: 'EarTags', w: 150 }
    ],
    pd: [
      { k: 'n0', l: 'No', w: 35 },
      { k: 'name', l: 'Umworozi', w: 150 },
      { k: 'phone', l: 'Phone', w: 90 },
      { k: 'district', l: 'Akarere', w: 80 },
      { k: 'sector', l: 'Umurenge', w: 80 },
      { k: 'cell', l: 'Akagari', w: 80 },
      { k: 'village', l: 'Umudugudu', w: 80 },
      { k: 'animalName', l: 'Itungo', w: 100 },
      { k: 'earTag', l: 'EarTag', w: 90 },
      { k: 'aiDate', l: 'Itariki AI', w: 90 },
      { k: 'date', l: 'Itariki PD', w: 90 },
      { k: 'method', l: 'Method', w: 90 },
      { k: 'result', l: 'Result', w: 100 },
      { k: 'expectedCalving', l: 'Expected', w: 90 }
    ],
    generic: [
      { k: 'n0', l: 'No', w: 35 },
      { k: 'name', l: 'Umworozi', w: 150 },
      { k: 'gender', l: 'G', w: 25 },
      { k: 'nationalId', l: 'ID', w: 110 },
      { k: 'phone', l: 'Phone', w: 90 },
      { k: 'district', l: 'Akarere', w: 80 },
      { k: 'sector', l: 'Umurenge', w: 80 },
      { k: 'cell', l: 'Akagari', w: 80 },
      { k: 'village', l: 'Umudugudu', w: 80 },
      { k: 'date', l: 'Itariki', w: 90 },
      { k: 'animalType', l: 'Itungo', w: 100 },
      { k: 'service', l: 'Serivisi', w: 120 },
      { k: 'practitioner', l: 'Muganga', w: 120 },
      { k: 'note', l: 'Ibisobanuro', w: 250 }
    ]
  };

  const cols = colConfigs[type] || colConfigs.generic;

  return (
    <View style={{ backgroundColor: COLORS.white, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden', marginBottom: 16 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={true}>
        <View>
          <View style={{ flexDirection: 'row', backgroundColor: '#1A241E', padding: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border }}>
            {cols.map(c => (
              <Text key={c.k} style={{ width: c.w, fontSize: 11, fontWeight: '800', color: '#fff', textAlign: c.a || 'left', marginRight: 8 }}>
                {c.l.toUpperCase()}
              </Text>
            ))}
          </View>
          {(!data || data.length === 0) ? (
            <View style={{ padding: 20, width: 400 }}>
              <Text style={{ color: COLORS.muted, fontSize: 12, fontStyle: 'italic' }}>Nta makuru aboneka kuri iki gipimo (0 records).</Text>
            </View>
          ) : (
            data.slice(0, 50).map((r, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => {
                  // Section 32 drill-down: if row has ID, open details
                  if (r.id) {
                    onRowPress(r.id);
                  } else if (r.farmerId) {
                    // For grouped rows like Vaccination, maybe navigate to farmer?
                    // For now, if no specific record ID, we don't drill down.
                  }
                }}
                disabled={!r.id}
                style={{ flexDirection: 'row', padding: 8, borderBottomWidth: 0.5, borderBottomColor: '#eee', alignItems: 'center', backgroundColor: i % 2 === 0 ? '#fff' : '#fcfcfc' }}
              >
                {cols.map(c => (
                  <Text key={c.k} style={{ width: c.w, fontSize: 11, color: COLORS.ink, textAlign: c.a || 'left', marginRight: 8 }} numberOfLines={1}>
                    {r[c.k]}
                  </Text>
                ))}
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default function ReportsScreen() {
  const { farmers = [], animals = [], services = [], calvingRecords = [], aiRecords = [], pdRecords = [], currentDistrict, currentRole, seedCloud } = useVetlink() || {};
  const [indicatorKey, setIndicatorKey] = useState("ai");
  const [showSelector, setShowSelector] = useState(false);
  const [selected, setSelected] = useState(null);
  const [seeding, setSeeding] = useState(false);

  const indicator = INDICATORS.find((i) => i.key === indicatorKey);

  const rows = useMemo(() => {
    if (indicatorKey === "calves") {
      return calvingRecords.map(c => ({ ...c, type: "Calving", status: c.status || "SARO Verified", practitioner: c.practitioner || "Dr. Rutaremara" }));
    }
    if (indicatorKey === "ai") {
      return aiRecords.map(a => ({ ...a, type: "AI", status: a.status || "SARO Verified", practitioner: a.practitioner || "Dr. Rutaremara" }));
    }
    if (indicatorKey === "pd") {
      return pdRecords.map(p => ({ ...p, type: "PD", status: p.status || "SARO Verified", practitioner: p.practitioner || "Dr. Rutaremara" }));
    }
    return (services || []).filter(indicator.filter);
  }, [indicatorKey, services, calvingRecords, aiRecords, pdRecords, indicator.filter]);

  const selectedRecord = useMemo(() => {
    if (!selected) return null;
    // Section 32: drill-down from synthesis table or records list
    // synthesisData row might have 'id', 'farmerId', 'animalId'
    let found = rows.find(r => r.id === selected);
    if (!found) {
        // If not found in rows (maybe it's a composite row from synthesis),
        // we might need to find the source record.
        // For Vaccination synthesis, it's grouped.
        // But for AI/PD/Calves/Generic, it's 1:1 or we added ID to build functions.
        found = services.find(s => s.id === selected)
             || aiRecords.find(a => a.id === selected)
             || pdRecords.find(p => p.id === selected)
             || calvingRecords.find(c => c.id === selected);
    }
    return found;
  }, [selected, rows, services, aiRecords, pdRecords, calvingRecords]);

  // Group services by their status to show counts per status
  const byStatus = useMemo(() => {
    const map = {};
    (rows || []).forEach((s) => {
      const status = s.status || "SARO Verified";
      map[status] = (map[status] || 0) + 1;
    });
    return map;
  }, [rows]);

  const byDistrict = useMemo(() => {
    const map = {};
    (rows || []).forEach((s) => {
      let f;
      if (indicatorKey === "calves" || indicatorKey === "ai") {
        const animal = (animals || []).find((x) => x.id === s.animalId);
        f = (farmers || []).find((x) => x.id === (s.farmerId || animal?.farmerId));
      } else {
        f = (farmers || []).find((x) => x.id === s.farmerId);
      }
      const d = f?.district || "Ntizwi";
      map[d] = (map[d] || 0) + 1;
    });
    return map;
  }, [rows, farmers, animals, indicatorKey]);

  const synthesisData = useMemo(() => {
    const params = { services, farmers, animals, aiRecords, calvingRecords, pdRecords, filterFn: indicator.filter };
    if (indicatorKey === "ai") return buildAiIdentificationReport(params);
    if (indicatorKey === "pd") return buildPdReport(params);
    if (indicatorKey === "vaccination") return buildVaccinationSynthesis(params);
    if (indicatorKey === "calves") return buildCalvesSynthesis(params);
    return buildGenericServiceReport(params);
  }, [indicatorKey, services, farmers, animals, aiRecords, calvingRecords, pdRecords, indicator.filter]);

  const exportReport = async () => {
    try {
      if (synthesisData.length === 0) return Alert.alert("Nta makuru", "Nta makuru aboneka yo kohereza muri Excel.");
      const ws = XLSX.utils.json_to_sheet(synthesisData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Raporo");
      const wbout = XLSX.write(wb, { type: "base64", bookType: "xlsx" });
      const uri = FileSystem.documentDirectory + `Vetlink_Raporo_${indicatorKey}_${Date.now()}.xlsx`;
      await FileSystem.writeAsStringAsync(uri, wbout, { encoding: FileSystem.EncodingType.Base64 });
      await Sharing.shareAsync(uri);
    } catch (e) {
      Alert.alert("Ikibazo", "Gukora Excel ntibyashobotse.");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg, padding: 8 }}>
      <SectionHeader
        title="Raporo"
        subtitle="Imihigo Evidence Layer — Indicator 'n Umworozi/Itungo/Serivisi/Ikimenyetso"
      />

      {/* DASHBOARD 2x2 - MATCHING SCREENSHOT */}
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 8 }}>
        <View style={{ flex: 1, backgroundColor: '#DDE2D9', borderRadius: 8, padding: 12, minHeight: 80 }}>
           <Text style={{ color: COLORS.muted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>Aborozi</Text>
           <Text style={{ color: COLORS.ink, fontSize: 32, fontWeight: '800', marginTop: 4 }}>{farmers.length}</Text>
        </View>
        <View style={{ flex: 1, backgroundColor: '#DDE2D9', borderRadius: 8, padding: 12, minHeight: 80 }}>
           <Text style={{ color: COLORS.muted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>Amatungo</Text>
           <Text style={{ color: COLORS.ink, fontSize: 32, fontWeight: '800', marginTop: 4 }}>{animals.length}</Text>
        </View>
      </View>

      <View style={{ backgroundColor: '#DDE2D9', borderRadius: 8, padding: 12, minHeight: 80, marginBottom: 8 }}>
          <Text style={{ color: COLORS.muted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>Inyana Zanditswe</Text>
          <Text style={{ color: COLORS.ink, fontSize: 32, fontWeight: '800', marginTop: 4 }}>
            {(calvingRecords || []).reduce((n, c) => n + (c.calfIds?.length || 0), 0)}
          </Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        <View style={{ flex: 1.2, backgroundColor: '#fff', borderRadius: 8, padding: 12, minHeight: 80, justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border }}>
           <Text style={{ color: COLORS.muted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>Ku Karere (Geography)</Text>
           <Text style={{ color: COLORS.ink, fontSize: 14, marginTop: 4 }}>{currentDistrict || "Nta makuru."}</Text>
        </View>
        <TouchableOpacity
          style={{ flex: 0.8 }}
          onPress={() => setShowSelector(true)}
          activeOpacity={0.7}
        >
          <View style={{ flex: 1, backgroundColor: '#fff', borderRadius: 8, padding: 12, justifyContent: 'center', alignItems: 'center', minHeight: 80, borderWidth: 1, borderColor: COLORS.border }}>
             <Text style={{ color: COLORS.muted, fontSize: 9, fontWeight: '700', textTransform: 'uppercase' }}>HITAMO RAPORO</Text>
             <Text style={{ color: COLORS.ink, fontSize: 13, fontWeight: '800', textAlign: 'center', marginTop: 4 }}>{indicator.label}</Text>
             <Text style={{ color: COLORS.primary, fontSize: 10, marginTop: 4 }}>Guhindura ▾</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* INDICATOR STATUS SUMMARY (PILLS) */}
        <View style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: COLORS.ink }}>Imiterere ya Serivisi (Status)</Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {Object.entries(byStatus).map(([status, count]) => {
              const style = STATUS_STYLES[status] || STATUS_STYLES.Draft;
              return (
                <View key={status} style={{ backgroundColor: style.bg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.border }}>
                   <Text style={{ color: style.fg, fontSize: 11, fontWeight: "700" }}>{style.label}</Text>
                   <View style={{ backgroundColor: style.fg, borderRadius: 8, paddingHorizontal: 5, minWidth: 18, alignItems: 'center' }}>
                      <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800' }}>{count}</Text>
                   </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* SYNTHESIS VIEW (TABLE) */}
        <View style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: "800", color: COLORS.ink }}>
                {indicatorKey === 'ai' ? "Raporo yo Gutera Intanga / Identification of Inseminated Cows" :
                 indicatorKey === 'vaccination' ? "Raporo y'Incamake y'Ukingira / Vaccination Synthesis" :
                 indicatorKey === 'calves' ? "Raporo y'Inyana zavutse / Calves Born Report" :
                 `Raporo ya ${indicator.label}`} ({synthesisData.length})
              </Text>
              {farmers.length === 0 && (
                <TouchableOpacity
                  disabled={seeding}
                  onPress={async () => {
                    try {
                      setSeeding(true);
                      await seedCloud();
                      Alert.alert("Byakunze", "Amakuru y'igerageza (Demo Data) yinjiye neza!");
                    } catch (e) {
                      Alert.alert("Ikibazo", "Kwinjiza amakuru ntibyashobotse.");
                    } finally {
                      setSeeding(false);
                    }
                  }}
                  style={{ backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, marginTop: 4, alignSelf: 'flex-start' }}
                >
                  <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>
                    {seeding ? "Kwinjiza..." : "⚡ Injiza Amakuru y'Igerageza (Seed Data)"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity
              onPress={exportReport}
              style={{ backgroundColor: '#1A241E', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8, marginLeft: 8 }}
            >
               <Text style={{ color: '#fff', fontSize: 13, fontWeight: '800' }}>Ohereza kuri Excel</Text>
            </TouchableOpacity>
          </View>

          <SynthesisTable data={synthesisData} type={indicatorKey} onRowPress={setSelected} />
        </View>

        <Card style={{ marginBottom: 16, padding: 12 }}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: COLORS.ink, marginBottom: 8 }}>Ku Karere (Geography)</Text>
          {Object.entries(byDistrict).map(([d, n]) => (
            <View key={d} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, borderBottomWidth: 0.5, borderBottomColor: COLORS.border }}>
              <Text style={{ fontSize: 12, color: COLORS.ink }}>{d}</Text>
              <Text style={{ fontSize: 12, fontWeight: "800", color: COLORS.primary }}>{n}</Text>
            </View>
          ))}
          {Object.keys(byDistrict).length === 0 && <Text style={{ fontSize: 12, color: COLORS.muted }}>Nta makuru yabonetse.</Text>}
        </Card>

        {/* DETAILED LIST OF RECORDS */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: COLORS.ink, marginBottom: 8 }}>
            Ibyanditswe (Records) — {indicator.label}
          </Text>
          {rows.map((s) => {
            let f, a;
            if (indicatorKey === "calves" || indicatorKey === "ai") {
              a = (animals || []).find((x) => x.id === s.animalId);
              f = (farmers || []).find((x) => x.id === (s.farmerId || a?.farmerId));
            } else {
              f = (farmers || []).find((x) => x.id === s.farmerId);
              a = (animals || []).find((x) => x.id === s.animalId);
            }
            return (
              <TouchableOpacity
                key={s.id}
                onPress={() => setSelected(s.id)}
                style={{
                  backgroundColor: COLORS.surface,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 8,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "700", fontSize: 14, color: COLORS.ink }}>{a?.name || "Itungo"} ({s.animalId})</Text>
                  <Text style={{ fontSize: 12, color: COLORS.muted }}>{f?.name || "Umworozi"} · {s.date}</Text>
                </View>
                <StatusStamp status={s.status || "SARO Verified"} />
              </TouchableOpacity>
            );
          })}
          {rows.length === 0 && (
            <View style={{ padding: 20, alignItems: 'center', backgroundColor: COLORS.bg, borderRadius: 8 }}>
               <Text style={{ fontSize: 13, color: COLORS.muted }}>Nta makuru yabonetse kuri iki gipimo.</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <Modal visible={showSelector} title="Hitamo Ubwoko bwa Raporo" onClose={() => setShowSelector(false)}>
        <ScrollView style={{ maxHeight: 450 }}>
          {INDICATORS.map(i => (
            <TouchableOpacity
              key={i.key}
              onPress={() => { setIndicatorKey(i.key); setShowSelector(false); }}
              style={{ paddingVertical: 18, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: '#f0f0f0', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Text style={{ fontSize: 20 }}>{i.icon}</Text>
                <Text style={{ fontSize: 16, fontWeight: '600', color: COLORS.ink }}>{i.label}</Text>
              </View>
              <View style={{ backgroundColor: '#1A241E', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>
                  {i.key === 'calves' ? calvingRecords.length : (services || []).filter(i.filter).length}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Modal>

      <Modal visible={!!selected} title="Amakuru Arambuye" onClose={() => setSelected(null)}>
        {selectedRecord && (
          <ScrollView style={{ paddingBottom: 20 }}>
            <View style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 18, fontWeight: "700", color: COLORS.ink }}>
                {indicatorKey === 'calves' ? 'Kubyara' : indicatorKey === 'ai' ? 'Gutera Intanga' : selectedRecord.type}
              </Text>
              <Mono style={{ fontSize: 12, color: COLORS.muted }}>{selectedRecord.id}</Mono>
              <StatusStamp status={selectedRecord.status || "SARO Verified"} style={{ alignSelf: "flex-start", marginTop: 6 }} />
            </View>

            <Card>
              <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 4 }}>Umworozi n'Itungo</Text>
              <Text style={{ fontWeight: "600" }}>
                {(() => {
                  const a = (animals || []).find((x) => x.id === selectedRecord.animalId);
                  const f = (farmers || []).find((x) => x.id === (selectedRecord.farmerId || a?.farmerId));
                  return f ? `${f.name} (${f.id})` : selectedRecord.farmerId || "—";
                })()}
              </Text>
              <Text style={{ fontSize: 12, color: COLORS.muted }}>
                {(() => {
                  const a = (animals || []).find((x) => x.id === selectedRecord.animalId);
                  const f = (farmers || []).find((x) => x.id === (selectedRecord.farmerId || a?.farmerId));
                  return f ? `${f.village}, ${f.cell}, ${f.sector}` : "";
                })()}
              </Text>
              <View style={{ height: 1, backgroundColor: COLORS.border, marginVertical: 8 }} />
              <Text style={{ fontWeight: "600" }}>
                {(() => {
                  const a = (animals || []).find((x) => x.id === selectedRecord.animalId);
                  return a ? `${a.name} (${a.id})` : selectedRecord.animalId || "—";
                })()}
              </Text>
              <Text style={{ fontSize: 12, color: COLORS.muted }}>
                {(() => {
                  const a = (animals || []).find((x) => x.id === selectedRecord.animalId);
                  return a ? `${a.species || "—"} · ${a.breed || "—"} · ${a.earTag || "—"}` : "";
                })()}
              </Text>
            </Card>

            <Card>
              <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 4 }}>Ibyanditswe mu buryo bwa Digital (Audit/Evidence)</Text>
              <Text>Umutanga: {selectedRecord.practitioner || "Dr. Rutaremara"}</Text>
              <Text>Itariki yandikiwe: {selectedRecord.date}</Text>
              <SyncBadge synced={selectedRecord._synced !== false} />

              {selectedRecord.evidence && selectedRecord.evidence.length > 0 ? (
                <View style={{ marginTop: 12 }}>
                  <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 8 }}>Ibimenyetso (Evidence Photos)</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {selectedRecord.evidence.map((uri, idx) => (
                      <TouchableOpacity key={idx} onPress={() => Alert.alert("Evidence", "Ifoto yafatiwe kuri field.")}>
                        <Image source={{ uri }} style={{ width: 100, height: 100, borderRadius: 8, backgroundColor: COLORS.bg }} />
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              ) : (
                <View style={{ marginTop: 12, padding: 10, backgroundColor: COLORS.dangerSoft, borderRadius: 6 }}>
                   <Text style={{ color: COLORS.danger, fontSize: 11, fontWeight: '700' }}>⚠ NTA GISHAMYA CYASHYIZWEHO (No Evidence Photo)</Text>
                </View>
              )}
            </Card>

            <Card>
              <Text style={{ fontSize: 11, textTransform: "uppercase", color: COLORS.muted, marginBottom: 4 }}>Amakuru Arambuye y'Igikorwa</Text>
              {Object.entries(selectedRecord.fields || selectedRecord).map(([k, v]) => {
                if (['id', 'farmerId', 'animalId', 'date', 'status', 'type', 'practitioner', 'calfIds', 'aiId', 'evidence', '_synced', 'history'].includes(k)) return null;
                return (
                  <View key={k} style={{ marginBottom: 4, borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0', paddingBottom: 2 }}>
                    <Text style={{ fontSize: 11, color: COLORS.muted }}>{k.toUpperCase()}</Text>
                    <Text style={{ fontSize: 13, color: COLORS.ink }}>{String(v)}</Text>
                  </View>
                );
              })}
            </Card>
          </ScrollView>
        )}
      </Modal>
    </View>
  );
}

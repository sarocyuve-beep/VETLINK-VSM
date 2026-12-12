import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useVetlink } from "../store";
import { SectionHeader, AlertRow, Modal } from "../components";
import { ServiceDetail, NEXT_ACTOR } from "./ServicesScreen";
import { COLORS } from "../theme";
import { zoneForSector, practitionerLine } from "../data";

function TaskGroup({ title, count, children }) {
  return (
    <View style={{ backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 14, marginBottom: 12 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
        <Text style={{ fontWeight: "700", color: COLORS.ink }}>{title}</Text>
        <Text style={{ fontSize: 11, color: COLORS.muted, backgroundColor: COLORS.bg, paddingHorizontal: 6, borderRadius: 4 }}>{count}</Text>
      </View>
      {count === 0 ? <Text style={{ fontSize: 12, color: COLORS.muted }}>Nta kintu gitegerejwe muri iki gice.</Text> : children}
    </View>
  );
}
function TaskRow({ title, sub, extra, tone = "primary", onPress }) {
  const color = tone === "danger" ? COLORS.danger : tone === "accent" ? COLORS.accent : COLORS.primary;
  return (
    <TouchableOpacity onPress={onPress} style={{ backgroundColor: COLORS.bg, borderRadius: 6, padding: 10, marginBottom: 6, borderLeftWidth: 3, borderLeftColor: color }}>
      <Text style={{ fontSize: 13, color: COLORS.ink }}>{title}</Text>
      <Text style={{ fontSize: 11, color: COLORS.muted }}>{sub}</Text>
      {extra && <Text style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{extra}</Text>}
    </TouchableOpacity>
  );
}

export default function TasksScreen() {
  const { services = [], farmers = [], animals = [], alerts = [], currentRole, currentPractitioner, addEvidenceToService, advanceService, returnService, resubmitService, addComment } = useVetlink() || {};
  const [selected, setSelected] = useState(null);
  const selectedService = (services || []).find((s) => s.id === selected);

  const isDaroMonitoring = currentRole === "DARO";
  const myPending = (services || []).filter((s) => NEXT_ACTOR[s.status] === currentRole);
  const drafts = (services || []).filter((s) => s.status === "Draft");
  const returned = (services || []).filter((s) => s.status && s.status.startsWith("Returned"));
  const followUps = (services || []).filter((s) => s.fields?.followUpDate || s.fields?.nextDueDate);
  const label = (s) => { const f = (farmers || []).find((x) => x.id === s.farmerId); const a = (animals || []).find((x) => x.id === s.animalId); return `${a?.name || s.animalId} · ${f?.name || s.farmerId}`; };
  const daroExtra = (s) => {
    if (!isDaroMonitoring) return null;
    const f = (farmers || []).find((x) => x.id === s.farmerId);
    if (!f) return null;
    return `PRACTITIONER: ${practitionerLine(s.practitioner)} · VSM: ${zoneForSector(f.sector)} · SARO: ${f.sector}`;
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <SectionHeader title="Ibikorwa" subtitle="Task queue — ibikorwa bitegerejwe uruhare rwawe uyu munsi" />
      <ScrollView>
        <TaskGroup title="Bitegereje uruhare rwawe" count={myPending.length}>
          {myPending.map((s) => <TaskRow key={s.id} title={`${s.type} — ${label(s)}`} sub={`${s.id} · ${s.date} · ${s.status}`} extra={daroExtra(s)} tone="accent" onPress={() => setSelected(s.id)} />)}
        </TaskGroup>
        <TaskGroup title="Ibyihutirwa (Alerts)" count={alerts.length}>
          {alerts.map((a) => <AlertRow key={a.id} alert={a} />)}
        </TaskGroup>
        <TaskGroup title="Ubwo bwanditse butarohererezwa" count={drafts.length}>
          {drafts.map((s) => <TaskRow key={s.id} title={`${s.type} — ${label(s)}`} sub={`${s.id} · ${s.date}`} extra={daroExtra(s)} onPress={() => setSelected(s.id)} />)}
        </TaskGroup>
        <TaskGroup title="Ibyasubijwe (bisaba gukosorwa)" count={returned.length}>
          {returned.map((s) => <TaskRow key={s.id} title={`${s.type} — ${label(s)}`} sub={s.discrepancy || "Reba impamvu"} extra={daroExtra(s)} tone="danger" onPress={() => setSelected(s.id)} />)}
        </TaskGroup>
        <TaskGroup title="Gukurikirana (follow-up)" count={followUps.length}>
          {followUps.map((s) => <TaskRow key={s.id} title={`${s.type} — ${label(s)}`} sub={`Itariki: ${s.fields.followUpDate || s.fields.nextDueDate}`} extra={daroExtra(s)} tone="accent" onPress={() => setSelected(s.id)} />)}
        </TaskGroup>
      </ScrollView>
      <Modal visible={!!selectedService} title="Amakuru y'Igikorwa" onClose={() => setSelected(null)}>
        {selectedService && (
          <ServiceDetail
            service={selectedService} farmers={farmers} animals={animals} currentRole={currentRole} currentPractitioner={currentPractitioner}
            onAddEvidence={(ev) => addEvidenceToService(selectedService.id, ev)}
            onAdvance={(status) => advanceService(selectedService.id, status)}
            onReturn={(reason, targetStatus) => { returnService(selectedService.id, reason, targetStatus); setSelected(null); }}
            onResubmit={() => resubmitService(selectedService.id)}
            onAddComment={(text) => addComment(selectedService.id, text)}
          />
        )}
      </Modal>
    </View>
  );
}

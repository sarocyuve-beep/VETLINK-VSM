import React, { useState } from "react";
import { View, Text, FlatList } from "react-native";
import { useVetlink } from "../store";
import { SectionHeader, SelectField, Modal, Card } from "../components";
import { ServiceDetail } from "./ServicesScreen";
import { COLORS } from "../theme";

import { zoneForSector, practitionerLine } from "../data";

export default function EvidenceScreen() {
  const { farmers, animals, services, currentRole } = useVetlink();
  const isDaroMonitoring = currentRole === "DARO";
  const [typeFilter, setTypeFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const selectedService = services.find((s) => s.id === selected);

  const allEvidence = services.flatMap((s) => (s.evidence || []).map((e) => ({ ...e, service: s })));
  const filtered = typeFilter ? allEvidence.filter((e) => e.type === typeFilter) : allEvidence;
  const types = [...new Set(allEvidence.map((e) => e.type))];

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <SectionHeader title="Ibimenyetso" subtitle="Evidence Management — buri kimenyetso gihuye n'Aserivisi runaka (Section 25)" />
      {types.length > 0 && <SelectField value={typeFilter} placeholder="Ubwoko bwose" options={types} onSelect={setTypeFilter} />}
      <FlatList
        style={{ marginTop: 12 }}
        data={filtered}
        keyExtractor={(e) => e.id}
        ListEmptyComponent={<Text style={{ color: COLORS.muted, textAlign: "center", marginTop: 24 }}>Nta kimenyetso kiraboneka.</Text>}
        renderItem={({ item: e }) => {
          const f = farmers.find((x) => x.id === e.service.farmerId);
          const a = animals.find((x) => x.id === e.service.animalId);
          return (
            <Card style={{ marginBottom: 8 }} >
              <Text onPress={() => setSelected(e.service.id)} style={{ fontSize: 12, fontWeight: "700", color: COLORS.accent, marginBottom: 4 }}>{e.type}</Text>
              <Text style={{ fontSize: 13, color: COLORS.ink }} onPress={() => setSelected(e.service.id)}>{e.description}</Text>
              <Text style={{ fontSize: 11, color: COLORS.muted, marginTop: 4 }}>{e.service.id} · {a?.name} · {f?.name}</Text>
              <Text style={{ fontSize: 11, color: COLORS.muted }}>{e.timestamp} · {e.uploadedBy}</Text>
              {isDaroMonitoring && f && (
                <Text style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>
                  PRACTITIONER: {practitionerLine(e.service.practitioner)} · VSM: {zoneForSector(f.sector)} · SARO: {f.sector}
                </Text>
              )}
            </Card>
          );
        }}
      />
      <Modal visible={!!selectedService} title="Aserivisi ihuriwe n'iki kimenyetso" onClose={() => setSelected(null)}>
        {selectedService && <ServiceDetail service={selectedService} farmers={farmers} animals={animals} currentRole={currentRole} readOnly />}
      </Modal>
    </View>
  );
}

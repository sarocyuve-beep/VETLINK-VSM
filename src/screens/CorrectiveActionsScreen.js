import React, { useState } from "react";
import { View, Text, FlatList, TouchableOpacity, ScrollView, Alert } from "react-native";
import { useVetlink } from "../store";
import {
  SectionHeader,
  StatusStamp,
  Card,
  Modal,
  PrimaryButton,
  GhostButton,
  InputField,
  Mono
} from "../components";
import { COLORS } from "../theme";
import { today } from "../utils";

export default function CorrectiveActionsScreen() {
  const {
    correctiveActions = [],
    services = [],
    currentRole,
    currentPractitioner,
    updateCorrectiveAction,
    isDemoMode
  } = useVetlink() || {};

  const [selected, setSelected] = useState(null);
  const [comment, setComment] = useState("");

  const selectedCA = correctiveActions.find(ca => ca.id === selected);
  const relatedService = selectedCA ? services.find(s => s.id === selectedCA.recordId) : null;

  const canResolve = selectedCA && selectedCA.status === "Open" &&
    (currentRole === "Umuganga (Practitioner)" || currentRole === "DARO" || currentRole === "ADMIN");

  const resolveCA = async () => {
    if (!comment) {
      Alert.alert("Amakuru akenewe", "Andika icyakozwe kugira ngo ukosore iki kibazo.");
      return;
    }
    try {
      await updateCorrectiveAction(selectedCA.id, {
        status: "Resolved",
        resolvedBy: currentRole,
        resolvedByName: currentPractitioner || "System",
        resolutionDate: today(),
        resolutionNotes: comment
      });
      setComment("");
      setSelected(null);
      Alert.alert("Byagenze neza", "Igikosorwa cyemejwe ko cyakozwe.");
    } catch (e) {
      Alert.alert("Ikosa", "Guhindura imimerere y'igikosorwa byanze: " + e.message);
    }
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <SectionHeader
        title="Ibikosorwa"
        subtitle="Corrective Actions (Section 27) — Ibibazo byabonetse mu bugenzuzi"
      />

      <FlatList
        data={correctiveActions.slice().reverse()}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={{ textAlign: 'center', marginTop: 40, color: COLORS.muted }}>
            Nta bikosorwa birandikwa.
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={{
              backgroundColor: COLORS.surface,
              borderWidth: 1,
              borderColor: COLORS.border,
              borderRadius: 8,
              padding: 12,
              marginBottom: 8,
              borderLeftWidth: 4,
              borderLeftColor: item.status === "Open" ? COLORS.accent : COLORS.success
            }}
            onPress={() => setSelected(item.id)}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: COLORS.ink }}>{item.issueType}</Text>
                <Text style={{ fontSize: 12, color: COLORS.muted }} numberOfLines={1}>
                  {item.description}
                </Text>
                <Mono style={{ fontSize: 10, marginTop: 4 }}>ID: {item.id} · Serivisi: {item.recordId}</Mono>
              </View>
              <StatusStamp status={item.status} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, alignItems: 'center' }}>
              <Text style={{ fontSize: 10, color: COLORS.muted }}>Itariki ntarengwa: {item.dueDate}</Text>
              {item.status === "Open" && new Date(item.dueDate) < new Date(today()) && (
                <Text style={{ fontSize: 10, color: COLORS.danger, fontWeight: '700' }}>YARENGEJEIGIHE</Text>
              )}
            </View>
          </TouchableOpacity>
        )}
      />

      <Modal
        visible={!!selectedCA}
        title="Amakuru y'Igikosorwa"
        onClose={() => { setSelected(null); setComment(""); }}
      >
        {selectedCA && (
          <ScrollView>
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                <Text style={{ fontSize: 16, fontWeight: '700' }}>{selectedCA.issueType}</Text>
                <StatusStamp status={selectedCA.status} />
              </View>

              <Text style={{ fontSize: 14, marginBottom: 12 }}>{selectedCA.description}</Text>

              <View style={{ gap: 4 }}>
                <Text style={{ fontSize: 12, color: COLORS.muted }}>
                  Byatanzwe na: <Text style={{ color: COLORS.ink }}>{selectedCA.raisedByName} ({selectedCA.raisedBy})</Text>
                </Text>
                <Text style={{ fontSize: 12, color: COLORS.muted }}>
                  Itariki ntarengwa: <Text style={{ color: COLORS.ink }}>{selectedCA.dueDate}</Text>
                </Text>
                <Text style={{ fontSize: 12, color: COLORS.muted }}>
                  Serivisi ihuriyeho: <Mono style={{ color: COLORS.primary }}>{selectedCA.recordId}</Mono>
                </Text>
              </View>
            </Card>

            {relatedService && (
              <Card>
                <Text style={{ fontSize: 11, textTransform: 'uppercase', color: COLORS.muted, marginBottom: 4 }}>
                  Serivisi Ijyanye na byo
                </Text>
                <Text style={{ fontWeight: '600' }}>{relatedService.type}</Text>
                <Text style={{ fontSize: 12 }}>Umutanga: {relatedService.practitioner}</Text>
                <Text style={{ fontSize: 12 }}>Itariki: {relatedService.date}</Text>
              </Card>
            )}

            {selectedCA.status === "Resolved" && (
              <Card>
                <Text style={{ fontSize: 11, textTransform: 'uppercase', color: COLORS.success, marginBottom: 4 }}>
                  Icyakozwe (Resolution)
                </Text>
                <Text style={{ fontSize: 14 }}>{selectedCA.resolutionNotes}</Text>
                <Text style={{ fontSize: 10, color: COLORS.muted, marginTop: 8 }}>
                  Kakosowe na: {selectedCA.resolvedByName} · {selectedCA.resolutionDate}
                </Text>
              </Card>
            )}

            {canResolve && (
              <View style={{ marginTop: 16 }}>
                <Text style={{ fontSize: 12, fontWeight: '700', marginBottom: 8 }}>
                  Andika icyakozwe kugira ngo iki kibazo gikemuke:
                </Text>
                <InputField
                  placeholder="Andika hano..."
                  value={comment}
                  onChangeText={setComment}
                  multiline
                />
                <View style={{ marginTop: 12 }}>
                  <PrimaryButton
                    title="Emeza ko Cyakozwe (Mark as Resolved)"
                    onPress={resolveCA}
                  />
                </View>
              </View>
            )}

            <View style={{ marginTop: 8 }}>
              <GhostButton title="Funga" onPress={() => { setSelected(null); setComment(""); }} />
            </View>
          </ScrollView>
        )}
      </Modal>
    </View>
  );
}

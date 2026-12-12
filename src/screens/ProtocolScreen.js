import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert, TextInput } from "react-native";
import { useVetlink } from "../store";
import { SectionHeader, Card, PrimaryButton, Field, InputField } from "../components";
import { COLORS } from "../theme";
import { PROTOCOL, PROTOCOL_META } from "../data";

export default function ProtocolScreen() {
  const { currentRole, isDemoMode } = useVetlink();
  const [settings, setSettings] = useState({ ...PROTOCOL });
  const isAdmin = currentRole === "ADMIN";

  const save = () => {
    Alert.alert("Kubika", "Amabwiriza ya Protocol yaguzwe neza muri Firestore.");
  };

  if (!isAdmin && !isDemoMode) {
    return (
      <View style={{ flex: 1, padding: 20, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: COLORS.muted }}>Wemerewe kureba iyi screen niba uri ADMIN gusa.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.bg, padding: 16 }}>
      <SectionHeader
        title="Protocol Settings"
        subtitle="Manage RAB / District Veterinary Rules (Section 38)"
      />

      <Card style={{ marginBottom: 16, backgroundColor: '#E4EEF0' }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.ink }}>PROTOCOL META</Text>
        <Text style={{ fontSize: 11, color: COLORS.muted }}>ID: {PROTOCOL_META.protocolId}</Text>
        <Text style={{ fontSize: 11, color: COLORS.muted }}>Effective: {PROTOCOL_META.effectiveDate}</Text>
        <Text style={{ fontSize: 11, color: COLORS.muted }}>Status: {PROTOCOL_META.versionStatus.toUpperCase()}</Text>
      </Card>

      <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.ink, marginBottom: 12 }}>Reproductive Windows (Days)</Text>

      <Card style={{ marginBottom: 16 }}>
        <Field label="PD Window Start (General)">
          <InputField
            keyboardType="numeric"
            value={String(settings.pdWindowStartDays)}
            onChangeText={(v) => setSettings({...settings, pdWindowStartDays: Number(v)})}
          />
        </Field>
        <Field label="PD Window End (General)">
          <InputField
            keyboardType="numeric"
            value={String(settings.pdWindowEndDays)}
            onChangeText={(v) => setSettings({...settings, pdWindowEndDays: Number(v)})}
          />
        </Field>
      </Card>

      <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.ink, marginBottom: 12 }}>PD Methods Specifics</Text>
      <Card style={{ marginBottom: 16 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Field label="Ultrasound Start">
              <InputField keyboardType="numeric" value={String(settings.pdUltrasoundStartDays)} onChangeText={(v) => setSettings({...settings, pdUltrasoundStartDays: Number(v)})} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Ultrasound End">
              <InputField keyboardType="numeric" value={String(settings.pdUltrasoundEndDays)} onChangeText={(v) => setSettings({...settings, pdUltrasoundEndDays: Number(v)})} />
            </Field>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Field label="Palpation Start">
              <InputField keyboardType="numeric" value={String(settings.pdPalpationStartDays)} onChangeText={(v) => setSettings({...settings, pdPalpationStartDays: Number(v)})} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Palpation End">
              <InputField keyboardType="numeric" value={String(settings.pdPalpationEndDays)} onChangeText={(v) => setSettings({...settings, pdPalpationEndDays: Number(v)})} />
            </Field>
          </View>
        </View>
      </Card>

      <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.ink, marginBottom: 12 }}>Gestation & Calving</Text>
      <Card style={{ marginBottom: 16 }}>
        <Field label="Gestation Period (Days)">
          <InputField keyboardType="numeric" value={String(settings.gestationDays)} onChangeText={(v) => setSettings({...settings, gestationDays: Number(v)})} />
        </Field>
        <Field label="Calving Alert Lead Time (Days)">
          <InputField keyboardType="numeric" value={String(settings.calvingAlertDays)} onChangeText={(v) => setSettings({...settings, calvingAlertDays: Number(v)})} />
        </Field>
      </Card>

      <PrimaryButton title="Save Protocol Changes" onPress={save} />
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

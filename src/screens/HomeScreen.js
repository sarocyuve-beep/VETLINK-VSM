import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useVetlink } from "../store";
import { SectionHeader, StatCard, Card, StatusStamp, AlertRow, Mono, SyncBadge } from "../components";
import { COLORS } from "../theme";

export default function HomeScreen() {
  const { farmers = [], animals = [], services = [], alerts = [], calvingRecords = [], syncInfo = {} } = useVetlink() || {};

  const pending = (services || []).filter((s) =>
    s && !["SARO Verified", "DARO Consolidated"].includes(s.status)
  ).length;

  const calvesCount = (calvingRecords || []).reduce((n, c) => n + (c.calfIds?.length || 0), 0);

  // Reba niba hari collection n'imwe ikiri muri cache gusa (Pending sync)
  const isSyncing = Object.values(syncInfo).some(info => info.fromCache);
  const unsyncedCount = (services || []).filter(s => s._synced === false).length +
                        (farmers || []).filter(f => f._synced === false).length +
                        (animals || []).filter(a => a._synced === false).length;

  return (
    <ScrollView style={{ flex: 1, padding: 16 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <SectionHeader title="Ahabanza" subtitle="Incamake y'ibikorwa n'ibitegerejwe uyu munsi" />

      {/* Sync Status Banner */}
      {unsyncedCount > 0 && (
        <View style={{ backgroundColor: "#fff4e5", padding: 10, borderRadius: 8, marginBottom: 16, flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderColor: "#ffe2b8" }}>
          <Text style={{ fontSize: 16 }}>⏳</Text>
          <Text style={{ fontSize: 13, color: "#b05d00", fontWeight: "600", flex: 1 }}>
            Hari amakuru {unsyncedCount} agitegereje kujya kuri server (Offline mode).
          </Text>
        </View>
      )}

      {/* Stats Row - Single Row, Compact */}
      <View style={{ flexDirection: "row", gap: 6, marginBottom: 16 }}>
        <StatCard small label="Aborozi" value={farmers.length} style={{ flex: 1 }} />
        <StatCard small label="Amatungo" value={animals.length} style={{ flex: 1 }} />
        <StatCard small label="Inyana" value={calvesCount} style={{ flex: 1 }} />
      </View>

      <View style={{ flexDirection: "row", gap: 6, marginBottom: 16 }}>
        <StatCard small label="Bitegerejwe" value={pending} tone="accent" style={{ flex: 1 }} />
        <StatCard small label="Ibyihutirwa" value={alerts.length} tone="danger" style={{ flex: 1 }} />
      </View>

      <Card>
        <Text style={{ fontWeight: "700", color: COLORS.ink, marginBottom: 10 }}>Serivisi ziheruka</Text>
        {(services || []).slice(-5).reverse().map((s) => (
          <View key={s.id} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border }}>
            <View>
              <Text style={{ fontSize: 13, color: COLORS.ink }}>{s.type}</Text>
              <Mono style={{ fontSize: 11 }}>{s.id} · {s.animalId} · {s.date}</Mono>
            </View>
            <StatusStamp status={s.status} />
          </View>
        ))}
      </Card>

      <Card>
        <Text style={{ fontWeight: "700", color: COLORS.ink, marginBottom: 10 }}>Ibyihutirwa</Text>
        {alerts.length === 0 ? (
          <Text style={{ fontSize: 12, color: COLORS.muted }}>Nta kintu cyihutirwa ubu.</Text>
        ) : (
          alerts.slice(0, 8).map((a) => <AlertRow key={a.id} alert={a} />)
        )}
      </Card>
    </ScrollView>
  );
}

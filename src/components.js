import React, { useState, useMemo } from "react";
import { View, Text, TextInput, TouchableOpacity, Modal as RNModal, FlatList, StyleSheet, Platform, Image } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import { COLORS, STATUS_STYLES, RADIUS } from "./theme";

export function Mono({ children, style }) {
  return <Text style={[{ fontFamily: "monospace", color: COLORS.ink }, style]}>{children}</Text>;
}

export function StatusStamp({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.Draft;
  return (
    <View style={{ backgroundColor: s.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4, alignSelf: "flex-start" }}>
      <Text style={{ color: s.fg, fontSize: 11, fontWeight: "600" }}>{s.label}</Text>
    </View>
  );
}

export function SyncBadge({ synced }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: synced ? "#e6f4ea" : "#fff4e5", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10, alignSelf: "flex-start" }}>
      <Text style={{ fontSize: 10 }}>{synced ? "☁️" : "⏳"}</Text>
      <Text style={{ fontSize: 9, fontWeight: "700", color: synced ? "#1e7e34" : "#b05d00" }}>{synced ? "SYNCED" : "PENDING"}</Text>
    </View>
  );
}

export function SectionHeader({ title, subtitle }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontSize: 22, fontWeight: "700", color: COLORS.ink }}>{title}</Text>
      {subtitle ? <Text style={{ fontSize: 13, color: COLORS.muted, marginTop: 2 }}>{subtitle}</Text> : null}
    </View>
  );
}

export function StatCard({ label, value, sub, tone = "primary", small = false, style }) {
  const toneColor = tone === "accent" ? COLORS.accent : tone === "danger" ? COLORS.danger : COLORS.primary;
  return (
    <View style={[styles.card, {
      borderLeftWidth: small ? 1 : 3,
      borderLeftColor: toneColor,
      flex: 1,
      minWidth: small ? 10 : 120,
      padding: small ? 1.5 : 12,
      marginBottom: small ? 0 : 10,
      minHeight: small ? 22 : 'auto',
      justifyContent: 'center'
    }, style]}>
      <Text style={{ fontSize: small ? 7 : 10, color: COLORS.muted, textTransform: "uppercase", fontWeight: '700' }} numberOfLines={1}>{label}</Text>
      <Text style={{ fontSize: small ? 9 : 26, fontWeight: "800", color: COLORS.ink, marginTop: small ? 0 : -4 }}>{value}</Text>
      {sub ? <Text style={{ fontSize: small ? 6 : 11, color: COLORS.muted, marginTop: -5 }} numberOfLines={1}>{sub}</Text> : null}
    </View>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function PassportCard({ title, idLabel, id, tone, lines, onPress, image, synced }) {
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper onPress={onPress} style={[styles.card, { flexDirection: "row", padding: 0, overflow: "hidden" }]}>
      <View style={{ width: 4, backgroundColor: tone }} />
      {image && (
        <View style={{ width: 80, height: "100%", backgroundColor: COLORS.bg, borderRightWidth: 1, borderRightColor: COLORS.border }}>
          <Image source={{ uri: image }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
        </View>
      )}
      <View style={{ padding: 14, flex: 1 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
          <View style={{ flexShrink: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: "700", color: COLORS.ink }}>{title}</Text>
            {synced !== undefined && <SyncBadge synced={synced} />}
          </View>
          <Mono style={{ fontSize: 11 }}>{idLabel}: {id}</Mono>
        </View>
        <View style={{ marginTop: 6 }}>
          {lines.map((l, i) => (
            <Text key={i} style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>
              <Text style={{ color: COLORS.ink }}>{l.k}: </Text>{l.v}
            </Text>
          ))}
        </View>
      </View>
    </Wrapper>
  );
}

export function AlertRow({ alert }) {
  const color = alert.severity === "danger" ? COLORS.danger : alert.severity === "success" ? COLORS.success : COLORS.accent;
  return (
    <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", marginBottom: 10 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color, marginTop: 5 }} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 13, color: COLORS.ink, fontWeight: "600" }}>{alert.kind}</Text>
        <Text style={{ fontSize: 12, color: COLORS.muted }}>{alert.detail}</Text>
      </View>
    </View>
  );
}

// Ibipimo by'amabuto — Section 41: abakoresha benshi bakorera ku murima (field)
// bakoresha intoki/agatoki gasa (rimwe na rimwe bambaye ibirindiro/gloves),
// akenshi bareba ecran ku zuba. MIN_TOUCH ni ubunini buto ntarengwa buke (44pt,
// nk'uko Apple/Android biherekeje) kugira ngo buri buto ku giti cyabo bworoshye
// gukandwaho nta kwibeshya (kwanga "fat-finger" errors kuri buto zegeranye).
const MIN_TOUCH = 44;

export function PrimaryButton({ title, onPress, tone = "primary", disabled, icon, size = "default" }) {
  const bg = disabled ? COLORS.border : tone === "danger" ? COLORS.danger : tone === "success" ? COLORS.success : COLORS.primary;
  const compact = size === "compact";
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      style={{
        backgroundColor: bg,
        minHeight: compact ? MIN_TOUCH : 50,
        paddingVertical: compact ? 10 : 14,
        paddingHorizontal: 18,
        borderRadius: RADIUS,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
      }}
    >
      {icon ? <Text style={{ fontSize: 15 }}>{icon}</Text> : null}
      <Text style={{ color: "#fff", fontWeight: "700", fontSize: compact ? 13 : 15 }}>{title}</Text>
    </TouchableOpacity>
  );
}

export function GhostButton({ title, onPress, size = "default" }) {
  const compact = size === "compact";
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        borderWidth: 1.5,
        borderColor: COLORS.border,
        minHeight: compact ? MIN_TOUCH : 50,
        paddingVertical: compact ? 10 : 14,
        paddingHorizontal: 18,
        borderRadius: RADIUS,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: COLORS.ink, fontWeight: "700", fontSize: compact ? 13 : 15 }}>{title}</Text>
    </TouchableOpacity>
  );
}

export function Field({ label, required, children }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 13, color: COLORS.ink, marginBottom: 4 }}>
        {label}{required ? <Text style={{ color: COLORS.danger }}> *</Text> : null}
      </Text>
      {children}
    </View>
  );
}

export function InputField(props) {
  return (
    <TextInput
      {...props}
      placeholderTextColor={COLORS.muted}
      style={[styles.input, props.style]}
      autoCapitalize={props.autoCapitalize || "none"}
      autoCorrect={props.autoCorrect ?? false}
    />
  );
}

export function SearchInput({ value, onChangeText, placeholder = "Shakisha...", style }) {
  return (
    <View style={[{ position: "relative" }, style]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.muted}
        style={[styles.input, { paddingLeft: 36, paddingRight: 36 }]}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Text style={{ position: "absolute", left: 12, top: 11, fontSize: 16 }}>🔍</Text>
      {value ? (
        <TouchableOpacity
          onPress={() => onChangeText("")}
          style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 40, justifyContent: "center", alignItems: "center" }}
        >
          <Text style={{ fontSize: 16, color: COLORS.muted }}>✕</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

// DateField — InputField isanzwe (ushobora kwandika intoki nk'uko byari
// bimeze), yongewaho agapine ka calendar (📅) gakinguza calendar nyayo
// (native date picker). Niba includeTime=true, nyuma yo guhitamo itariki,
// hakurikira picker y'isaha (HH:MM) — agaciro kanditswe ni "YYYY-MM-DD" cyangwa
// "YYYY-MM-DD HH:MM".
export function DateField({ value, onChangeText, placeholder = "YYYY-MM-DD", includeTime = false, style }) {
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);
  const [pendingDate, setPendingDate] = useState(null);

  const parseValue = () => {
    if (!value) return new Date();
    const [datePart, timePart] = String(value).split(" ");
    const d = new Date(datePart);
    if (isNaN(d.getTime())) return new Date();
    if (timePart) {
      const [h, m] = timePart.split(":").map(Number);
      d.setHours(h || 0, m || 0);
    }
    return d;
  };

  const formatValue = (d) => {
    const iso = d.toISOString().slice(0, 10);
    if (!includeTime) return iso;
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${iso} ${hh}:${mm}`;
  };

  const onDateChange = (event, selected) => {
    if (Platform.OS === "android") setShowDate(false);
    if (event.type === "dismissed" || !selected) { if (Platform.OS !== "android") setShowDate(false); return; }
    if (includeTime) {
      setPendingDate(selected);
      setShowDate(false);
      setShowTime(true);
    } else {
      setShowDate(false);
      onChangeText(formatValue(selected));
    }
  };

  const onTimeChange = (event, selected) => {
    if (Platform.OS === "android") setShowTime(false);
    if (event.type === "dismissed" || !selected) { if (Platform.OS !== "android") setShowTime(false); return; }
    const combined = new Date(pendingDate || selected);
    combined.setHours(selected.getHours(), selected.getMinutes());
    setShowTime(false);
    onChangeText(formatValue(combined));
  };

  const picker = (mode, val, onChange) => (
    <DateTimePicker value={val} mode={mode} display={Platform.OS === "ios" ? "spinner" : "default"} onChange={onChange} is24Hour />
  );

  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <InputField value={value} onChangeText={onChangeText} placeholder={includeTime ? `${placeholder} HH:MM` : placeholder} style={[{ flex: 1 }, style]} />
        <TouchableOpacity onPress={() => setShowDate(true)} style={{ marginLeft: 6, padding: 10, backgroundColor: COLORS.bg, borderRadius: 6, borderWidth: 1, borderColor: COLORS.border }}>
          <Text style={{ fontSize: 16 }}>📅</Text>
        </TouchableOpacity>
      </View>
      {showDate && Platform.OS === "android" && picker("date", parseValue(), onDateChange)}
      {showTime && Platform.OS === "android" && picker("time", pendingDate || parseValue(), onTimeChange)}
      {(showDate || showTime) && Platform.OS === "ios" && (
        <RNModal transparent animationType="fade" visible onRequestClose={() => { setShowDate(false); setShowTime(false); }}>
          <TouchableOpacity style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.3)", justifyContent: "flex-end" }} activeOpacity={1} onPress={() => { setShowDate(false); setShowTime(false); }}>
            <View style={{ backgroundColor: "#fff", padding: 12, borderTopLeftRadius: 12, borderTopRightRadius: 12 }}>
              {showDate && picker("date", parseValue(), (e, d) => d && setPendingDate(d))}
              {showTime && picker("time", pendingDate || parseValue(), (e, d) => d && setPendingDate((p) => { const c = new Date(p || parseValue()); c.setHours(d.getHours(), d.getMinutes()); return c; }))}
              <TouchableOpacity
                onPress={() => {
                  if (showTime) { onChangeText(formatValue(pendingDate || parseValue())); setShowTime(false); }
                  else if (includeTime) { setPendingDate(pendingDate || parseValue()); setShowDate(false); setShowTime(true); }
                  else { onChangeText(formatValue(pendingDate || parseValue())); setShowDate(false); }
                }}
                style={{ backgroundColor: COLORS.primary, borderRadius: 6, padding: 10, alignItems: "center", marginTop: 8 }}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>Emeza</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </RNModal>
      )}
    </View>
  );
}

// TimeField — nk'iya DateField ariko isaha gusa (HH:MM), ikoreshwa ku bintu
// nka "Hour of heat observation" aho itariki yonyine idahagije.
export function TimeField({ value, onChangeText, style }) {
  const [show, setShow] = useState(false);
  const parseValue = () => {
    const d = new Date();
    if (value) {
      const [h, m] = String(value).split(":").map(Number);
      if (!isNaN(h)) d.setHours(h, m || 0);
    }
    return d;
  };
  const onChange = (event, selected) => {
    if (Platform.OS === "android") setShow(false);
    if (event.type === "dismissed" || !selected) { if (Platform.OS !== "android") setShow(false); return; }
    const hh = String(selected.getHours()).padStart(2, "0");
    const mm = String(selected.getMinutes()).padStart(2, "0");
    onChangeText(`${hh}:${mm}`);
    if (Platform.OS === "ios") setShow(false);
  };
  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <InputField value={value} onChangeText={onChangeText} placeholder="HH:MM" style={[{ flex: 1 }, style]} />
        <TouchableOpacity onPress={() => setShow(true)} style={{ marginLeft: 6, padding: 10, backgroundColor: COLORS.bg, borderRadius: 6, borderWidth: 1, borderColor: COLORS.border }}>
          <Text style={{ fontSize: 16 }}>🕒</Text>
        </TouchableOpacity>
      </View>
      {show && <DateTimePicker value={parseValue()} mode="time" display={Platform.OS === "ios" ? "spinner" : "default"} onChange={onChange} is24Hour />}
    </View>
  );
}
// Iyo urutonde rw'amahitamo (options) runini (> SEARCH_THRESHOLD), hagaragara
// TextInput yo gushakisha (search-as-you-type): uko wandika, urutonde
// rurabarizwa buhoraho ukurikije "label" — nk'uko MD isaba ku ishakisha
// ry'umworozi (select_one_from_file + CSV / search-as-you-type), ingenzi
// cyane iyo abaworozi/amatungo ari benshi (scroll-and-tap ntibihagije).
const SEARCH_THRESHOLD = 6;

export function SelectField({ value, placeholder = "— Hitamo —", options, onSelect, renderLabel, searchPlaceholder = "Shakisha..." }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const label = value ? (renderLabel ? renderLabel(value) : value) : placeholder;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((item) => String(item.label ?? item).toLowerCase().includes(q));
  }, [options, query]);

  const close = () => { setOpen(false); setQuery(""); };

  return (
    <>
      <TouchableOpacity style={styles.input} onPress={() => setOpen(true)}>
        <Text style={{ color: value ? COLORS.ink : COLORS.muted }}>{label}</Text>
      </TouchableOpacity>
      <RNModal visible={open} transparent animationType="fade" onRequestClose={close}>
        <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={close}>
          <View style={styles.selectSheet}>
            {options.length > SEARCH_THRESHOLD && (
              <View style={styles.selectSearchWrap}>
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder={searchPlaceholder}
                  placeholderTextColor={COLORS.muted}
                  style={styles.input}
                  autoFocus
                  autoCorrect={false}
                />
              </View>
            )}
            <FlatList
              data={filtered}
              keyExtractor={(item, i) => String(item.value ?? item) + i}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const v = item.value ?? item;
                const lbl = item.label ?? item;
                return (
                  <TouchableOpacity style={styles.selectRow} onPress={() => { onSelect(v); close(); }}>
                    <Text style={{ color: COLORS.ink }}>{lbl}</Text>
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={<Text style={{ padding: 16, color: COLORS.muted }}>Nta bihuye n'ibyo washatse.</Text>}
            />
          </View>
        </TouchableOpacity>
      </RNModal>
    </>
  );
}

export function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{ minHeight: MIN_TOUCH, justifyContent: "center", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, backgroundColor: active ? COLORS.primary : COLORS.bg, borderWidth: 1.5, borderColor: active ? COLORS.primary : COLORS.border, marginRight: 8, marginBottom: 8 }}
    >
      <Text style={{ fontSize: 13, fontWeight: active ? "700" : "500", color: active ? "#fff" : COLORS.ink }}>{label}</Text>
    </TouchableOpacity>
  );
}

// MultiSelectChips — guhitamo byinshi (urugero: imirenge/sectors VSM
// izakoreramo) hifashishijwe chips ninini ku buryo umuntu uri kuri field
// yakanda neza (aho gukoresha checkbox ntoya cyangwa dropdown ihishe
// amahitamo menshi). Buri chip ni "toggle" — ukanda ukayongeraho/ukayikuraho.
export function MultiSelectChips({ options, value = [], onChange, columns = 2 }) {
  const toggle = (opt) => {
    if (value.includes(opt)) onChange(value.filter((v) => v !== opt));
    else onChange([...value, opt]);
  };
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
      {options.map((opt) => {
        const active = value.includes(opt);
        return (
          <TouchableOpacity
            key={opt}
            onPress={() => toggle(opt)}
            style={{
              minHeight: MIN_TOUCH,
              minWidth: `${100 / columns - 3}%`,
              flexGrow: 1,
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "row",
              gap: 6,
              paddingHorizontal: 12,
              paddingVertical: 10,
              borderRadius: 8,
              backgroundColor: active ? COLORS.primary : COLORS.bg,
              borderWidth: 1.5,
              borderColor: active ? COLORS.primary : COLORS.border,
              marginRight: 6,
              marginBottom: 6,
            }}
          >
            <Text style={{ fontSize: 12 }}>{active ? "✓" : ""}</Text>
            <Text style={{ fontSize: 13, fontWeight: active ? "700" : "500", color: active ? "#fff" : COLORS.ink, textAlign: "center" }}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// PractitionerIdentity — "identity card" y'umuganga wakoze igikorwa (Section
// 2/3 audit trail): izina, License No. na Phone. Ikoreshwa aho hose serivisi
// igaragarizwa buri rwego (Umuganga ubwe, VSM, SARO, DARO) n'Umworozi, kugira
// ngo buri wese amenye NEZA ni nde wakoze iki gikorwa, atari izina gusa.
export function PractitionerIdentity({ practitioner, compact = false }) {
  if (!practitioner) return null;
  const { name, license, phone, vsmCompany } = practitioner;
  if (compact) {
    return (
      <Text style={{ fontSize: 11, color: COLORS.muted }}>
        {name}
        {license ? ` · Lisansi: ${license}` : ""}
        {phone ? ` · Tel: ${phone}` : ""}
        {vsmCompany ? ` · VSM: ${vsmCompany}` : ""}
      </Text>
    );
  }
  return (
    <View style={{ backgroundColor: COLORS.bg, borderRadius: 6, padding: 10, marginBottom: 10 }}>
      <Text style={{ fontSize: 10, textTransform: "uppercase", color: COLORS.muted, marginBottom: 4 }}>Uwakoze iki gikorwa (Practitioner)</Text>
      <Text style={{ fontSize: 13, fontWeight: "700", color: COLORS.ink }}>{name}</Text>
      <Text style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>
        Numero y'uruhushya (License No.): <Text style={{ color: COLORS.ink }}>{license || "Ntizwi"}</Text>
      </Text>
      <Text style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>
        Telefoni: <Text style={{ color: COLORS.ink }}>{phone || "Ntizwi"}</Text>
      </Text>
      <Text style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>
        Company ya VSM abarizwamo: <Text style={{ color: COLORS.ink }}>{vsmCompany || "Ntizwi"}</Text>
      </Text>
    </View>
  );
}

export function ImagePickerField({ label, image, onImagePicked, onRemove }) {
  const pickImage = async (useCamera = false) => {
    let result;
    if (useCamera) {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        alert("Twemereye gukoresha Camera kugira ngo ufate ifoto.");
        return;
      }
      result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });
    } else {
      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });
    }

    if (!result.canceled) {
      onImagePicked(result.assets[0].uri);
    }
  };

  return (
    <View style={{ marginBottom: 12 }}>
      {label && <Text style={{ fontSize: 13, color: COLORS.ink, marginBottom: 8 }}>{label}</Text>}
      {image ? (
        <View>
          <Image source={{ uri: image }} style={{ width: "100%", height: 160, borderRadius: 6, backgroundColor: COLORS.bg }} />
          <TouchableOpacity onPress={onRemove} style={{ marginTop: 4, minHeight: 44, justifyContent: "center" }}>
            <Text style={{ color: COLORS.danger, fontSize: 13, fontWeight: "600" }}>Kuraho iyi foto</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity
            onPress={() => pickImage(true)}
            style={{ flex: 1, backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, padding: 12, borderRadius: 6, alignItems: "center" }}
          >
            <Text style={{ fontSize: 20 }}>📷</Text>
            <Text style={{ fontSize: 12, color: COLORS.ink }}>Fata ifoto</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => pickImage(false)}
            style={{ flex: 1, backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, padding: 12, borderRadius: 6, alignItems: "center" }}
          >
            <Text style={{ fontSize: 20 }}>🖼️</Text>
            <Text style={{ fontSize: 12, color: COLORS.ink }}>Gallery</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export function Modal({ visible, title, onClose, children }) {
  return (
    <RNModal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <Text style={{ fontSize: 17, fontWeight: "700", color: COLORS.ink }}>{title}</Text>
            <TouchableOpacity onPress={onClose}><Text style={{ fontSize: 18, color: COLORS.muted }}>✕</Text></TouchableOpacity>
          </View>
          {children}
        </View>
      </View>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS, borderWidth: 1, borderColor: COLORS.border, padding: 14, marginBottom: 10 },
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: COLORS.ink },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(22,36,28,0.5)", justifyContent: "flex-end" },
  modalSheet: { backgroundColor: COLORS.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, maxHeight: "90%", padding: 16 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  selectSheet: { backgroundColor: COLORS.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, maxHeight: "70%", marginTop: "auto" },
  selectSearchWrap: { padding: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  selectRow: { paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
});

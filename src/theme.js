// VETLINK — design tokens (zihuye n'iza prototype ya web)
export const COLORS = {
  ink: "#16241C",
  primary: "#1B2B22",
  primaryLight: "#2B4433",
  bg: "#EEF1EA",
  surface: "#FBFBF7",
  border: "#D8DBCE",
  accent: "#C98A2B",
  accentSoft: "#F3E3C6",
  danger: "#B24632",
  dangerSoft: "#F3DCD5",
  success: "#3F7D4F",
  successSoft: "#DCEBDF",
  muted: "#6B7266",
  white: "#FFFFFF",
};

export const STATUS_STYLES = {
  Draft: { bg: "#E4E6DC", fg: "#5B6156", label: "Ubwo bwanditse" },
  Submitted: { bg: COLORS.accentSoft, fg: "#8A5E1D", label: "Byoherejwe" },
  "VSM Review": { bg: COLORS.accentSoft, fg: "#8A5E1D", label: "Kuri VSM" },
  "VSM Approved": { bg: "#E4E9DC", fg: "#3E5A3F", label: "VSM yemeje" },
  "SARO Verification": { bg: "#DCE4EF", fg: "#2F4A6B", label: "Kuri SARO" },
  Returned: { bg: COLORS.dangerSoft, fg: COLORS.danger, label: "Byasubijwe ku Muganga" },
  "Returned to VSM": { bg: COLORS.dangerSoft, fg: COLORS.danger, label: "Byasubijwe kuri VSM" },
  "SARO Verified": { bg: COLORS.successSoft, fg: COLORS.success, label: "Byemejwe" },
  "DARO Consolidated": { bg: COLORS.primary, fg: COLORS.bg, label: "Bya DARO" },
  // Imyirondoro / Accounts (self-registration & approvals) — Section 40+
  Pending: { bg: COLORS.accentSoft, fg: "#8A5E1D", label: "Bitegereje kwemezwa" },
  Approved: { bg: COLORS.successSoft, fg: COLORS.success, label: "Byemejwe" },
  Rejected: { bg: COLORS.dangerSoft, fg: COLORS.danger, label: "Byanzwe" },
};

export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const RADIUS = 8;

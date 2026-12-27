import { Pressable, Text, StyleSheet } from "react-native";
type Props = {
  label: string;
  action: () => void;
  variant?: "pill" | "plain" | "accent" | "hire";
  name?: string;
};
export function Button({ label, action, variant = "pill", name }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name ?? label}
      onPress={action}
      style={({ pressed }) => [
        s.base,
        s[variant],
        pressed && { opacity: 0.65 },
      ]}
    >
      <Text
        style={[
          s.text,
          variant === "hire" && s.hireText,
          variant === "accent" && s.dark,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
const s = StyleSheet.create({
  base: {
    paddingHorizontal: 12,
    minHeight: 44,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    maxWidth: "100%",
  },
  pill: { backgroundColor: "#1c182a", borderWidth: 1, borderColor: "#393049" },
  plain: { paddingHorizontal: 4 },
  hire: { backgroundColor: "#debdff", paddingHorizontal: 18 },
  hireText: { color: "#211431", fontWeight: "700" },
  accent: { backgroundColor: "#debdff", minWidth: 44 },
  text: {
    color: "#dfd0f8",
    fontWeight: "500",
    fontSize: 14,
    textAlign: "center",
  },
  dark: { color: "#211431", fontWeight: "700", fontSize: 21 },
});

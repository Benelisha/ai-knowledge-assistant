import { Modal, Pressable, StyleSheet, ScrollView, Text, View } from "react-native";
import { styles as s } from "../theme/styles";
export function Panel({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal transparent onRequestClose={close}>
      <ScrollView
        contentContainerStyle={s.overlay}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          accessible={false}
          focusable={false}
          style={StyleSheet.absoluteFill}
          onPress={close}
        />
        <View style={s.card} testID="panel">
          <View style={[s.row, { justifyContent: "space-between" }]}>
            <Text style={[s.body, { fontSize: 21, fontWeight: "600" }]}>
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={close}
              style={({ pressed }) => ({
                width: 44,
                height: 44,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <Text style={{ color: "#dfd0f8", fontSize: 26 }}>×</Text>
            </Pressable>
          </View>
          {children}
        </View>
      </ScrollView>
    </Modal>
  );
}

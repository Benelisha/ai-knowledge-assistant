import { Modal, ScrollView, Text, View } from "react-native";
import { Button } from "./Button";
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
        <View style={s.card} testID="panel">
          <View style={[s.row, { justifyContent: "space-between" }]}>
            <Text style={[s.body, { fontSize: 21, fontWeight: "600" }]}>
              {title}
            </Text>
            <Button label="Close" action={close} variant="plain" />
          </View>
          {children}
        </View>
      </ScrollView>
    </Modal>
  );
}

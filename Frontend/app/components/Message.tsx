import { View, Text, Linking } from "react-native";
import { Button } from "./Button";
import { styles as s } from "../theme/styles";
import type { Turn } from "../types/chat";
export function Message({
  turn,
  contact,
}: {
  turn: Turn;
  contact: () => void;
}) {
  return (
    <View style={s.turn} testID="turn">
      <Text style={s.question}>{turn.question}</Text>
      <View testID={turn.done ? "evidence" : "loading"}>
        {turn.semantic === "related" && (
          <Text style={s.hint}>Closest match</Text>
        )}
        {turn.answer && (
          <Text style={s.body}>
            {turn.done ? turn.answer : "Checking related notes…"}
          </Text>
        )}
        {turn.offerContact && (
          <View style={s.row}>
            <Button label="Contact Doron" variant="hire" action={contact} />
          </View>
        )}
        {turn.notes.map((n) => (
          <View key={n.id}>
            <Text selectable style={s.body}>
              {n.text}
            </Text>
            <View style={s.row}>
              <Button
                variant="plain"
                label={n.title + " ↗"}
                action={() => Linking.openURL(n.url)}
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

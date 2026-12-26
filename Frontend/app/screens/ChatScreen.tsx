import { useRef } from "react";
import {
  Linking,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";
import { profile, prompts, followUps } from "../config/profile";
import { useChat } from "../hooks/useChat";

function Button({ label, action }: { label: string; action: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      style={styles.button}
      onPress={action}
    >
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );
}

export default function ChatScreen() {
  const { messages, value, set, ask, reset, contact, setContact } = useChat();
  const next = followUps[messages.at(-1)?.notes[0]?.id ?? -1];
  const scroll = useRef<ScrollView>(null);
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.page}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.row}>
            <Text style={styles.body}>{profile.name}</Text>
            <Button
              label={contact ? "Close" : "Contact"}
              action={() => setContact(!contact)}
            />
          </View>
          {contact && (
            <View style={styles.row}>
              <Button
                label="Email"
                action={() => Linking.openURL("mailto:" + profile.email)}
              />
              <Button
                label="Copy email"
                action={() => Clipboard.setStringAsync(profile.email)}
              />
              <Button
                label="LinkedIn"
                action={() => Linking.openURL(profile.linkedin)}
              />
            </View>
          )}
          <ScrollView
            ref={scroll}
            contentContainerStyle={styles.log}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => scroll.current?.scrollToEnd()}
          >
            {!messages.length && (
              <>
                <Text style={styles.title}>Ask Doron</Text>
                <View style={styles.row}>
                  {prompts.map(([label, q]) => (
                    <Button key={q} label={label} action={() => ask(q)} />
                  ))}
                </View>
              </>
            )}
            {messages.map((m) => (
              <View key={m.id} style={styles.turn}>
                <Text style={styles.question}>{m.question}</Text>
                {m.answer && <Text style={styles.body}>{m.answer}</Text>}
                {m.notes.map((n) => (
                  <View key={n.id}>
                    <Text style={styles.body}>{n.text}</Text>
                    <Button
                      label={n.title + " ↗"}
                      action={() => Linking.openURL(n.url)}
                    />
                  </View>
                ))}
              </View>
            ))}
            {next && <Button label={next} action={() => ask(next)} />}
          </ScrollView>
          <View style={styles.row}>
            {!!messages.length && <Button label="Reset" action={reset} />}
            <TextInput
              style={[styles.body, styles.input]}
              value={value}
              onChangeText={set}
              placeholder="Ask about my work…"
              placeholderTextColor="#b5afc6"
              maxLength={220}
              returnKeyType="send"
              onSubmitEditing={() => ask(value)}
            />
            <Button label="Send" action={() => ask(value)} />
          </View>
          <Button
            label="How I built it"
            action={() =>
              Linking.openURL(
                profile.repo + "/blob/main/docs/interview-guide.md",
              )
            }
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#090910", paddingHorizontal: 16 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
    paddingVertical: 8,
  },
  log: { flexGrow: 1, justifyContent: "center" },
  title: {
    fontSize: 48,
    color: "#eadbff",
    textAlign: "center",
    marginBottom: 24,
  },
  body: { color: "#fff", fontSize: 16, lineHeight: 24 },
  link: { color: "#deceff" },
  question: { fontSize: 18, color: "#ecb8e7", textAlign: "right" },
  turn: { gap: 14, paddingVertical: 18 },
  button: {
    padding: 12,
    borderRadius: 30,
    backgroundColor: "#252238",
    alignSelf: "flex-start",
  },
  input: { flex: 1, padding: 12, borderRadius: 28, backgroundColor: "#211e2d" },
});

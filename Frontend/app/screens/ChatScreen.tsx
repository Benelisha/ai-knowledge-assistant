import { useRef, useState } from "react";
import {
  Linking,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { profile, prompts, followUps } from "../config/profile";
import { useChat } from "../hooks/useChat";
import { Button } from "../components/Button";
import { BuildInfo } from "../components/BuildInfo";
import { Contact } from "../components/Contact";
import { Message } from "../components/Message";
import { Orb } from "../components/Orb";
import { styles as s } from "../theme/styles";

export default function ChatScreen() {
  const {
    messages,
    value,
    set,
    ask,
    reset,
    contact,
    setContact,
    busy,
    runtime,
  } = useChat();
  const [info, showInfo] = useState(false);
  const next = followUps[messages.at(-1)?.notes[0]?.id ?? -1];
  const scroll = useRef<ScrollView>(null);
  const chatting = messages.length > 0;
  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.page}>
        <KeyboardAvoidingView
          style={s.layout}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={[s.row, s.bar]}>
            <Button
              label={profile.name}
              variant="plain"
              action={() => Linking.openURL(profile.linkedin)}
            />
            <View style={s.row}>
              <Button
                label="‹/›"
                name="Source code"
                variant="plain"
                action={() => Linking.openURL(profile.repo)}
              />
              <Button
                label="Hire me"
                variant="hire"
                action={() => setContact(true)}
              />
            </View>
          </View>
          <ScrollView
            ref={scroll}
            contentContainerStyle={s.log}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() =>
              chatting && scroll.current?.scrollToEnd()
            }
          >
            <View style={s.content}>
              <Orb busy={busy} compact={chatting} />
              {!chatting && (
                <>
                  <Text style={s.title}>Ask Doron</Text>
                  <Text style={s.role}>Senior Full-Stack Engineer</Text>
                  <Text style={s.meta}>
                    16 years of experience · Recife, Brazil
                  </Text>
                  <View style={[s.row, s.center]}>
                    {prompts.map(([label, q]) => (
                      <Button key={q} label={label} action={() => ask(q)} />
                    ))}
                  </View>
                </>
              )}
              {messages.map((m) => (
                <Message key={m.id} turn={m} contact={() => setContact(true)} />
              ))}
              {next && (
                <View style={s.row}>
                  <Button label={next} action={() => ask(next)} />
                </View>
              )}
            </View>
          </ScrollView>
          <View style={[s.content, s.row, s.composer]}>
            {chatting && (
              <Button
                label="↺"
                name="Reset chat"
                variant="plain"
                action={reset}
              />
            )}
            <TextInput
              style={[s.body, s.input]}
              value={value}
              onChangeText={set}
              placeholder="Ask about my CV or work…"
              accessibilityLabel="Ask about my CV or work"
              placeholderTextColor="#b5afc6"
              maxLength={220}
              returnKeyType="send"
              onSubmitEditing={() => ask(value)}
            />
            <Button
              label="↑"
              name="Send"
              variant="accent"
              action={() => ask(value)}
            />
          </View>
          <Button
            label="How I built this portfolio"
            variant="plain"
            action={() => showInfo(true)}
          />
          {contact && <Contact close={() => setContact(false)} />}
          {info && (
            <BuildInfo runtime={runtime} close={() => showInfo(false)} />
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

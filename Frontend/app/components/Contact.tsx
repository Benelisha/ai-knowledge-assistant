import { useState } from "react";
import { Linking, Text } from "react-native";
import * as Clipboard from "expo-clipboard";
import { profile } from "../config/profile";
import { Button } from "./Button";
import { Panel } from "./Panel";
import { styles as s } from "../theme/styles";
export function Contact({ close }: { close: () => void }) {
  const [label, setLabel] = useState("Copy email");
  return (
    <Panel title="Contact Doron" close={close}>
      <Text selectable style={s.body}>
        {profile.email}
      </Text>
      <Button
        label="Email ↗"
        action={() => Linking.openURL("mailto:" + profile.email)}
      />
      <Button
        label={label}
        action={async () => {
          try {
            setLabel(
              (await Clipboard.setStringAsync(profile.email))
                ? "Copied"
                : "Select email above",
            );
          } catch {
            setLabel("Select email above");
          }
        }}
      />
      <Button
        label="LinkedIn ↗"
        action={() => Linking.openURL(profile.linkedin)}
      />
    </Panel>
  );
}

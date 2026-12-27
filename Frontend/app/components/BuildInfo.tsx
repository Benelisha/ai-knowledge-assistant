import { Linking, Text } from "react-native";
import { profile } from "../config/profile";
import { Button } from "./Button";
import { Panel } from "./Panel";
import { supportsInference } from "../services/inference";
import type { Runtime } from "../types/chat";
import { styles as s } from "../theme/styles";
export function BuildInfo({
  runtime,
  close,
}: {
  runtime: Runtime;
  close: () => void;
}) {
  return (
    <Panel title="How I built it" close={close}>
      <Text style={s.body}>
        One React Native screen, built with Expo. GitHub Pages serves the
        browser version.
      </Text>
      <Text style={s.body}>
        Python indexes my notes before deployment. Your device searches them
        locally. FastAPI is a separate development API.
      </Text>
      <Text style={s.body}>
        MiniLM connects phrases like “coach engineers” and “mentor developers”.
        The words you read come from the linked notes.
      </Text>
      <Text style={s.hint}>
        {supportsInference
          ? "MiniLM L3 · " + (runtime === "Idle" ? "Loads on demand" : runtime)
          : "Local keyword search · MiniLM needs a supported browser"}
      </Text>
      <Button
        label="See the code ↗"
        action={() =>
          Linking.openURL(profile.repo + "/blob/main/docs/code-tour.md")
        }
      />
      <Button
        label="MiniLM on Hugging Face ↗"
        action={() =>
          Linking.openURL(
            "https://huggingface.co/Xenova/paraphrase-MiniLM-L3-v2",
          )
        }
      />
    </Panel>
  );
}

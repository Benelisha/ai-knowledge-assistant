# Local model comparison

The original recruiter checks look for facts in the displayed evidence. FLAN-T5 Small can highlight a quote, but only after search has returned a passage. If a passage is missing, that model never sees it. This explains why the previous AI toggle had little effect on those scores.

<img src="images/build.png" width="310" alt="How I built it panel with MiniLM, FLAN-T5 and search controls">

## Browser experiment

I reset the conversation before each question and checked for the expected fact or a refusal. The same 12 questions scored **6/12 with search alone** and **10/12 with MiniLM**. Four recovered answers displayed a closest-match label and linked directly to the portfolio sources. The two misses were cautious refusals. This is a small development sample. Some questions were used to test topic labels and I tightened financial evidence checks after observing a false positive.

| Question | Search | MiniLM |
| --- | --- | --- |
| Does he coach other engineers? | Miss | Pass |
| How does he keep credentials safe? | Miss | Pass |
| Where does the AI run? | Pass | Pass |
| Has Doron guided less experienced colleagues? | Miss | Miss |
| Where does he call home? | Miss | Miss |
| Does he know how to handle confidential keys? | Miss | Pass |
| What stops an older response from replacing the new one? | Miss | Pass |
| Did he lead mobile game releases? | Pass | Pass |
| Can he join our team tomorrow? | Pass | Pass |
| Where did he study for his degree? | Pass | Pass |
| How much did his games earn? | Pass | Pass |
| Does he support weekend shifts? | Pass | Pass |

The first MiniLM result took 4.3 seconds including the download. The median across the next 11 questions was 27 ms from submitting the question to seeing a completed turn, including browser automation and some turns that skipped inference. These are local Chrome observations. Mobile devices and slower networks can take longer. Keyword results appear as soon as they are available.

The existing suites still scored 30/30 and 28/30. The unresolved database follow-up and game embedding question are documented in [the second interview](recruiter-challenge.md).

## Why these models?

- [MiniLM L3](https://huggingface.co/Xenova/paraphrase-MiniLM-L3-v2) uses about 17.5 MB of 8-bit model weights. A worker embeds topic labels once and matches new questions by cosine similarity. The top score needs to reach 0.36 and lead the next by 0.065. These are heuristics, not probabilities. A confident match can reorder sources or offer a related note when keyword search returns none.
- [FLAN-T5 Small](https://huggingface.co/Xenova/flan-t5-small) is still available for a grounded generation demo. It uses roughly 95 MB of quantized weights plus runtime assets.
- I tried [SmolLM2 135M Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct) in a separate Chrome worker. Its 4-bit ONNX file was 182 MB. It took about 26 seconds to load and even changed Doron's name to “Daron” in a location answer. The site does not download it.

## Replay

With Chrome installed, start a local preview using the [README](../README.md), then run the following from Frontend. The first script accepts the live URL as an optional argument. It prints both successful answers and misses.

```sh
node tests/paraphrases.mjs
npm run smoke
```

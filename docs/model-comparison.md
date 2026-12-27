# Does MiniLM improve retrieval?

I ran the same 12 prompts in Chrome, resetting the conversation between questions. The first pass used the model worker. The second blocked that worker and reloaded the app. Search alone passed **7/12**. MiniLM passed **10/12**. The three extra matches concern mentoring and credential security.

<img src="images/build.png" width="300" alt="How I built it panel describing the index and MiniLM">

| Prompt | Keyword search | With MiniLM |
| --- | --- | --- |
| Does he coach other engineers? | Miss | Pass |
| How does he keep credentials safe? | Miss | Pass |
| Where does the AI run? | Pass | Pass |
| Has Doron guided less experienced colleagues? | Miss | Miss |
| Where does he call home? | Miss | Miss |
| Does he know how to handle confidential keys? | Miss | Pass |
| What stops an older response from replacing the new one? | Pass | Pass |
| Did he lead mobile game releases? | Pass | Pass |
| Can he join our team tomorrow? | Pass | Pass |
| Where did he study for his degree? | Pass | Pass |
| How much did his games earn? | Pass | Pass |
| Does he support weekend shifts? | Pass | Pass |

The first completed model-assisted answer took 6.8 seconds including initialization. The median of the next eleven turns was 27 ms, including automation and turns that skipped inference. These are local observations. Keyword results can appear before inference finishes.

This is a small development set. The checks look for expected facts or appropriate refusals. A correct phrase can occur beside unrelated material. Neither the scores nor the latency establish performance on other questions or devices.

Run `node tests/paraphrases.mjs` in Frontend with a [local preview](../README.md) running. See the [first interview](recruiter-test.md) and [follow-up suite](recruiter-challenge.md) for longer conversations.

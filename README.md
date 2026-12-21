# Story continuity assistant

An experiment in retrieval-augmented generation (RAG). Can an assistant answer questions about a fictional world and cite the passages that support each answer?

## Planned milestones

- [ ] Write a small collection of original story notes and reference questions.
- [ ] Index passages with embeddings and retrieve the closest matches.
- [ ] Generate answers with source IDs and flag questions the notes cannot answer.
- [ ] Measure retrieval accuracy and check whether citations support each answer.

## First test case

If the notes say Mira left the key at the library, the assistant should cite that passage when asked where the key is. If asked who found it, the assistant should say the notes do not tell us.

// Original practice. Lesson numbers point to the LearnAstra reading in ai75-plan.
export type Exercise = {
  lesson: number
  prompt: string
  answer: string
  criteria: string[]
  followUp: string
}
export const foundations: Record<number, Exercise> = {
  1: {
    lesson: 1,
    prompt: 'Your tournament model gives Iowa a 58% win probability. A recap generator repeatedly writes “Iowa is a lock.” A colleague calls that independent confirmation. How would you respond, and what would you change before publishing?',
    answer: 'Both outputs can come from the same evidence. The generator chooses a likely continuation of its input. Repeating a phrase says nothing about how often Iowa wins. I would render the team and probability from the stored prediction, restrict the prose to supported claims, and reject certainty language. To check calibration, I would compare historical forecasts near 58% with observed wins on held-out games.',
    criteria: ['Distinguish next-token likelihood from win probability', 'Explain why repeated wording adds no independent evidence', 'Give a publication safeguard and a calibration check'],
    followUp: 'What would you display if the prediction record were missing?'
  },
  2: {
    lesson: 2,
    prompt: 'Two scouting feeds contain the same number of words. One uses short team names and the other uses IDs, punctuation and accented names. You have 8,192 tokens, including 992 for instructions and formatting and 1,200 reserved for output. How would you decide which records fit?',
    answer: 'The records have a 6,000-token budget. I would serialize the real request with the deployed tokenizer and chat template, including delimiters. Subword splits and byte fallback can make equal word counts cost very different amounts. I would add whole records in priority order, recount the assembled request and log which IDs were omitted.',
    criteria: ['Derive the 6,000-token budget', 'Explain why word counts can mislead', 'Count the final formatted request and preserve record boundaries'],
    followUp: 'What would you remeasure after changing model providers?'
  },
  3: {
    lesson: 1,
    prompt: 'A new injury report changes a generated preview immediately. An engineer says the model learned the injury permanently. Walk through what changes during generation and predict what a fresh request without the report will do.',
    answer: 'The report changes the prompt tokens and their hidden representations. Each generated token extends the sequence and, with caching, adds keys and values for later steps. Ordinary inference leaves the trained weights fixed. A fresh request without that context, retrieval or saved memory has no reliable way to use the new fact.',
    criteria: ['Identify the changed input and evolving sequence', 'Explain what a KV cache retains', 'Distinguish temporary context from a parameter update'],
    followUp: 'How would you test whether retrieval supplied the injury report a second time?'
  },
  4: {
    lesson: 3,
    prompt: 'A report says “State pressed early. Tech broke the press. It scored twice.” Explain how a causal attention head at “It” can use both teams’ names. Why can’t the attention map alone settle which team scored?',
    answer: 'The current query is compared with keys at eligible positions. Scaled scores are masked to exclude future positions and normalized with softmax. The head combines values using those weights. Earlier context can make Tech more relevant, but other heads, residual paths and later layers contribute. I would check the play log or replace the pronoun with an explicit team ID.',
    criteria: ['Connect queries and keys to relevance', 'Describe causal masking and the weighted sum of values', 'Explain the limit of attention as evidence'],
    followUp: 'At the position of “It”, which words in that last sentence are still invisible?'
  },
  5: {
    lesson: 1,
    prompt: 'A recap service must keep the winning team fixed while offering varied prose. A teammate wants to tune temperature until the winner is always right. Design a better control and describe how you would test it.',
    answer: 'With positive temperature, dividing logits by a smaller value sharpens the sampling distribution. A consistently wrong top token can still win. I would bind the winner to a validated result ID and allow variation only in the surrounding description. I would repeat generation across temperatures and count entity mismatches separately from wording diversity.',
    criteria: ['Predict how temperature changes sampling', 'Describe why deterministic output can be wrong', 'Protect the result field and test factual consistency'],
    followUp: 'What should happen if the play log and final score disagree?'
  },
  6: {
    lesson: 4,
    prompt: 'A teammate proposes removing the feed-forward layers because attention already combines the scouting notes. Trace a single token through a modern pre-normalized decoder block and explain what that change would remove.',
    answer: 'A normalized hidden state enters causal self-attention. The heads mix information across allowed positions and their projected output is added to the residual stream. A second normalization feeds a position-wise nonlinear network whose output is added back. Removing that network eliminates a learned nonlinear transformation at each position, even though context mixing remains.',
    criteria: ['Describe cross-position mixing', 'Locate normalization and both residual additions', 'Explain the position-wise nonlinear transformation'],
    followUp: 'How could you compare the two designs at a matched compute budget?'
  },
  7: {
    lesson: 4,
    prompt: 'A training run processes an entire target recap in parallel. Product asks why the live app cannot emit every word at once. Use the training inputs and the inference loop to explain the difference.',
    answer: 'During teacher forcing, the known target sequence supplies shifted inputs for all positions. The causal mask prevents each position from reading its answer. At inference the next generated token supplies input for the following step, so ordinary autoregressive decoding has a sequential dependency. Caching reduces repeated work while that dependency remains.',
    criteria: ['Explain shifted training inputs', 'Explain what the mask prevents', 'Identify the live dependency and the limit of caching'],
    followUp: 'Which part of a live request can still process many positions in parallel?'
  },
  8: {
    lesson: 1,
    prompt: 'A play-by-play assistant keeps repeating the last line. Walk through one generation step from the last hidden state to the next model call. Where would you look for a loop bug before changing the model?',
    answer: 'The output projection produces vocabulary logits. The decoder applies its controls and selects a token by sampling or taking the highest score. It checks stop conditions and, if continuing, feeds the selected token at the next position with the updated cache or recomputes the extended prefix. I would trace token IDs, position counters and cache lengths to see whether the service keeps resending an unchanged prefix.',
    criteria: ['Connect hidden state to vocabulary scores', 'Explain selection and stopping', 'Name a trace that distinguishes a stale prefix from model repetition'],
    followUp: 'How could a streaming client duplicate a line even when the token trace is correct?'
  },
  9: {
    lesson: 5,
    prompt: 'A search for Miami (OH) returns Miami (FL) previews. Your top hit has cosine similarity 0.96. What does the score establish, and how would you repair and evaluate the search?',
    answer: 'A high cosine means the vectors point in similar directions in that embedding space. Both teams share vocabulary. I would resolve the school to a stable team ID, filter by team and season, then rank eligible passages. I would test ambiguous aliases separately and track wrong-team hits alongside recall at k.',
    criteria: ['Interpret cosine geometrically', 'Separate entity resolution from ranking', 'Evaluate on ambiguous names with explicit metrics'],
    followUp: 'How would you handle a query containing only “Miami”?'
  },
  10: {
    lesson: 5,
    prompt: 'A query vector is (1, 0). Passage A is (3, 4) and passage B is (1, 0). A search migration changes raw dot product to cosine. Which result wins under each metric, and what should you audit before rollout?',
    answer: 'Dot products are 3 and 1, so A wins. The passage norms are 5 and 1 and the query has unit length. Cosines are 0.6 and 1, so B wins. Normalizing both sides makes dot product equal cosine for nonzero vectors. I would check the training objective, index configuration and ranking changes on labeled queries.',
    criteria: ['Compute the dot products', 'Compute cosine scores and explain the reversal', 'Connect normalization and model training to the index choice'],
    followUp: 'How would you handle a zero vector in the indexing pipeline?'
  },
  11: {
    lesson: 1,
    prompt: 'A decoder assigns four possible next tokens masses of 42%, 28%, 20% and 10%. A formatting rule removes the first and last. A dashboard still reports 28% for the second token. What should a sampler use and how would you label both numbers?',
    answer: 'The permitted mass is 48%. The conditional probability for the second token is 28/48, about 58.33%, and the other survivor receives 20/48, about 41.67%. I would label 28% as the original model probability and 58.33% as the sampling probability after the constraint. The two survivors must sum to one.',
    criteria: ['Identify the permitted mass', 'Renormalize both surviving tokens', 'Distinguish model probabilities from constrained sampling probabilities'],
    followUp: 'What should the service do if the rule removes every token?'
  },
  12: {
    lesson: 6,
    prompt: 'A scouting assistant starts streaming in 350 ms. Most tokens arrive 30 ms apart, but readers see repeated two-second freezes. Which measurements and traces would you gather before buying more GPUs?',
    answer: 'Time to first token covers the initial wait. I would record high-percentile inter-token gaps and the longest gap per request, plus end-to-end latency. Comparing server emission timestamps with client receipt times separates decode or scheduling stalls from buffering in the network or UI. I would correlate server stalls with batch load and cache pressure.',
    criteria: ['Separate initial wait from streaming delays', 'Choose a tail metric that captures stalls', 'Compare server and client timestamps to isolate the cause'],
    followUp: 'What would you expect if the proxy flushed output only every two seconds?'
  },
  13: {
    lesson: 1,
    prompt: 'Your generated matchup report cites a nonexistent injury. A rerun with greedy decoding repeats it exactly. Explain how that can happen and propose a test that distinguishes retrieval failure from unsupported generation.',
    answer: 'Greedy decoding picks the highest scoring continuation at each step. A familiar injury narrative can score well without supporting evidence. I would inspect the retrieved records and their timestamps, then replay with a verified evidence packet. Missing evidence points to retrieval or source coverage. A claim contradicted by the supplied packet points to a grounding problem. Both can coexist.',
    criteria: ['Explain why repeatability does not establish truth', 'Inspect the exact retrieved evidence', 'Use a controlled replay to distinguish failure modes'],
    followUp: 'What would you require before allowing the injury claim into a published report?'
  },
  14: {
    lesson: 6,
    prompt: 'In a design review, explain why switching teams in your app sometimes returns the previous matchup. Trace the path from a selected team ID to the first generated token. Where would you put checks to catch stale state?',
    answer: 'I would attach a request ID to the selected teams, season and data revision. I would verify retrieved rows and the stored prediction against that key, then log the serialized prompt version and token count. Prefill builds the prompt state and produces scores for the first token. Cache reuse requires a compatible model and identical reused prefix. The UI should drop late chunks from superseded requests.',
    criteria: ['Bind evidence and prediction to the matchup', 'Connect prompt preparation and prefill to the first token', 'Distinguish cache mistakes from out-of-order client updates'],
    followUp: 'How would you reproduce a race between two requests without relying on network timing?'
  }
}

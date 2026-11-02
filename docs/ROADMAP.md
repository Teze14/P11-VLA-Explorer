# Roadmap to December 11, 2026

The guideline describes a five-week build window, while its rubric says six-week roadmap. We cover five development weeks (Nov 2-Dec 6) plus the final handoff week (Dec 7-11).

Assignments below are **proposed for team confirmation**, not claims of work already completed.

| Dates | Build and evidence | Proposed lead | Done when |
|---|---|---|---|
| Nov 2-8 | Run the published baseline on two machines; gather licensed images; measure new-image inference | Jesus and all members | Clean setup instructions and device-specific measurements |
| Nov 9-15 | Define and prototype commands such as “move the blue cube left”; ground the named object; resolve “move that” by selection or clarification; show a 2D before/after scene | Robert and Jesus | Tested command → object → motion examples, clearly marked as a rule-based simulator |
| Nov 16-22 | Build a visual walkthrough of actual text tokens, image patches, accessible CLIP layer outputs, embeddings, region scores, and the action rule; review clarity and accessibility | Jesus and Michelle | Every displayed trace comes from computation; crop similarity is not mislabeled as internal attention; no new quiz screens |
| Nov 23-29 | Benchmark webcam fresh-frame latency, memory, and dropped frames; connect sampled frames to the visual pipeline; choose sampled or continuous video | Robert and Jesus | Measured video feasibility and a working preview if performance permits |
| Nov 30-Dec 6 | Refine 2D action playback; test commands, layer traces, and new-frame timing; consider a SmolVLA episode only after its camera/state/action contract is validated | Robert and Jesus | Reproducible prototype with technical evidence; simulated motion never attributed to a learned policy |
| Dec 7-11 | Review final report, record demonstration, verify package links, and submit | All three | Final evidence matches the released toolkit |

Stretch gates: continuous webcam only if measured fresh-frame latency, memory, and dropped frames support it. The current approximately three seconds per new 3 × 3 image is not real-time video. ROS 2 requires a validated simulator/control interface and instructor agreement. Neither is necessary to demonstrate the core educational contribution.

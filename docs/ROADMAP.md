# Roadmap to December 11, 2026

The guideline describes a five-week build window, while its rubric says six-week roadmap. We cover five development weeks (Nov 2-Dec 6) plus the final handoff week (Dec 7-11).

Assignments below are **proposed for team confirmation**, not claims of work already completed.

| Dates | Build and evidence | Proposed lead | Done when |
|---|---|---|---|
| Nov 2-8 | Review baseline, verify published repository access, reproduce timings on Jesus's laptop and a second machine; build licensed image test set | Jesus (UI/reproducibility), all review | Staff can clone/run; results include device metadata |
| Nov 9-15 | Compare crop grids and target rules; assess CLIP failure cases; design grounding for commands such as “move the blue cube left”; define how “that” is resolved; investigate a compatible SmolVLA observation/action contract if feasible | Robert (model/evaluation) | Grounding measurements, command design, and documented boundary between a simulator and a learned policy |
| Nov 16-22 | Show actual processing stages visually: tokens, image patches, accessible layer outputs, region–text scores, and action rule. Distinguish internal attention from the existing crop heatmap. Pilot with 2 volunteers and revise confusing terminology; prioritize this over adding more quiz screens | Michelle (learning design), Jesus | Pilot notes, revised model walkthrough, accessibility checks |
| Nov 23-29 | Conduct 6-10-person classroom usability/learning evaluation; profile inference and cache behavior | Michelle (study), Robert (profiling) | Anonymous raw data, descriptive analysis, documented limitations |
| Nov 30-Dec 6 | Add a clearly labeled 2D action-command simulator with before/after states; measure new-frame video throughput and memory; optionally replay a genuine-VLA episode only after compatible inference is validated; consolidate evidence | Robert (model), Jesus (integration) | No invented model traces or robot claims; measured video feasibility; reproducible package |
| Dec 7-11 | Freeze release, complete final report, record presentation, rehearse explanations and submit | All three | Final screenshots match release; repository/video links verified |

Stretch gates: continuous webcam only if measured fresh-frame latency, memory, and dropped frames support it. The current approximately three seconds per new 3 × 3 image is not real-time video. ROS 2 requires a validated simulator/control interface and instructor agreement. Neither is necessary to demonstrate the core educational contribution.

---
title: "LYAPUNOV ATTITUDE CONTROLLERS: DRIFTING IN ORBIT"
date: 2026-05-24
lang: en
summary: "How to tune non-linear attitude tracking loops to execute agile synchronization maneuvers with tumbling targets."
cover: ""
draft: true
---
Just as Takumi in *Initial D* drifts along the absolute boundary of friction, a satellite servicer must drift along the control boundary of tumbling debris to safely capture it. Traditional linear controllers (PID) fail because the inertia tensor of the servicer-debris stack shifts violently post-capture.

**The GNC Control Law:** We formulate a Lyapunov candidate function representing attitude errors in quaternion state space. We define the derivative to guarantee global asymptotic stability even under thruster underactuation.

**Simulink Optimization:** Implement an adaptive boundary layer in your sliding mode control blocks. This dampens actuator chattering, preventing reaction wheels from saturating. This is the 'Initial D' approach to GNC—smooth, optimal flow.

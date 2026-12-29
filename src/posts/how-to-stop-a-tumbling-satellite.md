---
title: "How to stop a tumbling satellite"
date: 2026-12-28
lang: en
summary: "What the satellite on my home page is really doing, explained without the scary equations."
cover: ""
draft: false
---
The satellite on [my home page](/) isn't an animation. It's a small simulation running in your browser, and you can mess with it. Here is what happens when you press "Make it tumble".

## Nothing slows down by itself

On Earth, a spinning thing stops because of friction. In orbit there is almost none, so a satellite that starts to tumble keeps tumbling. Turn the controller off, give it a push, and it will never settle.

It also wobbles in a strange way. A satellite has a different inertia around each axis, so the spin keeps wandering from one axis to another even when nothing touches it.

## Two problems, one number

To stop it, the controller has to fix two things at once: how fast it is spinning, and how far it is from where it should point. Sliding mode control squeezes both into a single number for each axis:

```
s = spin rate + λ × pointing error
```

The controller has one job, which is to push `s` to zero. Once it is there, the maths guarantees that the error shrinks smoothly, and the satellite glides back to its target.

## Why I like it

You never know a satellite perfectly, and you know a piece of debris even less. Sliding mode control tolerates that. As long as it can push harder than your mistakes, it still works.

The price is chatter. A pure version switches its torque back and forth at full force, which is bad for real hardware. The usual fix is a thin boundary layer where it pushes gently instead.

You can see both effects in the [attitude lab](/lab/). Shrink the boundary layer and watch the torque plot, or add unknown mass and see how much longer it takes to stop.

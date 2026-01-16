# AIR – Military RF Simulator

> **Warning:** This simulator is for **lab and simulation use only**. It is not intended for operational use.

---

## Overview

`air.js` is a **Node.js-based RF simulator** that provides a controlled environment for simulating military radio transmissions over the AIR (Artificial Intelligence Radio) network. It includes:

- **Voice and data frame simulation**
- **Jamming effects**
- **Weather and environmental impairments**
- **Packet drop, delay, and noise injection**
- **Frequency-dependent attenuation**
- **Web-based GUI for configuration and monitoring**
- **WebSocket server to interface with radios**

---

## Features

- **Web GUI** to monitor and configure RF conditions:
  - Enable/disable jamming
  - Set jamming frequency range
  - Adjust drop rate, delay, noise, attenuation
  - Capture effects and clock skew
  - Weather simulation: clear, rain, thunderstorm
  - Presets for quick setup (Clean Air, Narrow Jam, Wide Jam, Thunderstorm)
- **Stats & Traffic** panel showing:
  - TX frames, RX frames, dropped frames, jammed frames
  - Recent traffic log
- **WebSocket radio interface**
  - Radios connect to `ws://localhost:8080`
  - Messages may be delayed, dropped, attenuated, or jammed depending on AIR settings
  - Supports broadcast to all connected radios

---

## Installation

1. Ensure you have [Node.js](https://nodejs.org/) installed (v16+ recommended).  
2. Clone this repository or copy `air.js` locally.  
3. Install dependencies:

```bash
npm install express ws

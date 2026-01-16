# Tactical Radio Lab Suite

## Overview
This project is a tactical radio lab/simulation environment for FH-VOICE-DATA operations. It includes:

- **RT-101 Radio Simulator (`rt101.html`)** – simulates VOICE and DATA radios.
- **TACTICAL Key Provisioning Terminal (`lab.html`)** – generates keys for lab use.
- **AIR Server (`air.js`)** – simulates the RF environment (jamming, drop, attenuation, weather effects).

This is **lab/simulation only**. Do not use in operational networks.

## Features
- FH-VOICE-DATA simulation over WebSocket (`ws://localhost:8080`).
- VOICE mode: push-to-talk microphone transmission.
- DATA mode: free text or mission data, AES-GCM encrypted per radio.
- Crypto: KEK/TEK/DEK/FH keys via lab provisioning using RSA-OAEP.
- Admin/Debug panel: generate PEM, load USB JSON, inspect keys.
- AIR environment: configurable jamming, drop rate, delay, noise, attenuation, weather, and capture effects.
- Mission popups: receive/accept/deny mission instructions.

## Requirements
- Node.js (v18+ recommended)
- Unziped "node_modules.zip"
- Web browser (Chrome/Edge/Firefox)
- Local network access (localhost WebSocket)

## Setup

1. Clone the repo:
```bash
git clone <repo-url>
cd <repo-folder>
```

2. Install dependencies for AIR server:
```bash
npm install ws express
```

3. Start the AIR server:
```bash
node air.js
```
- Web GUI available at [http://localhost:8080](http://localhost:8080)
- WebSocket for radios: `ws://localhost:8080`

4. Open `rt101.html` in your browser.

5. Open `lab.html` in your browser for key provisioning.

## Lab Key Provisioning (Crypto)

1. In the **Admin/Debug** section of `rt101.html`, click **NEW PEM** to generate an RSA key.
2. Copy the **public key (PEM)** from the radio.
3. In **lab.html**, paste the PEM into the **Radio TPM Public Key** field.
4. Enter **Master Seed**, **Epoch**, **Channel/Net ID**, and optional **Operation Metadata (JSON)**.
5. Click **GENERATE PROVISIONING PAYLOAD**.
6. Copy the resulting **USB JSON** payload back into the radio’s **Admin → USB JSON** field to load the crypto keys.

Keys generated per channel:
- KEK: Key Encryption Key (wraps session keys)
- TEK: Session key for data/voice control
- DEK: AES-GCM key for air data/voice payloads
- FH: Frequency hopping key

## Radio Operation

- **Mode Selection:** VOICE or DATA.
- **VOICE Mode:** enable PTT, transmit microphone audio, decrypt incoming audio.
- **DATA Mode:** choose free text or mission data.
  - Free text messages: type and click **SEND DATA**.
  - Mission messages: fill in mission fields and send.
  - Incoming missions prompt a popup to **ACCEPT** or **DENY**.
- Radio ID visible only in DATA mode.
- PTT only active in VOICE mode.

## AIR Server

- Handles WebSocket connections from radios.
- Simulates environment effects:
  - Jamming (frequency range)
  - Packet drop rate
  - Delay
  - Noise injection
  - Signal attenuation
  - Capture effect
  - Clock skew
  - Weather effects (clear/rain/thunderstorm)
- Broadcasts messages to all connected radios.
- Tracks stats (TX, RX, Dropped, Jammed) and traffic log.

## File Structure

```
/rt101.html       -> Radio simulator UI and logic
/lab.html         -> Key provisioning terminal
/air.js           -> AIR server and GUI
/README.md        -> This file
```
  
## Usage Notes

- **Lab use only.** Keys are simulated, not for real operations.
- Always generate a new PEM per channel and session in lab mode.
- AES-GCM used for encryption of all DATA and VOICE transmissions over AIR.
- VOICE data transmitted in slices; DATA messages wait for acknowledgment and retry up to 3 times.
- Mission handling and logs visible in radio UI.

## License

This project is for educational/lab purposes only. No warranty provided.

# RT-101 Radio Simulator

> **Warning:** This simulator is intended for **lab and simulation purposes only**. It is not for operational use.

## Overview

The RT-101 is a **web-based tactical radio simulator**. It provides both **voice** and **data** modes and supports:

- Voice transmission over simulated radio frequencies  
- Encrypted data transmission with AES-GCM  
- Mission data and free-text messages  
- Frequency hopping simulation  
- Admin / debug panel for key management and USB payloads  

The simulator interacts with an **AIR server** via WebSockets to send and receive messages and audio.

---

## Features

- **Voice Mode:** PTT (push-to-talk) uses the computer or phone microphone.  
- **Data Mode:** Send messages or mission data to target radios.  
- **Radio ID / Target Radio:** Specify sending and receiving radios.  
- **Mission Data:** Enter northing, easting, rounds, and round type.  
- **Frequency Hopping:** Optional hopping with derived frequency key.  
- **Admin / Debug Panel:**  
  - Generate new RSA PEM key pairs  
  - Load USB JSON provisioning payloads  
  - Inspect received messages and key material  

---

## Getting Started

### Requirements

- Modern web browser (Chrome, Firefox, Edge)  
- AIR server running (WebSocket server at `ws://localhost:8080`)  

### Usage

1. **Open the HTML file** in a browser.  
2. **Select channel** using the dropdown.  
3. **Select mode:**  
   - `VOICE` mode enables PTT button  
   - `DATA` mode enables SEND DATA button and data entry fields  
4. **Voice Transmission:**  
   - Click **PTT (Voice)** to record and transmit audio for 5 seconds.  
5. **Data Transmission:**  
   - Choose **Mission Data** or **Free Text**  
   - Fill required fields or type a message  
   - Click **SEND DATA** to transmit  
6. **Admin / Debug:**  
   - Click **ADMIN / DEBUG** panel  
   - Generate a new PEM key pair for the radio  
   - Load a USB JSON payload for key provisioning  
   - View received messages in the RX window  

---

## Data Modes

| Mode | Description |
|------|-------------|
| **Mission Data** | Structured messages including mission ID, northing, easting, rounds, and round type |
| **Free Text** | Any text message you want to send to another radio |

> Only radios with matching `Radio ID` will receive DATA messages. Voice messages are broadcast to all radios.

---

## Crypto / Security

- AES-GCM encryption is applied to all transmitted voice and data frames when keys are loaded.  
- RSA-OAEP wrapping is used to import KEK from USB JSON payloads.  
- Frequency hopping can be enabled using the `freqHopKey`.  
- Admin / debug panel exposes sensitive keys for **lab simulation only**.

---

## Example Data Transmission

**Free Text JSON payload over AIR:**
```json
{
  "type": "data",
  "freq": 30.123,
  "slice": 8842901631,
  "chunk": "BASE64_ENCRYPTED_PAYLOAD",
  "to": "Bravo-1"
}

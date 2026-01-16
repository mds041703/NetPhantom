# Tactical Key Provisioning Terminal (Lab / Simulation Only)

> **Warning:** This tool is strictly for lab and simulation purposes. Do **not** use in operational systems. It exposes raw cryptographic key material.

## Overview

This web-based terminal allows you to **generate provisioning payloads** for simulated tactical radios. The tool derives cryptographic keys from a master seed, wraps them with a radio’s public key, and produces a **USB JSON payload** that can be loaded into a radio simulator.  

It supports:

- HKDF-based key derivation (KEK, TEK, DEK, FH keys)  
- RSA-OAEP wrapping of KEK with the radio TPM public key  
- AES-GCM encryption of payload for secure transport  
- Debug view for inspecting raw keys (lab only)  

---

## Features

- **Master Seed Input:** Base secret from which all keys are derived.  
- **Epoch Selection:** Specify the validity period (YYYY-MM).  
- **Channel / Net ID:** Radio network or frequency channel identifier.  
- **Radio TPM Public Key:** PEM format public key for wrapping KEK.  
- **Operation Metadata:** JSON describing network type, classification, and validity.  
- **USB Payload Generation:** Produces JSON payload to load into the radio simulator.  
- **Debug Panel:** View derived KEK, TEK, DEK, and FH keys (lab only).  

---

## Getting Started

### Requirements

- Modern web browser (Chrome, Firefox, Edge)  
- No backend required; runs entirely in-browser  

### Usage

1. **Open the HTML file** in a browser.  
2. **Enter the Master Seed** (any string, lab-only secret).  
3. **Set Epoch** (YYYY-MM format) for key derivation.  
4. **Set Channel / Net ID** for the target radio network.  
5. **Paste the Radio TPM Public Key** (PEM format).  
6. **Optional:** Edit the operation metadata JSON.  
7. **Click `GENERATE PROVISIONING PAYLOAD`**.  
8. **Copy the USB JSON payload** from the `USB PAYLOAD` textarea and load it into the simulator.  
9. **Optional:** Use the `DEBUG VIEW` dropdown to inspect derived keys.  

---

## Key Types

| Key | Purpose |
|-----|---------|
| **KEK** | Key Encryption Key (wraps other keys with radio TPM) |
| **TEK** | Transport / session control key |
| **DEK** | Air data / voice encryption key |
| **FH** | Frequency hopping key for radios |

---

## Security Warning

- Debug display exposes raw key material.  
- **Never use real operational keys** in this tool.  
- This is **lab / simulation only**.  

---

## Example USB Payload

```json
{
  "wrapped_kek": "BASE64_ENCODED_WRAPPED_KEK",
  "encrypted_payload": "BASE64_ENCODED_AESGCM_PAYLOAD",
  "payload_iv": "BASE64_IV",
  "kdf": "HKDF-SHA256",
  "usage": {
    "kek": "key_wrap",
    "tek": "session_control",
    "dek": "air_data_voice",
    "fh": "frequency_hopping"
  }
}

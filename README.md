<!-- ═══════════════════════════════════════════════════════════════════════ -->
<!--                            ANVIX · README                              -->
<!-- ═══════════════════════════════════════════════════════════════════════ -->

<div align="center">

<!-- Animated hero wave -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:22d3ee,50:38bdf8,100:a78bfa&height=200&section=header&text=ANVIX&fontSize=90&fontColor=ffffff&fontAlignY=38&animation=fadeIn&desc=Deepfake%20Intelligence%20System&descAlignY=58&descSize=18" width="100%" />

<!-- Animated typing tagline -->
<a href="https://git.io/typing-svg">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=22&duration=3200&pause=800&color=22D3EE&center=true&vCenter=true&multiline=true&width=820&height=90&lines=Uncover+What+Isn%27t+Visible.;AI-Powered+Multi-Signal+Forensics.;SHA-256+Chain+of+Custody+Included." alt="ANVIX Typing Tagline" />
</a>

<!-- Status badges -->
<p>
  <img src="https://img.shields.io/badge/version-1.0.0-22d3ee?style=for-the-badge&logo=semver&logoColor=white" alt="Version" />
  <img src="https://img.shields.io/badge/build-passing-34d399?style=for-the-badge&logo=githubactions&logoColor=white" alt="Build" />
  <img src="https://img.shields.io/badge/license-MIT-a78bfa?style=for-the-badge&logo=opensourceinitiative&logoColor=white" alt="License" />
  <img src="https://img.shields.io/badge/PRs-welcome-38bdf8?style=for-the-badge&logo=git&logoColor=white" alt="PRs Welcome" />
</p>

<!-- Tech stack badges -->
<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/Supabase-Auth-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" />
</p>

<!-- Quick jump nav -->
<p>
  <a href="#-about"><kbd>📖 About</kbd></a>
  <a href="#-the-global-problem"><kbd>🌍 Problem</kbd></a>
  <a href="#-features"><kbd>✨ Features</kbd></a>
  <a href="#-architecture"><kbd>🏗️ Architecture</kbd></a>
  <a href="#-quick-start"><kbd>🚀 Quick Start</kbd></a>
  <a href="#-roadmap"><kbd>🗺️ Roadmap</kbd></a>
</p>

</div>

---

<!-- ═══════════════════════════════════════════════════════════════════════ -->

## 🛰️ About

> **ANVIX** — *Analysis & Verification of Identity and Imagery* — is an
> AI-powered digital media verification platform built for a world where
> synthetic media is everywhere. It answers one question with
> forensic-grade confidence:

<div align="center">

### 🎯 *"Is this file real?"*

</div>

<table>
<tr>
<td width="33%" align="center">

**🔍**
### Detect
Multi-signal forensic engines inspect faces, pixels, and files for AI-generation traces.

</td>
<td width="33%" align="center">

**🔐**
### Prove
Every upload is fingerprinted with SHA-256, preserving chain-of-custody for auditability.

</td>
<td width="33%" align="center">

**📄**
### Report
Plain-language verdicts — **Authentic**, **Suspicious**, or **Manipulated** — with indicator breakdowns.

</td>
</tr>
</table>

<div align="center">

> 🏛️ **Purpose-built** for journalists, legal teams, investigators, insurers,
> families — anyone who needs a **neutral, transparent, reproducible** way to
> verify media without specialist tooling.

</div>

---

<!-- ═══════════════════════════════════════════════════════════════════════ -->

## 🌍 The Global Problem

AI has made reality trivially forgeable. A single photo and a few seconds of audio are enough for modern generative models to fabricate a face, a voice, and a conversation.

<table>
<tr>
<td align="center" width="25%">
<h3>📈 550%</h3>
<p>Growth in reported deepfake incidents in 2023</p>
</td>
<td align="center" width="25%">
<h3>💸 $25.6M</h3>
<p>Lost in a single deepfake video-call fraud</p>
</td>
<td align="center" width="25%">
<h3>🚫 95%</h3>
<p>Of online deepfakes target individuals without consent</p>
</td>
<td align="center" width="25%">
<h3>👁️ ~50%</h3>
<p>Human accuracy at spotting a high-quality deepfake (chance level)</p>
</td>
</tr>
</table>

<details>
<summary><b>🔓 Why human verification has failed</b></summary>

<br/>

- **Voice cloning** requires only ~3 seconds of reference audio.
- **Deepfake video calls** fool executives in real time.
- **Political disinformation** spreads in minutes; corrections take days.
- **"Liar's dividend"** — real footage is dismissed as fake, eroding all trust.

</details>

---

<!-- ═══════════════════════════════════════════════════════════════════════ -->

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🧠 Detection Engines
- **Face & Lip Movement** — blink cadence, lip-sync alignment, facial lighting coherence
- **AI-Generated Traces** — frequency-domain FFT, pixel statistics, edge blending
- **File History & Edits** — EXIF/XMP, container headers, codec history, timestamps

</td>
<td width="50%" valign="top">

### 🔐 Forensics & Trust
- **SHA-256 fingerprinting** computed locally before upload
- **Read-only processing** — originals are never modified
- **Reproducible audit trail** — every verdict is bound to engine version + hash
- **Private by default** — files never train models

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🎨 User Experience
- Cyber-forensic **live console** preview in the hero
- **Animated face landmark tracking** visualization
- **Interactive verdict dashboard** with real-time telemetry
- **Accessible, plain-language** forensic reports

</td>
<td width="50%" valign="top">

### 🚀 Platform
- **React 19 + TypeScript + Vite 7**
- **TailwindCSS 4** with custom cyber design system
- **Supabase Auth** with email verification & OTP
- **50 MB per-file limit** · **< 60s** average analysis time

</td>
</tr>
</table>

---

<!-- ═══════════════════════════════════════════════════════════════════════ -->

## 🏗️ Architecture

```mermaid
%%{init: {'theme':'base', 'themeVariables': {
  'primaryColor':'#0e1a2e',
  'primaryTextColor':'#e2e8f0',
  'primaryBorderColor':'#22d3ee',
  'lineColor':'#38bdf8',
  'secondaryColor':'#1e1b4b',
  'tertiaryColor':'#050914',
  'fontFamily':'Fira Code'
}}}%%

flowchart TD
    A([👤 User Uploads Media]):::input
    B[🔐 SHA-256 Fingerprint<br/>computed in-browser]:::engine
    C{📁 File Type?}:::decision

    D[🖼️ Image Pipeline]:::pipeline
    E[🎬 Video Pipeline]:::pipeline
    F[🔊 Audio Pipeline]:::pipeline

    G[🧠 Face & Lip Analysis]:::engine
    H[🔬 AI Trace Detection]:::engine
    I[🎵 Audio Spectral Analysis]:::engine
    J[📊 Metadata Audit]:::engine

    K{⚖️ Verdict Engine}:::decision
    M[✅ Authentic]:::ok
    N[⚠️ Suspicious]:::warn
    O[🚨 Manipulated]:::danger

    P([📄 Forensic Report<br/>+ SHA-256 audit trail]):::input

    A --> B --> C
    C -->|Image| D
    C -->|Video| E
    C -->|Audio| F
    D --> G
    D --> H
    E --> G
    E --> H
    F --> I
    G --> J
    H --> J
    I --> J
    J --> K
    K -->|No signals| M
    K -->|Mixed findings| N
    K -->|Strong signals| O
    M --> P
    N --> P
    O --> P

    classDef input fill:#0e1a2e,stroke:#22d3ee,stroke-width:2px,color:#e2e8f0
    classDef engine fill:#0e1a2e,stroke:#38bdf8,stroke-width:2px,color:#e2e8f0
    classDef pipeline fill:#1e1b4b,stroke:#a78bfa,stroke-width:2px,color:#e2e8f0
    classDef decision fill:#1e1b4b,stroke:#fbbf24,stroke-width:2px,color:#fbbf24
    classDef ok fill:#0e1a2e,stroke:#34d399,stroke-width:2px,color:#34d399
    classDef warn fill:#0e1a2e,stroke:#fbbf24,stroke-width:2px,color:#fbbf24
    classDef danger fill:#0e1a2e,stroke:#fb7185,stroke-width:2px,color:#fb7185

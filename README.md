# 🌌 Frontier Mercantile Protocol: Obsidian Terminal

**The Trustless Bounty Board for EVE Frontier // Power by Sui Network**

## 🎯 Project Overview

The **Frontier Mercantile Protocol (FMP)** is a decentralized bounty and escrow system designed for the next generation of EVE Frontier pilots. Built for the **EVE Frontier x Sui Network Hackathon**, it provides a high-fidelity "Obsidian Terminal" interface where pilots can discover, accept, and claim bounties for Smart Assembly destruction with zero-trust verification.

### 🚀 Key Features

*   **Obsidian CRT Interface**: A premium, retro-cyberpunk UI built with React and Framer Motion, featuring scanline effects, glowing monitors, and smooth terminal animations.
*   **Sui Blockchain Escrow**: Integrated Move smart contracts that handle the trustless locking of SUI rewards. Funds are only released upon verifiable proof of target destruction.
*   **EVE World API Integration**: Real-time (simulated) querying of Smart Assembly states to verify contract completion before payouts are triggered.
*   **Pilot History**: On-chain tracking of successfully claimed contracts and historical performance.

## 🔗 Deployments

### Sui Testnet
*   **Package ID**: `0x387e3964d3d34a6bec9806c3fca01e2d6d429b396be69805e37aac5e9fd5c8c5`
*   **Module**: `escrow`
*   **Explorer**: [View on Suiscan](https://suiscan.xyz/testnet/object/0x387e3964d3d34a6bec9806c3fca01e2d6d429b396be69805e37aac5e9fd5c8c5)

## 🛠️ Tech Stack

*   **Frontend**: Next.js 15+, Framer Motion, Lucide React.
*   **Blockchain**: Sui Network (Move Language), `@mysten/dapp-kit`, `@mysten/sui`.
*   **Contracts**: `eve_escrow` (Custom Move Package).
*   **Deployment**: Vercel.

## 🕹️ Getting Started

### Prerequisites

*   **Node.js**: v18 or higher.
*   **Sui Wallet**: Slush, Sui Wallet, or OKX Wallet (Chrome Extension) set to **Testnet**.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Stella112/frontier-mercantile-protocol.git
   cd frontier-mercantile-protocol
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🧠 How It Works (The Escrow Flow)

1.  **Aligned Authentication**: Connect your Sui Wallet to the Obsidian Terminal.
2.  **Contract Acceptance**: Choose an open bounty. Upon clicking "Accept," the terminal initiates a Move call to the `accept_bounty` function.
3.  **The Proof**: The Sui contract locks the reward (MIST) into a `BountyEscrow` shared object.
4.  **Verification**: The terminal queries the EVE World API for the state of the Smart Assembly.
5.  **Payout**: Once destruction is verified, the escrow releases the funds directly to the pilot's wallet.

---

**Built for the EVE Frontier x Sui Hackathon // March 2026**

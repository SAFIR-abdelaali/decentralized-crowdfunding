# Smart Contract Lab — Decentralized Crowdfunding

A complete Hardhat workspace for building, testing, and deploying a decentralized crowdfunding smart contract on Ethereum. This project features a production-ready `Funding` contract that accepts ETH donations with a dynamic USD minimum threshold enforced via Chainlink price feeds, along with a mock oracle for local testing, comprehensive test suites, and an Ignition deployment module.

---

## What This Project Does

This lab implements a **trustless crowdfunding platform** where:

- **Anyone** can donate ETH to the contract.
- **Donations below $50 USD are automatically rejected** — the contract queries Chainlink's ETH/USD price feed in real time to calculate the USD value of each donation.
- **Only the contract owner** (the deployer) can withdraw the accumulated funds.
- **All logic is transparent and immutable** — once deployed, the code cannot be changed.

### Architecture

```
┌──────────────┐      ┌──────────────┐      ┌──────────────────┐
│  User Wallet │─────▶│  Funding.sol │─────▶│ Chainlink Oracle │
│  (MetaMask)  │  ETH │  (Smart      │Query │  (ETH/USD Price) │
└──────────────┘      │   Contract)  │Price └──────────────────┘
                      └──────────────┘
                             │
                             ▼
                      ┌──────────────┐
                      │  Contract    │
                      │  State       │
                      │  (Mappings)  │
                      └──────────────┘
```

---

## Contents

| File | Description |
|------|-------------|
| `contracts/Funding.sol` | Main crowdfunding contract with Chainlink integration |
| `contracts/MockV3Aggregator.sol` | Mock Chainlink price feed for local testing |
| `test/Funding.js` | Comprehensive test suite covering funding and withdrawal logic |
| `ignition/modules/FundingModule.js` | Hardhat Ignition deployment module for Sepolia |
| `hardhat.config.js` | Network configuration (Hardhat local + Sepolia testnet) |
| `.env` | Environment variables (RPC URL + private key) — **never commit this** |

---

## Prerequisites

- **Node.js** (LTS recommended) — [Download here](https://nodejs.org)
- **npm** (comes bundled with Node.js)
- **MetaMask** browser extension — [Download here](https://metamask.io)
- **Alchemy account** (free tier) — [Sign up here](https://www.alchemy.com)
- **SepoliaETH** (free testnet ETH) — see [Getting Test ETH](#getting-test-eth) below

---

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```bash
ALCHEMY_RPC_URL="https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY"
PRIVATE_KEY="0xYOUR_PRIVATE_KEY"
```

> ⚠️ **Security Warning:** Never share your private key or commit the `.env` file to version control. Add `.env` to your `.gitignore`.

#### How to get these values:

| Variable | How to Obtain |
|----------|---------------|
| `ALCHEMY_RPC_URL` | Create a free Alchemy app → Select **Ethereum** → **Sepolia** → Copy the HTTPS URL |
| `PRIVATE_KEY` | Open MetaMask → Account Details → Export Private Key (starts with `0x...`) |

---

## Common Tasks

### Compile Contracts

```bash
npx hardhat compile
```

### Run Tests

```bash
npx hardhat test
```

Expected output:
```
Funding Contract Test Suite
  Funding Functionality
    ✔ Should fail if the user sends less than $50 USD
    ✔ Should update the mapping when funded properly
    ✔ Should add funder to array of funders
  Withdrawal Functionality
    ✔ Should allow only the owner to withdraw
    ✔ Should allow owner to withdraw all funds

5 passing
```

### Run Tests with Gas Reporting

```bash
REPORT_GAS=true npx hardhat test
```

### Start a Local Hardhat Node

```bash
npx hardhat node
```

This spins up a local blockchain at `http://127.0.0.1:8545` with 20 pre-funded accounts.

---

## Deployments

### Local Network (for development)

Requires a running local node (see above):

```bash
npx hardhat ignition deploy ./ignition/modules/FundingModule.js --network localhost
```

### Sepolia Testnet (live deployment)

Requires `.env` values and SepoliaETH in your wallet:

```bash
npx hardhat ignition deploy ./ignition/modules/FundingModule.js --network sepolia
```

You will be prompted to confirm:
```
Confirm deploy to network sepolia (11155111)? ... yes
```

After deployment, the terminal will output your contract address. You can view it on [Sepolia Etherscan](https://sepolia.etherscan.io).

---

## Getting Test ETH

If deployment fails with `gas required exceeds allowance (0)`, your wallet is empty. You need free SepoliaETH:

1. Copy your MetaMask wallet address (on Sepolia network)
2. Visit [sepolia-faucet.pk910.de](https://sepolia-faucet.pk910.de)
3. Paste your address and click **"Start Mining"**
4. Wait 5–10 minutes until you reach **0.05 SepETH**
5. Click **"Stop Mining"** — the ETH will be sent to your wallet
6. Verify your balance on [Sepolia Etherscan](https://sepolia.etherscan.io)

> 💡 **Tip:** MetaMask may not immediately show your new balance. Switch to "Ethereum Mainnet" and back to "Sepolia Test Network" to force a refresh.

---

## Project Structure

```
smart-contract-lab/
├── contracts/
│   ├── Funding.sol              # Main crowdfunding contract
│   └── MockV3Aggregator.sol     # Mock oracle for local tests
├── test/
│   └── Funding.js               # Test suite
├── ignition/
│   └── modules/
│       └── FundingModule.js     # Deployment module
├── hardhat.config.js            # Network & compiler config
├── .env                         # Environment variables (private!)
├── artifacts/                   # Compiled contract ABIs & bytecode
└── cache/                       # Build cache
```

---

## Contract Details (Sepolia Deployment)

| Property | Value |
|----------|-------|
| **Contract Address** | `0x97f149B98319957a62aAE8b4DEe154eeE55B71C5` |
| **Network** | Sepolia Testnet (Chain ID: 11155111) |
| **Creator** | `0x1DC83089e79F7827B5d238192686C1E25935fbd3` |
| **Oracle** | Chainlink ETH/USD AggregatorV3 |
| **Etherscan** | [View on Etherscan](https://sepolia.etherscan.io/address/0x97f149B98319957a62aAE8b4DEe154eeE55B71C5) |

---

## Key Concepts Demonstrated

- **Smart Contract Immutability** — Code cannot be changed after deployment
- **Oracle Integration** — Using Chainlink to bridge off-chain data (ETH/USD price)
- **Access Control** — `onlyOwner` modifier restricting sensitive functions
- **Gas Optimization** — `constant`, `immutable`, and custom errors for efficiency
- **Reentrancy Safety** — State updates before external calls (Checks-Effects-Interactions)
- **Local Testing** — Mock contracts simulating external dependencies

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `npm install` fails with dependency conflicts | Delete `node_modules/` and `package-lock.json`, then reinstall |
| `Cannot find module` error | Run `npm install` again |
| `insufficient funds` / `gas required exceeds allowance (0)` | Get more SepoliaETH from the faucet |
| `Invalid private key` | Ensure your `.env` private key starts with `0x` |
| Tests fail | Verify `MockV3Aggregator.sol` is in the `contracts/` folder |
| MetaMask shows 0 balance after faucet | Switch networks (Mainnet → Sepolia) to refresh |

---

## License

This project is for educational purposes as part of the **Blockchain Tools and Applications** course at ENSEM, Université Hassan II de Casablanca.

**Author:** Abdelaali Safir  

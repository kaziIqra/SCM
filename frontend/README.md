# SupplyLedger Frontend

This folder contains the cleaned frontend split into:
- `app/` for the Next.js UI
- `components/` for the dashboard UI
- `services/web3.js` for all ethers / MetaMask logic
- `config.js` for contract and network settings

## Run
1. Install dependencies
2. Run `npm run dev`
3. Open the local Next.js app

## Notes
- The old one-file HTML app is kept separately as legacy.
- Update `CONTRACT_ADDRESS` in `config.js` if you redeploy the contract.

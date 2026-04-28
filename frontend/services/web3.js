import { BrowserProvider, Contract, keccak256, toUtf8Bytes, ZeroAddress } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI, NETWORK, STATUS_LABELS } from '../config';

export function hasInjectedProvider() {
  return typeof window !== 'undefined' && Boolean(window.ethereum);
}

export function getInjectedProvider() {
  if (!hasInjectedProvider()) return null;
  const eth = window.ethereum;
  if (Array.isArray(eth.providers) && eth.providers.length) {
    return eth.providers.find((p) => p.isMetaMask) || eth.providers[0];
  }
  return eth;
}

export async function ensureNetwork(ethProvider) {
  const chainId = await ethProvider.request({ method: 'eth_chainId' });
  if (String(chainId).toLowerCase() === NETWORK.chainIdHex) return;
  try {
    await ethProvider.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: NETWORK.chainIdHex }]
    });
  } catch (err) {
    if (err?.code === 4902) {
      throw new Error(`${NETWORK.name} is not added in MetaMask.`);
    }
    throw err;
  }
}

export async function connectWallet() {
  const eth = getInjectedProvider();
  if (!eth) throw new Error('MetaMask is not installed or not enabled.');
  await ensureNetwork(eth);
  const accounts = await eth.request({ method: 'eth_requestAccounts' });
  const provider = new BrowserProvider(eth);
  const signer = await provider.getSigner();
  const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
  return { eth, provider, signer, contract, account: accounts?.[0] || ZeroAddress };
}

export async function getRole(contract, address) {
  const who = String(address || '').toLowerCase();
  try {
    const owner = String(await contract.owner()).toLowerCase();
    if (owner === who) return 'Owner';
  } catch {}
  try { if (await contract.manufacturers(address)) return 'Manufacturer'; } catch {}
  try { if (await contract.inspectors(address)) return 'Inspector'; } catch {}
  try { if (await contract.logistics(address)) return 'Logistics'; } catch {}
  try { if (await contract.retailers(address)) return 'Retailer'; } catch {}
  return 'None';
}

export async function getRoleFlags(contract, address) {
  const [owner, manufacturer, inspector, logistic, retailer] = await Promise.all([
    contract.owner().then((value) => String(value).toLowerCase() === String(address || '').toLowerCase()).catch(() => false),
    contract.manufacturers(address).catch(() => false),
    contract.inspectors(address).catch(() => false),
    contract.logistics(address).catch(() => false),
    contract.retailers(address).catch(() => false)
  ]);

  return { owner, manufacturer, inspector, logistic, retailer };
}

export async function getProductCount(contract) {
  return Number(await contract.productCount());
}

export async function loadProducts(contract) {
  const count = await getProductCount(contract);
  const items = [];
  for (let i = 1; i <= count; i += 1) {
    const p = await contract.products(i);
    const statusCode = Number(p[3]);
    const flagCID = await contract.flagCID(i).catch(() => '');
    items.push({
      id: Number(p[0]),
      name: p[1],
      owner: p[2],
      status: statusCode,
      statusLabel: STATUS_LABELS[statusCode] || 'Unknown',
      dataHash: p[4],
      flagCID
    });
  }
  return items;
}

export function hashProductName(name) {
  return keccak256(toUtf8Bytes(String(name || '')));
}

export async function createProduct(contract, name) {
  const dataHash = hashProductName(name);
  const tx = await contract.createProduct(name, dataHash);
  return tx.wait();
}

export async function inspectProduct(contract, id) {
  const tx = await contract.inspectProduct(id);
  return tx.wait();
}

export async function updateProductStatus(contract, id, statusCode) {
  const tx = await contract.updateStatus(id, statusCode);
  return tx.wait();
}

export async function flagProduct(contract, id, flagCID) {
  const tx = await contract.flagProduct(id, flagCID);
  return tx.wait();
}

export async function grantRole(contract, user, role) {
  const tx = await contract.grantRole(user, role);
  return tx.wait();
}

export async function revokeRole(contract, user, role) {
  const tx = await contract.revokeRole(user, role);
  return tx.wait();
}

export function getAllowedActions(role, statusLabel) {
  if (statusLabel === 'Flagged') return [];

  const actions = [];
  if (role === 'Inspector' && statusLabel === 'Created') actions.push('Inspect', 'Flag');
  if (role === 'Logistics' && statusLabel === 'Created') actions.push('Mark In Transit', 'Flag');
  if (role === 'Logistics' && statusLabel === 'InTransit') actions.push('Flag');
  if (role === 'Retailer' && statusLabel === 'InTransit') actions.push('Mark Delivered', 'Flag');

  return actions;
}

"use client";

import { useEffect, useMemo, useState } from 'react';
import {
  connectWallet,
  createProduct,
  getRole,
  hasInjectedProvider,
  getRoleFlags,
  flagProduct,
  inspectProduct,
  loadProducts,
  grantRole,
  revokeRole,
  updateProductStatus,
  getAllowedActions
} from '../services/web3';
import { NETWORK, CONTRACT_ADDRESS } from '../config';

const ROLE_COLORS = {
  None: '#a9c6bb',
  Owner: '#7be495',
  Manufacturer: '#58d68d',
  Inspector: '#00d4ff',
  Logistics: '#ffaa55',
  Retailer: '#55ffaa'
};

const STATUS_TO_CODE = {
  'Mark In Transit': 1,
  'Mark Delivered': 2
};

const ROLE_OPTIONS = [
  { label: 'Manufacturer', value: 'MANUFACTURER' },
  { label: 'Inspector', value: 'INSPECTOR' },
  { label: 'Logistics', value: 'LOGISTICS' },
  { label: 'Retailer', value: 'RETAILER' }
];

const initialAdminState = {
  address: '',
  role: 'MANUFACTURER'
};

export default function SupplyLedgerApp() {
  const [connected, setConnected] = useState(false);
  const [account, setAccount] = useState('');
  const [role, setRole] = useState('None');
  const [roleFlags, setRoleFlags] = useState(null);
  const [contract, setContract] = useState(null);
  const [products, setProducts] = useState([]);
  const [name, setName] = useState('');
  const [adminForm, setAdminForm] = useState(initialAdminState);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('Connect MetaMask to begin.');
  const [selectedProductId, setSelectedProductId] = useState(null);

  const canCreate = role === 'Manufacturer';
  const canManageRoles = role === 'Owner';

  const selectedProduct = useMemo(
    () => products.find((item) => item.id === selectedProductId) || products[0] || null,
    [products, selectedProductId]
  );

  useEffect(() => {
    if (!hasInjectedProvider()) {
      setMessage('MetaMask not detected. Install/enable it to use the app.');
    }
  }, []);

  async function refresh(c) {
    const list = await loadProducts(c);
    setProducts(list);
    setSelectedProductId((current) => current ?? list[0]?.id ?? null);
  }

  async function handleConnect() {
    setBusy(true);
    setMessage('Connecting wallet...');
    try {
      const { contract: c, account: acc } = await connectWallet();
      const detectedRole = await getRole(c, acc);
      setConnected(true);
      setAccount(acc);
      setRole(detectedRole);
      setContract(c);
      setRoleFlags(await getRoleFlags(c, acc));
      await refresh(c);
      setMessage(`Connected as ${detectedRole}.`);
    } catch (err) {
      setMessage(err?.message || 'Connection failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!contract) return;
    setBusy(true);
    setMessage('Sending create transaction...');
    try {
      const receipt = await createProduct(contract, name.trim());
      setMessage(`Product created. Tx confirmed in block ${receipt?.blockNumber ?? 'unknown'}.`);
      setName('');
      await refresh(contract);
    } catch (err) {
      setMessage(err?.shortMessage || err?.message || 'Create failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleGrantRole(e) {
    e.preventDefault();
    if (!contract || !canManageRoles) return;
    setBusy(true);
    setMessage('Granting role...');
    try {
      await grantRole(contract, adminForm.address.trim(), adminForm.role);
      setMessage(`Granted ${adminForm.role} to ${adminForm.address.trim()}.`);
      setAdminForm(initialAdminState);
    } catch (err) {
      setMessage(err?.shortMessage || err?.message || 'Grant role failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRevokeRole(e) {
    e.preventDefault();
    if (!contract || !canManageRoles) return;
    setBusy(true);
    setMessage('Revoking role...');
    try {
      await revokeRole(contract, adminForm.address.trim(), adminForm.role);
      setMessage(`Revoked ${adminForm.role} from ${adminForm.address.trim()}.`);
      setAdminForm(initialAdminState);
    } catch (err) {
      setMessage(err?.shortMessage || err?.message || 'Revoke role failed.');
    } finally {
      setBusy(false);
    }
  }

  async function doStep(product, action) {
    if (!contract) return;
    setBusy(true);
    setMessage(`${action} in progress...`);
    try {
      if (action === 'Inspect') {
        await inspectProduct(contract, product.id);
      } else if (action === 'Flag') {
        const cid = window.prompt('Enter the IPFS CID for the flag reason');
        if (!cid) {
          setMessage('Flag cancelled.');
          return;
        }
        await flagProduct(contract, product.id, cid.trim());
      } else {
        const code = STATUS_TO_CODE[action];
        await updateProductStatus(contract, product.id, code);
      }
      setMessage(`${action} completed for product #${product.id}.`);
      await refresh(contract);
    } catch (err) {
      setMessage(err?.shortMessage || err?.message || `${action} failed.`);
    } finally {
      setBusy(false);
    }
  }

  function refreshRoleFlags() {
    if (!contract || !account) return;
    getRoleFlags(contract, account).then(setRoleFlags).catch(() => setRoleFlags(null));
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div>
          <div className="brand">SupplyLedger</div>
          <div className="subtle">Supply chain contract UI for the deployed SupplyLedger contract</div>
        </div>
        <div className="actions">
          <div className="pill">{connected ? `${role} · ${account.slice(0, 6)}...${account.slice(-4)}` : 'Not connected'}</div>
          <button className="button primary" onClick={handleConnect} disabled={busy}>
            {connected ? 'Reconnect' : 'Connect MetaMask'}
          </button>
        </div>
      </header>

      <section className="status-card">
        <div className="status-line">{message}</div>
        <div className="meta-grid">
          <div><span>Network</span><strong>{NETWORK.name}</strong></div>
          <div><span>Contract</span><strong>{CONTRACT_ADDRESS}</strong></div>
          <div><span>Role</span><strong style={{ color: ROLE_COLORS[role] || '#fff' }}>{role}</strong></div>
          <div><span>Products</span><strong>{products.length}</strong></div>
        </div>
        {roleFlags && (
          <div className="role-flags">
            <span>Owner: {String(roleFlags.owner)}</span>
            <span>Manufacturer: {String(roleFlags.manufacturer)}</span>
            <span>Inspector: {String(roleFlags.inspector)}</span>
            <span>Logistics: {String(roleFlags.logistic)}</span>
            <span>Retailer: {String(roleFlags.retailer)}</span>
          </div>
        )}
      </section>

      <section className="grid">
        <div className="panel">
          <div className="panel-title">Create Product</div>
          <form onSubmit={handleCreate} className="stack">
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Glass cups"
              disabled={!canCreate || busy}
            />
            <button className="button primary" type="submit" disabled={!canCreate || busy || !name.trim()}>
              Create on-chain
            </button>
            {!canCreate && <div className="hint">Create is available for Manufacturer only in this contract.</div>}
          </form>
        </div>

        {canManageRoles && (
          <div className="panel">
            <div className="panel-title">Role Management</div>
            <form className="stack" onSubmit={handleGrantRole}>
              <input
                className="input"
                value={adminForm.address}
                onChange={(e) => setAdminForm((current) => ({ ...current, address: e.target.value }))}
                placeholder="0x... address"
                disabled={busy}
              />
              <select
                className="input"
                value={adminForm.role}
                onChange={(e) => setAdminForm((current) => ({ ...current, role: e.target.value }))}
                disabled={busy}
              >
                {ROLE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <div className="button-row">
                <button className="button primary" type="submit" disabled={busy || !adminForm.address.trim()}>
                  Grant role
                </button>
                <button className="button ghost" type="button" onClick={handleRevokeRole} disabled={busy || !adminForm.address.trim()}>
                  Revoke role
                </button>
                <button className="button ghost" type="button" onClick={refreshRoleFlags} disabled={busy}>
                  Refresh roles
                </button>
              </div>
              <div className="hint">Only the contract owner can manage roles.</div>
            </form>
          </div>
        )}

        <div className="panel">
          <div className="panel-title">All Products</div>
          <div className="product-list">
            {products.length === 0 ? (
              <div className="empty">No products yet.</div>
            ) : (
              products.map((product) => {
                const actions = getAllowedActions(role, product.statusLabel);
                return (
                  <div key={product.id} className={`product-card ${selectedProduct?.id === product.id ? 'selected' : ''}`} onClick={() => setSelectedProductId(product.id)} role="button" tabIndex={0}>
                    <div className="product-head">
                      <div>
                        <div className="product-id">Product #{product.id}</div>
                        <div className="product-name">{product.name}</div>
                      </div>
                      <div className={`status status-${product.statusLabel.toLowerCase()}`}>{product.statusLabel}</div>
                    </div>
                    <div className="product-meta">Owner: {product.owner}</div>
                    <div className="product-meta">Data hash: {product.dataHash}</div>
                    {product.flagCID && <div className="product-meta">Flag CID: {product.flagCID}</div>}
                    <div className="button-row">
                      {actions.map((action) => (
                        <button key={action} className="button ghost" disabled={busy} onClick={() => doStep(product, action)}>
                          {action}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      <section className="panel footer-panel">
        <div className="panel-title">Current Product</div>
        {selectedProduct ? (
          <div className="current-product">
            <div>{selectedProduct.name}</div>
            <div className="hint">Status: {selectedProduct.statusLabel}</div>
            <div className="hint">Owner: {selectedProduct.owner}</div>
            <div className="hint">Data hash: {selectedProduct.dataHash}</div>
            {selectedProduct.flagCID && <div className="hint">Flag CID: {selectedProduct.flagCID}</div>}
          </div>
        ) : (
          <div className="empty">Select or create a product to continue.</div>
        )}
      </section>
    </div>
  );
}

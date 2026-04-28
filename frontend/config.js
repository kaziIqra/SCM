export const APP_NAME = 'SupplyLedger';

export const NETWORK = {
  name: 'Sepolia',
  chainIdHex: '0xaa36a7',
  chainIdDec: 11155111,
  rpcUrl: 'https://rpc.ankr.com/eth_sepolia'
};

export const CONTRACT_ADDRESS = '0xc761efE0ac2c745f9d9a54E54cE1f5AC96Bb4bb0';

export const STATUS = {
  CREATED: 0,
  IN_TRANSIT: 1,
  DELIVERED: 2,
  FLAGGED: 3
};

export const STATUS_LABELS = {
  0: 'Created',
  1: 'InTransit',
  2: 'Delivered',
  3: 'Flagged'
};

export const ROLE_LABELS = {
  none: 'None',
  owner: 'Owner',
  manufacturer: 'Manufacturer',
  inspector: 'Inspector',
  logistics: 'Logistics',
  retailer: 'Retailer',
  customer: 'Customer'
};

export const CONTRACT_ABI = [
  {
    inputs: [
      { internalType: 'string', name: '_name', type: 'string' },
      { internalType: 'bytes32', name: '_dataHash', type: 'bytes32' }
    ],
    name: 'createProduct',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ internalType: 'uint256', name: '_id', type: 'uint256' }],
    name: 'inspectProduct',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [
      { internalType: 'uint256', name: '_id', type: 'uint256' },
      { internalType: 'uint8', name: '_status', type: 'uint8' }
    ],
    name: 'updateStatus',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [
      { internalType: 'uint256', name: '_id', type: 'uint256' },
      { internalType: 'string', name: '_flagCIDValue', type: 'string' }
    ],
    name: 'flagProduct',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [
      { internalType: 'address', name: 'user', type: 'address' },
      { internalType: 'string', name: 'role', type: 'string' }
    ],
    name: 'grantRole',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [
      { internalType: 'address', name: 'user', type: 'address' },
      { internalType: 'string', name: 'role', type: 'string' }
    ],
    name: 'revokeRole',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ internalType: 'uint256', name: '_id', type: 'uint256' }],
    name: 'verifyProduct',
    outputs: [
      {
        components: [
          { internalType: 'uint256', name: 'id', type: 'uint256' },
          { internalType: 'string', name: 'name', type: 'string' },
          { internalType: 'address', name: 'currentOwner', type: 'address' },
          { internalType: 'enum SupplyLedger.Status', name: 'status', type: 'uint8' },
          { internalType: 'bytes32', name: 'dataHash', type: 'bytes32' }
        ],
        internalType: 'struct SupplyLedger.Product',
        name: '',
        type: 'tuple'
      }
    ],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [],
    name: 'productCount',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    name: 'products',
    outputs: [
      { internalType: 'uint256', name: 'id', type: 'uint256' },
      { internalType: 'string', name: 'name', type: 'string' },
      { internalType: 'address', name: 'currentOwner', type: 'address' },
      { internalType: 'uint8', name: 'status', type: 'uint8' },
      { internalType: 'bytes32', name: 'dataHash', type: 'bytes32' }
    ],
    stateMutability: 'view',
    type: 'function'
  },
  { inputs: [], name: 'owner', outputs: [{ internalType: 'address', name: '', type: 'address' }], stateMutability: 'view', type: 'function' },
  { inputs: [{ internalType: 'address', name: '', type: 'address' }], name: 'manufacturers', outputs: [{ internalType: 'bool', name: '', type: 'bool' }], stateMutability: 'view', type: 'function' },
  { inputs: [{ internalType: 'address', name: '', type: 'address' }], name: 'inspectors', outputs: [{ internalType: 'bool', name: '', type: 'bool' }], stateMutability: 'view', type: 'function' },
  { inputs: [{ internalType: 'address', name: '', type: 'address' }], name: 'logistics', outputs: [{ internalType: 'bool', name: '', type: 'bool' }], stateMutability: 'view', type: 'function' },
  { inputs: [{ internalType: 'address', name: '', type: 'address' }], name: 'retailers', outputs: [{ internalType: 'bool', name: '', type: 'bool' }], stateMutability: 'view', type: 'function' }
];

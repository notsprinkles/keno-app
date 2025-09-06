import React, { useEffect, useState } from 'react';
import { ethers } from 'ethers';

const TOKEN_ADDRESS = '0x0BDC04F9Cc0b3CeDed14164564023638469A6c5A';
const TOKEN_ABI = [
  'function balanceOf(address) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)'
];

const WalletConnect = ({ onReady }) => {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);

  const connect = async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask');
      return;
    }

    try {
      // Request access to MetaMask
      await window.ethereum.request({ method: 'eth_requestAccounts' });

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const address = await signer.getAddress();
      setAccount(address);

      const token = new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, provider);
      const decimals = await token.decimals();
      const rawBalance = await token.balanceOf(address);
      const formatted = ethers.utils.formatUnits(rawBalance, decimals);
      setBalance(formatted);

      // Send wallet context to App
      onReady({
        signer,
        token: token.connect(signer),
        address,
        decimals
      });
    } catch (err) {
      console.error('Wallet connection failed:', err);
      alert('Failed to connect wallet');
    }
  };

  return (
    <div style={{ marginBottom: '1rem' }}>
      {account ? (
        <p>🦊 {account.slice(0, 6)}... | 💰 {balance} DA26</p>
      ) : (
        <button onClick={connect}>Connect Wallet</button>
      )}
    </div>
  );
};

export default WalletConnect;

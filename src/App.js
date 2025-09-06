import React, { useState } from 'react';
import KenoBoard from './KenoBoard';
import WalletConnect from './WalletConnect';
import { KENO_CONTRACT_ADDRESS, KENO_ABI } from './contracts/KenoGameABI';
import { ethers } from 'ethers'; // ✅ Correct for ethers v5

const App = () => {
  const [selectedNumbers, setSelectedNumbers] = useState([]);
  const [drawnNumbers, setDrawnNumbers] = useState([]);
  const [revealedNumbers, setRevealedNumbers] = useState([]);
  const [hits, setHits] = useState([]);
  const [payout, setPayout] = useState(null);
  const [credits, setCredits] = useState(100); // for display only
  const [bet, setBet] = useState(1);
  const [isDrawing, setIsDrawing] = useState(false);
  const [wallet, setWallet] = useState(null);

  const toggleNumber = (number) => {
    if (isDrawing) return;
    if (selectedNumbers.includes(number)) {
      setSelectedNumbers(selectedNumbers.filter(n => n !== number));
    } else if (selectedNumbers.length < 10) {
      setSelectedNumbers([...selectedNumbers, number]);
    }
  };

  const playKeno = async () => {
    if (!wallet) return alert("Connect your wallet first.");
    if (selectedNumbers.length === 0 || bet <= 0 || isDrawing) return;

    setIsDrawing(true);
    setDrawnNumbers([]);
    setRevealedNumbers([]);
    setHits([]);
    setPayout(null);

    try {
      const contract = new ethers.Contract(KENO_CONTRACT_ADDRESS, KENO_ABI, wallet.signer);

      const picks = selectedNumbers;
      const decimals = wallet.decimals;
      const betInWei = ethers.utils.parseUnits(bet.toString(), decimals);

      const allowance = await wallet.token.allowance(wallet.address, KENO_CONTRACT_ADDRESS);
      if (allowance.lt(betInWei)) {
        const approveTx = await wallet.token.connect(wallet.signer).approve(KENO_CONTRACT_ADDRESS, betInWei);
        await approveTx.wait();
      }

      const tx = await contract.play(picks, betInWei);
      const receipt = await tx.wait();

      const event = receipt.events.find((e) => e.event === 'GamePlayed');
      const { draw, hits, payout } = event.args;

      const revealed = draw.map(n => Number(n));
      const hitCount = Number(hits);
      const payoutFormatted = Number(ethers.utils.formatUnits(payout, decimals));

      setDrawnNumbers(revealed);
      setRevealedNumbers(revealed);
      setHits(hitCount);
      setPayout(payoutFormatted);
      setCredits(prev => prev - bet + payoutFormatted);
    } catch (err) {
      console.error("Transaction error:", err);
      alert("Error playing Keno. Check console for details.");
    }

    setIsDrawing(false);
  };

  const resetGame = () => {
    if (isDrawing) return;
    setSelectedNumbers([]);
    setDrawnNumbers([]);
    setRevealedNumbers([]);
    setHits([]);
    setPayout(null);
  };

  return (
    <div className="container">
      <h1>Keno</h1>

      <WalletConnect onReady={(walletContext) => {
        console.log('Wallet connected:', walletContext);
        setWallet(walletContext);
      }} />

      <div className="bank">
        <p>💳 Credits (simulated): {credits}</p>
        <label>
          🎯 Bet:
          <input
            type="number"
            min="1"
            max={credits}
            value={bet}
            onChange={(e) => setBet(Number(e.target.value))}
          />
        </label>
      </div>

      <p>Select up to 10 numbers:</p>

      <KenoBoard
        selected={selectedNumbers}
        drawn={drawnNumbers}
        revealed={revealedNumbers}
        onToggle={toggleNumber}
      />

      <button
        onClick={playKeno}
        disabled={selectedNumbers.length === 0 || bet <= 0 || isDrawing}
      >
        Play
      </button>

      <button
        onClick={resetGame}
        disabled={isDrawing}
        style={{ marginLeft: '10px' }}
      >
        Choose New Numbers
      </button>

      <div className="results">
        <p>
          Drawn Numbers:{' '}
          {revealedNumbers.length > 0
            ? revealedNumbers.sort((a, b) => a - b).join(', ')
            : 'Waiting...'}
        </p>

        {revealedNumbers.length === 20 && (
          <>
            <p>Your Hits ({hits}): {hits > 0 ? hits : 'None'}</p>
            <p>💰 Winnings: {payout} DA26</p>
          </>
        )}
      </div>
    </div>
  );
};

export default App;

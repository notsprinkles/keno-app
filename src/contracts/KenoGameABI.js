export const KENO_CONTRACT_ADDRESS = "0xb67e01a94306AA003faCCd9409dEdfed5d7E577f";

export const KENO_ABI = [
  "function play(uint256[] picks, uint256 betAmount) external",
  "function withdrawTokens(uint256 amount) external",
  "event GamePlayed(address indexed player, uint256[] picks, uint256[] draw, uint256 hits, uint256 payout)"
];

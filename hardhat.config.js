require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: "0.8.19",
  networks: {
    monadTestnet: {
      url: "https://testnet-rpc.monad.xyz",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 41454,
    },
  },
  etherscan: {
    apiKey: {
      monadTestnet: "your-api-key",
    },
    customChains: [
      {
        network: "monadTestnet",
        chainId: 41454,
        urls: {
          apiURL: "https://explorer-testnet.monad.xyz/api",
          browserURL: "https://explorer-testnet.monad.xyz",
        },
      },
    ],
  },
};
const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("FundingModule", (m) => {
    // Sepolia Testnet ETH/USD Chainlink Address:
    const priceFeed = m.getParameter("priceFeed", "0x694AA1769357215DE4FAC081bf1f309aDC325306");

    const funding = m.contract("Funding", [priceFeed]);

    return { funding };
});
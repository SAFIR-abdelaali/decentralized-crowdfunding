// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

// Custom error for gas efficiency
error NotOwner();

contract Funding {
    // State variables
    uint256 public constant MINIMUM_USD = 50 * 1e18; // $50 with 18 decimals
    address[] public funders;
    mapping(address => uint256) public addressToAmountFunded;

    address public immutable i_owner;
    AggregatorV3Interface public priceFeed;

    // Constructor runs once when deployed
    constructor(address priceFeedAddress) {
        i_owner = msg.sender;
        priceFeed = AggregatorV3Interface(priceFeedAddress);
    }

    // This function accepts ETH
    function fund() public payable {
        require(getConversionRate(msg.value) >= MINIMUM_USD, "Not enough USD sent!");
        
        funders.push(msg.sender);
        addressToAmountFunded[msg.sender] += msg.value;
    }

    // Get ETH price in USD from Chainlink
    function getPrice() public view returns (uint256) {
        (, int256 price,,,) = priceFeed.latestRoundData();
        // Price has 8 decimals, multiply by 1e10 to get 18 decimals
        return uint256(price * 1e10);
    }

    // Convert ETH amount to USD value
    function getConversionRate(uint256 ethAmount) public view returns (uint256) {
        uint256 ethPrice = getPrice();
        uint256 ethAmountInUsd = (ethPrice * ethAmount) / 1e18;
        return ethAmountInUsd;
    }

    // Modifier to restrict access to owner
    modifier onlyOwner() {
        if (msg.sender != i_owner) { revert NotOwner(); }
        _;
    }

    // Owner can withdraw all funds
    function withdraw() public onlyOwner {
        // Reset all funder records
        for (uint256 i = 0; i < funders.length; i++) {
            address funder = funders[i];
            addressToAmountFunded[funder] = 0;
        }
        funders = new address[](0);

        // Send ETH to owner (modern recommended way)
        (bool callSuccess, ) = payable(msg.sender).call{value: address(this).balance}("");
        require(callSuccess, "Call failed");
    }
}
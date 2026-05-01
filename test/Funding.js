const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Funding Contract Test Suite", function () {
    let funding, owner, addr1;
    let mockV3Aggregator;
    const sendValue = ethers.parseEther("0.1"); // 0.1 ETH

    beforeEach(async function () {
        // Get test accounts
        [owner, addr1] = await ethers.getSigners();

        // 1. Deploy Mock Oracle (pretends ETH is $2000)
        const Mock = await ethers.getContractFactory("MockV3Aggregator");
        mockV3Aggregator = await Mock.deploy(8, 200000000000); // 8 decimals, $2000.00
        await mockV3Aggregator.waitForDeployment();

        // 2. Deploy Funding contract with Mock Oracle address
        const Funding = await ethers.getContractFactory("Funding");
        funding = await Funding.deploy(await mockV3Aggregator.getAddress());
        await funding.waitForDeployment();
    });

    describe("Funding Functionality", function () {
        it("Should fail if the user sends less than $50 USD", async function () {
            // Sending 0 ETH should fail
            await expect(funding.fund()).to.be.revertedWith("Not enough USD sent!");
        });

        it("Should update the mapping when funded properly", async function () {
            // 0.1 ETH at $2000/ETH = $200 USD. This is >= $50, so it should pass.
            await funding.fund({ value: sendValue });

            const amountFunded = await funding.addressToAmountFunded(owner.address);
            expect(amountFunded.toString()).to.equal(sendValue.toString());
        });

        it("Should add funder to array of funders", async function () {
            await funding.fund({ value: sendValue });
            const funderAddress = await funding.funders(0);
            expect(funderAddress).to.equal(owner.address);
        });
    });

    describe("Withdrawal Functionality", function () {
        it("Should allow only the owner to withdraw", async function () {
            // addr1 sends money
            await funding.connect(addr1).fund({ value: sendValue });

            // addr1 tries to withdraw and fails
            await expect(
                funding.connect(addr1).withdraw()
            ).to.be.revertedWithCustomError(funding, "NotOwner");
        });

        it("Should allow owner to withdraw all funds", async function () {
            // addr1 funds the contract
            await funding.connect(addr1).fund({ value: sendValue });

            // Check contract balance before withdrawal
            const contractBalanceBefore = await ethers.provider.getBalance(await funding.getAddress());

            // Owner withdraws
            await funding.withdraw();

            // Check contract balance after withdrawal
            const contractBalanceAfter = await ethers.provider.getBalance(await funding.getAddress());
            expect(contractBalanceAfter).to.equal(0);
        });
    });
});
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title DonationTracker
 * @dev Decentralized Donation Tracking System
 * @author Final Year Project - Blockchain DApp
 */
contract DonationTracker {

    // ─── State Variables ───────────────────────────────────────────────────────

    address public admin;
    uint256 public campaignCount;
    uint256 public totalDonationsAllTime;

    // ─── Structs ───────────────────────────────────────────────────────────────

    struct Campaign {
        uint256 id;
        string title;
        string description;
        uint256 goalAmount;       // in wei
        uint256 raisedAmount;     // in wei
        address payable owner;
        bool isActive;
        uint256 createdAt;
        uint256 deadline;         // unix timestamp (0 = no deadline)
    }

    struct Donation {
        address donor;
        uint256 campaignId;
        uint256 amount;           // in wei
        uint256 timestamp;
        string donorName;         // optional off-chain name
    }

    // ─── Mappings & Arrays ─────────────────────────────────────────────────────

    mapping(uint256 => Campaign) public campaigns;
    mapping(uint256 => Donation[]) public campaignDonations;   // campaignId => donations
    mapping(address => uint256) public totalDonatedByAddress;

    Donation[] public allDonations; // global ledger

    // ─── Events ────────────────────────────────────────────────────────────────

    event CampaignCreated(
        uint256 indexed campaignId,
        string title,
        uint256 goalAmount,
        address indexed owner,
        uint256 createdAt
    );

    event DonationReceived(
        uint256 indexed campaignId,
        address indexed donor,
        uint256 amount,
        uint256 timestamp,
        string donorName
    );

    event FundsWithdrawn(
        uint256 indexed campaignId,
        address indexed recipient,
        uint256 amount,
        uint256 timestamp
    );

    event CampaignStatusChanged(
        uint256 indexed campaignId,
        bool isActive
    );

    // ─── Modifiers ─────────────────────────────────────────────────────────────

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this function");
        _;
    }

    modifier campaignExists(uint256 _campaignId) {
        require(_campaignId > 0 && _campaignId <= campaignCount, "Campaign does not exist");
        _;
    }

    modifier campaignActive(uint256 _campaignId) {
        require(campaigns[_campaignId].isActive, "Campaign is not active");
        _;
    }

    // ─── Constructor ───────────────────────────────────────────────────────────

    constructor() {
        admin = msg.sender;
    }

    // ─── Admin Functions ───────────────────────────────────────────────────────

    /**
     * @dev Create a new donation campaign
     * @param _title Campaign title
     * @param _description Campaign description
     * @param _goalAmount Goal amount in wei
     * @param _deadline Unix timestamp deadline (0 for no deadline)
     */
    function createCampaign(
        string memory _title,
        string memory _description,
        uint256 _goalAmount,
        uint256 _deadline
    ) external onlyAdmin returns (uint256) {
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(_goalAmount > 0, "Goal amount must be greater than 0");
        require(
            _deadline == 0 || _deadline > block.timestamp,
            "Deadline must be in the future"
        );

        campaignCount++;

        campaigns[campaignCount] = Campaign({
            id: campaignCount,
            title: _title,
            description: _description,
            goalAmount: _goalAmount,
            raisedAmount: 0,
            owner: payable(msg.sender),
            isActive: true,
            createdAt: block.timestamp,
            deadline: _deadline
        });

        emit CampaignCreated(
            campaignCount,
            _title,
            _goalAmount,
            msg.sender,
            block.timestamp
        );

        return campaignCount;
    }

    /**
     * @dev Toggle a campaign active/inactive
     */
    function toggleCampaignStatus(uint256 _campaignId)
        external
        onlyAdmin
        campaignExists(_campaignId)
    {
        campaigns[_campaignId].isActive = !campaigns[_campaignId].isActive;
        emit CampaignStatusChanged(_campaignId, campaigns[_campaignId].isActive);
    }

    /**
     * @dev Withdraw funds from a campaign (admin only)
     * @param _campaignId Campaign to withdraw from
     */
    function withdrawFunds(uint256 _campaignId)
        external
        onlyAdmin
        campaignExists(_campaignId)
    {
        Campaign storage campaign = campaigns[_campaignId];
        uint256 balance = campaign.raisedAmount;

        require(balance > 0, "No funds available to withdraw");

        // Reset raised amount before transfer to prevent reentrancy
        campaign.raisedAmount = 0;

        // Transfer funds to admin
        (bool success, ) = payable(admin).call{value: balance}("");
        require(success, "Transfer failed");

        emit FundsWithdrawn(_campaignId, admin, balance, block.timestamp);
    }

    // ─── Donor Functions ───────────────────────────────────────────────────────

    /**
     * @dev Donate ETH to a specific campaign
     * @param _campaignId Campaign to donate to
     * @param _donorName Optional donor name
     */
    function donate(uint256 _campaignId, string memory _donorName)
        external
        payable
        campaignExists(_campaignId)
        campaignActive(_campaignId)
    {
        require(msg.value > 0, "Donation amount must be greater than 0");

        Campaign storage campaign = campaigns[_campaignId];

        // Check deadline if set
        if (campaign.deadline > 0) {
            require(block.timestamp <= campaign.deadline, "Campaign deadline has passed");
        }

        // Record donation
        Donation memory newDonation = Donation({
            donor: msg.sender,
            campaignId: _campaignId,
            amount: msg.value,
            timestamp: block.timestamp,
            donorName: _donorName
        });

        campaignDonations[_campaignId].push(newDonation);
        allDonations.push(newDonation);

        // Update state
        campaign.raisedAmount += msg.value;
        totalDonatedByAddress[msg.sender] += msg.value;
        totalDonationsAllTime += msg.value;

        emit DonationReceived(
            _campaignId,
            msg.sender,
            msg.value,
            block.timestamp,
            _donorName
        );
    }

    // ─── View Functions ────────────────────────────────────────────────────────

    /**
     * @dev Get all donations for a specific campaign
     */
    function getDonations(uint256 _campaignId)
        external
        view
        campaignExists(_campaignId)
        returns (Donation[] memory)
    {
        return campaignDonations[_campaignId];
    }

    /**
     * @dev Get all donations across all campaigns
     */
    function getAllDonations() external view returns (Donation[] memory) {
        return allDonations;
    }

    /**
     * @dev Get campaign details
     */
    function getCampaign(uint256 _campaignId)
        external
        view
        campaignExists(_campaignId)
        returns (Campaign memory)
    {
        return campaigns[_campaignId];
    }

    /**
     * @dev Get all campaigns
     */
    function getAllCampaigns() external view returns (Campaign[] memory) {
        Campaign[] memory result = new Campaign[](campaignCount);
        for (uint256 i = 1; i <= campaignCount; i++) {
            result[i - 1] = campaigns[i];
        }
        return result;
    }

    /**
     * @dev Get donation count for a campaign
     */
    function getDonationCount(uint256 _campaignId)
        external
        view
        campaignExists(_campaignId)
        returns (uint256)
    {
        return campaignDonations[_campaignId].length;
    }

    /**
     * @dev Get total donations count across all campaigns
     */
    function getTotalDonationCount() external view returns (uint256) {
        return allDonations.length;
    }

    /**
     * @dev Get contract's current ETH balance
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @dev Check if caller is admin
     */
    function isAdmin() external view returns (bool) {
        return msg.sender == admin;
    }

    // ─── Fallback ──────────────────────────────────────────────────────────────

    receive() external payable {
        revert("Use the donate() function to send ETH");
    }
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title ProduceTracker
 * @dev Smart contract for tracking agricultural produce from farm to consumer
 * This contract stores immutable records of produce batches and their ownership transfers
 */
contract ProduceTracker {
    
    // Struct to store batch information
    struct Batch {
        string batchId;
        address owner;
        address farmer;
        string cropType;
        string farmLocation;
        uint256 harvestDate;
        string hash;
        bool exists;
    }
    
    // Struct to store transaction history
    struct Transaction {
        address from;
        address to;
        uint256 price;
        uint256 quantity;
        uint256 timestamp;
        string location;
        string txHash;
    }
    
    // Mappings
    mapping(string => Batch) public batches;
    mapping(string => Transaction[]) public batchTransactions;
    mapping(address => string[]) public farmerBatches;
    
    // Events
    event BatchCreated(string indexed batchId, address indexed farmer, string cropType, string hash);
    event OwnershipTransferred(string indexed batchId, address indexed from, address indexed to, uint256 timestamp);
    event TransactionAdded(string indexed batchId, address indexed from, address indexed to, uint256 price);
    
    // Modifiers
    modifier batchExists(string memory _batchId) {
        require(batches[_batchId].exists, "Batch does not exist");
        _;
    }
    
    modifier onlyOwner(string memory _batchId) {
        require(batches[_batchId].owner == msg.sender, "Only current owner can perform this action");
        _;
    }
    
    /**
     * @dev Create a new produce batch
     * @param _batchId Unique identifier for the batch
     * @param _cropType Type of crop (e.g., "Tomato", "Rice")
     * @param _farmLocation Location of the farm
     * @param _harvestDate Timestamp of harvest
     * @param _hash SHA256 hash of batch data for verification
     */
    function createBatch(
        string memory _batchId,
        string memory _cropType,
        string memory _farmLocation,
        uint256 _harvestDate,
        string memory _hash
    ) external returns (bool) {
        require(!batches[_batchId].exists, "Batch already exists");
        require(bytes(_batchId).length > 0, "Batch ID cannot be empty");
        
        Batch memory newBatch = Batch({
            batchId: _batchId,
            owner: msg.sender,
            farmer: msg.sender,
            cropType: _cropType,
            farmLocation: _farmLocation,
            harvestDate: _harvestDate,
            hash: _hash,
            exists: true
        });
        
        batches[_batchId] = newBatch;
        farmerBatches[msg.sender].push(_batchId);
        
        emit BatchCreated(_batchId, msg.sender, _cropType, _hash);
        
        return true;
    }
    
    /**
     * @dev Transfer ownership of a batch to a new owner
     * @param _batchId Batch identifier
     * @param _newOwner Address of the new owner
     * @param _price Price of the transaction
     * @param _quantity Quantity transferred
     * @param _location Location of transfer
     * @param _txHash Transaction hash reference
     */
    function transferOwnership(
        string memory _batchId,
        address _newOwner,
        uint256 _price,
        uint256 _quantity,
        string memory _location,
        string memory _txHash
    ) external batchExists(_batchId) onlyOwner(_batchId) returns (bool) {
        require(_newOwner != address(0), "Invalid new owner address");
        require(_newOwner != msg.sender, "Cannot transfer to self");
        
        address previousOwner = batches[_batchId].owner;
        
        // Update batch owner
        batches[_batchId].owner = _newOwner;
        
        // Add transaction record
        Transaction memory newTransaction = Transaction({
            from: previousOwner,
            to: _newOwner,
            price: _price,
            quantity: _quantity,
            timestamp: block.timestamp,
            location: _location,
            txHash: _txHash
        });
        
        batchTransactions[_batchId].push(newTransaction);
        
        emit OwnershipTransferred(_batchId, previousOwner, _newOwner, block.timestamp);
        emit TransactionAdded(_batchId, previousOwner, _newOwner, _price);
        
        return true;
    }
    
    /**
     * @dev Get complete batch information
     * @param _batchId Batch identifier
     * @return Batch struct containing all batch details
     */
    function getBatch(string memory _batchId) external view batchExists(_batchId) returns (Batch memory) {
        return batches[_batchId];
    }
    
    /**
     * @dev Get transaction history for a batch
     * @param _batchId Batch identifier
     * @return Array of Transaction structs
     */
    function getBatchHistory(string memory _batchId) external view batchExists(_batchId) returns (Transaction[] memory) {
        return batchTransactions[_batchId];
    }
    
    /**
     * @dev Get the number of transactions for a batch
     * @param _batchId Batch identifier
     * @return Number of transactions
     */
    function getTransactionCount(string memory _batchId) external view batchExists(_batchId) returns (uint256) {
        return batchTransactions[_batchId].length;
    }
    
    /**
     * @dev Verify if a batch's hash matches the stored hash
     * @param _batchId Batch identifier
     * @param _hash Hash to verify
     * @return bool indicating if hash matches
     */
    function verifyBatch(string memory _batchId, string memory _hash) external view batchExists(_batchId) returns (bool) {
        return keccak256(abi.encodePacked(batches[_batchId].hash)) == keccak256(abi.encodePacked(_hash));
    }
    
    /**
     * @dev Get current owner of a batch
     * @param _batchId Batch identifier
     * @return Address of current owner
     */
    function getCurrentOwner(string memory _batchId) external view batchExists(_batchId) returns (address) {
        return batches[_batchId].owner;
    }
    
    /**
     * @dev Get all batches created by a farmer
     * @param _farmer Address of the farmer
     * @return Array of batch IDs
     */
    function getFarmerBatches(address _farmer) external view returns (string[] memory) {
        return farmerBatches[_farmer];
    }
    
    /**
     * @dev Check if a batch exists
     * @param _batchId Batch identifier
     * @return bool indicating if batch exists
     */
    function doesBatchExist(string memory _batchId) external view returns (bool) {
        return batches[_batchId].exists;
    }
}

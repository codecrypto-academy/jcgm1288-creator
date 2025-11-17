// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/console.sol";

contract SupplyChain {
    // =========================================================================
    //                                  ENUMS
    // =========================================================================
    enum UserRole { Producer, Factory, Retailer, Consumer }
    enum UserStatus { Pending, Approved, Rejected }
    enum TransferStatus { Pending, Accepted, Rejected }

    // =========================================================================
    //                                 STRUCTS
    // =========================================================================
    struct User {
        uint id;
        address userAddress;
        UserRole role;
        UserStatus status;
    }

    struct Token {
        uint id;
        string name;
        uint totalSupply;
        string features;
        uint parentId;
        address creator;
        uint dateCreated;
        mapping(address => uint) balance;
    }

    struct Transfer {
        uint id;
        uint tokenId;
        uint amount;
        address from;
        address to;
        TransferStatus status;
        uint dateCreated;
    }

    // =========================================================================
    //                             STATE VARIABLES
    // =========================================================================
    address public admin;
    uint private _nextUserId;
    uint private _nextTokenId = 1; // Start at 1 so 0 can mean "not found"
    uint private _nextTransferId;

    mapping(uint => User) public users;
    mapping(address => uint) public addressToUserId;
    address[] public userAddresses;
    mapping(uint => Token) public tokens;
    mapping(uint => Transfer) public transfers;

    // =========================================================================
    //                                  EVENTS
    // =========================================================================
    event UserRoleRequested(uint indexed userId, address indexed userAddress, UserRole indexed role);
    event UserStatusChanged(uint indexed userId, address indexed userAddress, UserStatus indexed newStatus);
    event TokenCreated(uint indexed tokenId, string name, uint totalSupply, address indexed owner);
    event TransferRequested(uint indexed transferId, uint tokenId, uint amount, address indexed from, address indexed to);
    event TransferAccepted(uint indexed transferId);
    event TransferRejected(uint indexed transferId);

    // =========================================================================
    //                                MODIFIERS
    // =========================================================================
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this function");
        _;
    }

    modifier onlyApprovedUser() {
        uint userId = addressToUserId[msg.sender];
        require(userId != 0, "User not registered");
        require(users[userId].status == UserStatus.Approved, "User not approved");
        _;
    }

    // =========================================================================
    //                               CONSTRUCTOR
    // =========================================================================
    constructor() {
        admin = msg.sender;
        _nextUserId++;
        users[_nextUserId] = User({
            id: _nextUserId,
            userAddress: msg.sender,
            role: UserRole.Producer, // Admin can also act as a Producer for simplicity
            status: UserStatus.Approved
        });
        addressToUserId[msg.sender] = _nextUserId;
        userAddresses.push(msg.sender);
    }

    // =========================================================================
    //                       USER MANAGEMENT FUNCTIONS
    // =========================================================================
    /**
     * @notice Permite a un usuario no registrado solicitar un rol en el sistema.
     * @dev El usuario quedará en estado `Pending` hasta que un administrador lo apruebe.
     * @param _role El rol solicitado (Producer, Factory, Retailer, Consumer).
     */
    function requestUserRole(string memory _role) public {
        require(addressToUserId[msg.sender] == 0, "User already registered");

        UserRole role;
        if (keccak256(abi.encodePacked(_role)) == keccak256(abi.encodePacked("Producer"))) {
            role = UserRole.Producer;
        } else if (keccak256(abi.encodePacked(_role)) == keccak256(abi.encodePacked("Factory"))) {
            role = UserRole.Factory;
        } else if (keccak256(abi.encodePacked(_role)) == keccak256(abi.encodePacked("Retailer"))) {
            role = UserRole.Retailer;
        } else if (keccak256(abi.encodePacked(_role)) == keccak256(abi.encodePacked("Consumer"))) {
            role = UserRole.Consumer;
        } else {
            revert("Invalid role specified");
        }

        _nextUserId++;
        users[_nextUserId] = User({
            id: _nextUserId,
            userAddress: msg.sender,
            role: role,
            status: UserStatus.Pending
        });
        addressToUserId[msg.sender] = _nextUserId;
        userAddresses.push(msg.sender);
        emit UserRoleRequested(_nextUserId, msg.sender, role);
    }

    /**
     * @notice Cambia el estado de un usuario (Pending, Approved, Rejected).
     * @dev Solo el administrador puede llamar a esta función.
     * @param _userAddress La dirección del usuario a modificar.
     * @param _newStatus El nuevo estado para el usuario.
     */
    function changeStatusUser(address _userAddress, UserStatus _newStatus) public onlyAdmin {
        uint userId = addressToUserId[_userAddress];
        require(userId != 0, "User not found");
        users[userId].status = _newStatus;
        emit UserStatusChanged(userId, _userAddress, _newStatus);
    }

    /**
     * @notice Obtiene la información de un usuario registrado.
     * @param _userAddress La dirección del usuario a consultar.
     * @return User La estructura completa del usuario.
     */
    function getUserInfo(address _userAddress) public view returns (User memory) {
        uint userId = addressToUserId[_userAddress];
        require(userId != 0, "User not found");
        return users[userId];
    }

    /**
     * @notice Verifica si una dirección corresponde al administrador del contrato.
     * @param _userAddress La dirección a verificar.
     * @return bool Verdadero si es el administrador, falso en caso contrario.
     */
    function isAdmin(address _userAddress) public view returns (bool) {
        return _userAddress == admin;
    }

    // =========================================================================
    //                       TOKEN MANAGEMENT FUNCTIONS
    // =========================================================================
    /**
     * @notice Crea un nuevo tipo de token (lote de productos).
     * @dev Solo los usuarios aprobados (excepto Consumidores) pueden crear tokens.
     * @param _name Nombre del token (ej: "Lote de Café Orgánico").
     * @param _totalSupply Cantidad inicial de unidades del token.
     * @param _features Descripción o características del producto (ej: "Origen: Colombia, Tostado: Medio").
     * @param _parentId ID del token padre, si aplica (para Factory y Retailer).
     */
    function createToken(string memory _name, uint _totalSupply, string memory _features, uint _parentId) public onlyApprovedUser {
        User memory currentUser = users[addressToUserId[msg.sender]];
        require(currentUser.role != UserRole.Consumer, "Consumers cannot create tokens");

        if (currentUser.role == UserRole.Factory || currentUser.role == UserRole.Retailer) {
            require(_parentId != 0 && tokens[_parentId].id != 0, "Parent token does not exist");
        } else if (currentUser.role == UserRole.Producer) {
            require(_parentId == 0, "Producers cannot specify a parent token");
        }

        uint tokenId = _nextTokenId;
        tokens[tokenId].id = tokenId;
        tokens[tokenId].name = _name;
        tokens[tokenId].totalSupply = _totalSupply;
        tokens[tokenId].features = _features;
        tokens[tokenId].parentId = _parentId;
        tokens[tokenId].creator = msg.sender;
        tokens[tokenId].dateCreated = block.timestamp;
        tokens[tokenId].balance[msg.sender] = _totalSupply;
        
        _nextTokenId++;
        emit TokenCreated(tokenId, _name, _totalSupply, msg.sender);
    }

    /**
     * @notice Obtiene la información de un token específico.
     * @param _tokenId El ID del token a consultar.
     * @return id El ID del token.
     * @return name El nombre del token.
     * @return totalSupply La cantidad total de unidades del token.
     * @return features Las características del token.
     * @return parentId El ID del token padre.
     * @return owner La dirección del creador del token.
     */
    function getToken(uint _tokenId) public view returns (uint, string memory, uint, string memory, uint, address, uint) {
        require(tokens[_tokenId].id != 0, "Token not found");
        Token storage token = tokens[_tokenId];
        return (token.id, token.name, token.totalSupply, token.features, token.parentId, token.creator, token.dateCreated);
    }

    /**
     * @notice Consulta el balance de un token para un usuario específico.
     * @param _tokenId El ID del token.
     * @param _userAddress La dirección del usuario.
     * @return uint El balance del token para el usuario.
     */
    function getTokenBalance(uint _tokenId, address _userAddress) public view returns (uint) {
        require(tokens[_tokenId].id != 0, "Token not found");
        return tokens[_tokenId].balance[_userAddress];
    }

    // =========================================================================
    //                     TRANSFER MANAGEMENT FUNCTIONS
    // =========================================================================
    /**
     * @notice Inicia una solicitud de transferencia de tokens a otro usuario.
     * @dev La transferencia queda en estado `Pending` hasta que el destinatario la acepte.
     * @param _to La dirección del destinatario.
     * @param _tokenId El ID del token a transferir.
     * @param _amount La cantidad de unidades del token a transferir.
     */
    function transfer(address _to, uint _tokenId, uint _amount) public onlyApprovedUser {
        require(_amount > 0, "Amount must be greater than 0");
        require(tokens[_tokenId].balance[msg.sender] >= _amount, "Insufficient balance");
        require(_to != msg.sender, "Cannot transfer to yourself");
        
        User memory fromUser = users[addressToUserId[msg.sender]];
        User memory toUser = users[addressToUserId[_to]];
        require(toUser.id != 0, "Recipient not found");

        UserRole fromRole = fromUser.role;
        UserRole toRole = toUser.role;

        if (fromRole == UserRole.Producer) {
            require(toRole == UserRole.Factory, "Producer can only transfer to Factory");
        } else if (fromRole == UserRole.Factory) {
            require(toRole == UserRole.Retailer, "Factory can only transfer to Retailer");
        } else if (fromRole == UserRole.Retailer) {
            require(toRole == UserRole.Consumer, "Retailer can only transfer to Consumer");
        } else {
            revert("This role cannot transfer tokens");
        }

        uint transferId = _nextTransferId;
        transfers[transferId] = Transfer({
            id: transferId,
            tokenId: _tokenId,
            amount: _amount,
            from: msg.sender,
            to: _to,
            status: TransferStatus.Pending,
            dateCreated: block.timestamp
        });

        _nextTransferId++;
        emit TransferRequested(transferId, _tokenId, _amount, msg.sender, _to);
    }

    /**
     * @notice Acepta una transferencia pendiente.
     * @dev Solo el destinatario de la transferencia puede llamar a esta función.
     * @param _transferId El ID de la transferencia a aceptar.
     */
    function acceptTransfer(uint _transferId) public {
        Transfer storage requestedTransfer = transfers[_transferId];
        require(msg.sender == requestedTransfer.to, "Only recipient can accept");
        require(requestedTransfer.status == TransferStatus.Pending, "Transfer not pending");
        require(tokens[requestedTransfer.tokenId].balance[requestedTransfer.from] >= requestedTransfer.amount, "Sender balance is now insufficient");

        requestedTransfer.status = TransferStatus.Accepted;
        
        tokens[requestedTransfer.tokenId].balance[requestedTransfer.from] -= requestedTransfer.amount;
        tokens[requestedTransfer.tokenId].balance[requestedTransfer.to] += requestedTransfer.amount;

        emit TransferAccepted(_transferId);
    }

    /**
     * @notice Rechaza una transferencia pendiente.
     * @dev Solo el destinatario de la transferencia puede llamar a esta función.
     * @param _transferId El ID de la transferencia a rechazar.
     */
    function rejectTransfer(uint _transferId) public {
        Transfer storage requestedTransfer = transfers[_transferId];
        require(msg.sender == requestedTransfer.to, "Only recipient can reject");
        require(requestedTransfer.status == TransferStatus.Pending, "Transfer not pending");

        requestedTransfer.status = TransferStatus.Rejected;
        emit TransferRejected(_transferId);
    }

    /**
     * @notice Obtiene la información de una transferencia específica.
     * @param _transferId El ID de la transferencia a consultar.
     * @return Transfer La estructura completa de la transferencia.
     */
    function getTransfer(uint _transferId) public view returns (Transfer memory) {
        return transfers[_transferId];
    }

    // =========================================================================
    //                         AUXILIARY FUNCTIONS
    // =========================================================================
    /**
     * @notice Obtiene todos los IDs de los tokens que posee un usuario.
     * @param _userAddress La dirección del usuario.
     * @return uint[] Un array con los IDs de los tokens.
     */
    function getUserTokens(address _userAddress) public view returns (uint[] memory) {
        uint tokenCount = 0;
        for (uint i = 1; i < _nextTokenId; i++) {
            if (tokens[i].balance[_userAddress] > 0) {
                tokenCount++;
            }
        }

        uint[] memory userTokens = new uint[](tokenCount);
        uint index = 0;
        for (uint i = 1; i < _nextTokenId; i++) {
            if (tokens[i].balance[_userAddress] > 0) {
                userTokens[index] = i;
                index++;
            }
        }
        return userTokens;
    }

    /**
     * @notice Obtiene todos los IDs de las transferencias (enviadas o recibidas) de un usuario.
     * @param _userAddress La dirección del usuario.
     * @return uint[] Un array con los IDs de las transferencias.
     */
    function getUserTransfers(address _userAddress) public view returns (uint[] memory) {
        uint transferCount = 0;
        for (uint i = 0; i < _nextTransferId; i++) {
            if (transfers[i].from == _userAddress || transfers[i].to == _userAddress) {
                transferCount++;
            }
        }

        uint[] memory userTransfers = new uint[](transferCount);
        uint index = 0;
        for (uint i = 0; i < _nextTransferId; i++) {
            if (transfers[i].from == _userAddress || transfers[i].to == _userAddress) {
                userTransfers[index] = i;
                index++;
            }
        }
        return userTransfers;
    }

    /**
     * @notice Obtiene la información de todos los usuarios registrados.
     * @return User[] Un array con la estructura de todos los usuarios.
     */
    function getAllUsers() public view returns (User[] memory) {
        uint userCount = userAddresses.length;
        User[] memory allUsers = new User[](userCount);
        for (uint i = 0; i < userCount; i++) {
            allUsers[i] = users[addressToUserId[userAddresses[i]]];
        }
        return allUsers;
    }
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "forge-std/console.sol";
import "../src/SupplyChain.sol";

contract SupplyChainTest is Test {
    SupplyChain supplyChain;
    address admin;
    address producer;
    address factory;
    address retailer;
    address consumer;
    address unapprovedUser;

    function setUp() public {
        admin = vm.addr(1);
        producer = vm.addr(2);
        factory = vm.addr(3);
        retailer = vm.addr(4);
        consumer = vm.addr(5);
        unapprovedUser = vm.addr(6);

        vm.startPrank(admin);
        supplyChain = new SupplyChain();
        vm.stopPrank();
    }

    // =========================================================================
    //                       USER MANAGEMENT TESTS
    // =========================================================================

    function testUserRegistration() public {
        vm.startPrank(producer);
        supplyChain.requestUserRole("Producer");
        SupplyChain.User memory userInfo = supplyChain.getUserInfo(producer);
        assertEq(userInfo.userAddress, producer);
        assertEq(uint(userInfo.role), uint(SupplyChain.UserRole.Producer));
        assertEq(uint(userInfo.status), uint(SupplyChain.UserStatus.Pending));
        vm.stopPrank();
    }

    function testAdminApproveAndRejectUser() public {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");

        vm.startPrank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        SupplyChain.User memory userInfo = supplyChain.getUserInfo(producer);
        assertEq(uint(userInfo.status), uint(SupplyChain.UserStatus.Approved));

        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Rejected);
        userInfo = supplyChain.getUserInfo(producer);
        assertEq(uint(userInfo.status), uint(SupplyChain.UserStatus.Rejected));
        vm.stopPrank();
    }

    function testOnlyAdminCanChangeStatus() public {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");

        vm.startPrank(factory);
        vm.expectRevert("Only admin can call this function");
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        vm.stopPrank();
    }
    
    function testGetUserInfo() public {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");
        SupplyChain.User memory user = supplyChain.getUserInfo(producer);
        assertEq(user.userAddress, producer);
    }

    function testIsAdmin() public view {
        assertTrue(supplyChain.isAdmin(admin));
        assertFalse(supplyChain.isAdmin(producer));
    }

    // =========================================================================
    //                       TOKEN MANAGEMENT TESTS
    // =========================================================================

    function testUnapprovedUserCannotCreateToken() public {
        vm.prank(unapprovedUser);
        supplyChain.requestUserRole("Producer");
        
        vm.startPrank(unapprovedUser);
        vm.expectRevert("User not approved");
        supplyChain.createToken("Wheat", 100, "Organic", 0);
        vm.stopPrank();
    }

    function testCreateTokenByProducer() public {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");
        vm.prank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);

        vm.prank(producer);
        supplyChain.createToken("Wheat", 100, "Organic", 0);
        
        (uint id, string memory name, , , , ,) = supplyChain.getToken(1);
        assertEq(id, 1);
        assertEq(name, "Wheat");
        assertEq(supplyChain.getTokenBalance(1, producer), 100);
    }

    function testCreateTokenByFactoryWithParent() public {
        // Approve producer and factory
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");
        vm.prank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);

        vm.prank(factory);
        supplyChain.requestUserRole("Factory");
        vm.prank(admin);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);

        // Producer creates token
        vm.prank(producer);
        supplyChain.createToken("Wheat", 100, "Organic", 0); // Token ID 1

        // Factory creates token with parent
        vm.prank(factory);
        supplyChain.createToken("Flour", 50, "Processed", 1); // Token ID 2

        (uint id, , , , uint parentId, ,) = supplyChain.getToken(2);
        assertEq(id, 2);
        assertEq(parentId, 1);
    }

    function testGetUserTokens() public {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");
        vm.prank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        
        vm.startPrank(producer);
        supplyChain.createToken("Token1", 10, "", 0);
        supplyChain.createToken("Token2", 20, "", 0);

        uint[] memory tokens = supplyChain.getUserTokens(producer);
        vm.stopPrank();

        assertEq(tokens.length, 2);
        assertEq(tokens[0], 1);
        assertEq(tokens[1], 2);
    }

    // =========================================================================
    //                     TRANSFER MANAGEMENT TESTS
    // =========================================================================

    function testTransferFromProducerToFactory() public {
        // Setup users
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");
        vm.prank(factory);
        supplyChain.requestUserRole("Factory");
        vm.startPrank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);
        vm.stopPrank();

        // Producer creates token
        vm.prank(producer);
        supplyChain.createToken("Wheat", 100, "", 0);

        // Producer initiates transfer
        vm.prank(producer);
        supplyChain.transfer(factory, 1, 50);

        SupplyChain.Transfer memory t = supplyChain.getTransfer(0);
        assertEq(uint(t.status), uint(SupplyChain.TransferStatus.Pending));

        // Factory accepts
        vm.prank(factory);
        supplyChain.acceptTransfer(0);

        assertEq(supplyChain.getTokenBalance(1, producer), 50);
        assertEq(supplyChain.getTokenBalance(1, factory), 50);
        t = supplyChain.getTransfer(0);
        assertEq(uint(t.status), uint(SupplyChain.TransferStatus.Accepted));
    }

    function testRejectTransfer() public {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");
        vm.prank(factory);
        supplyChain.requestUserRole("Factory");
        vm.startPrank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);
        vm.stopPrank();

        vm.prank(producer);
        supplyChain.createToken("Wheat", 100, "", 0);
        vm.prank(producer);
        supplyChain.transfer(factory, 1, 50);

        vm.prank(factory);
        supplyChain.rejectTransfer(0);

        assertEq(supplyChain.getTokenBalance(1, producer), 100);
        assertEq(supplyChain.getTokenBalance(1, factory), 0);
        SupplyChain.Transfer memory t = supplyChain.getTransfer(0);
        assertEq(uint(t.status), uint(SupplyChain.TransferStatus.Rejected));
    }

    function testTransferInsufficientBalance() public {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");
        vm.prank(factory);
        supplyChain.requestUserRole("Factory");
        vm.startPrank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);
        vm.stopPrank();

        vm.prank(producer);
        supplyChain.createToken("Wheat", 100, "", 0);

        vm.prank(producer);
        vm.expectRevert("Insufficient balance");
        supplyChain.transfer(factory, 1, 101);
    }

    function testInvalidRoleTransfer() public {
        // Setup users
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");
        vm.prank(retailer);
        supplyChain.requestUserRole("Retailer");
        vm.startPrank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(retailer, SupplyChain.UserStatus.Approved);
        vm.stopPrank();
        
        vm.prank(producer);
        supplyChain.createToken("Wheat", 100, "", 0);

        vm.prank(producer);
        vm.expectRevert("Producer can only transfer to Factory");
        supplyChain.transfer(retailer, 1, 50);
    }

    function testConsumerCannotTransfer() public {
        // 1. Setup participants
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");
        vm.prank(retailer);
        supplyChain.requestUserRole("Retailer");
        vm.prank(consumer);
        supplyChain.requestUserRole("Consumer");
        vm.prank(factory);
        supplyChain.requestUserRole("Factory");

        vm.startPrank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(retailer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(consumer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);
        vm.stopPrank();

        // 2. A real producer creates a token and gets it to the Retailer
        vm.prank(producer);
        supplyChain.createToken("Final Product", 50, "", 0); // Token ID 1

        vm.prank(producer);
        supplyChain.transfer(factory, 1, 20); // Producer -> Factory
        vm.prank(factory);
        supplyChain.acceptTransfer(0);

        vm.prank(factory);
        supplyChain.transfer(retailer, 1, 15); // Factory -> Retailer
        vm.prank(retailer);
        supplyChain.acceptTransfer(1);
        
        // 3. Retailer transfers the token to the Consumer
        vm.prank(retailer);
        supplyChain.transfer(consumer, 1, 10); // Retailer -> Consumer
        vm.prank(consumer);
        supplyChain.acceptTransfer(2);
        
        // 4. Consumer now has tokens and attempts to transfer them
        assertEq(supplyChain.getTokenBalance(1, consumer), 10);
        vm.startPrank(consumer);
        vm.expectRevert("This role cannot transfer tokens");
        supplyChain.transfer(factory, 1, 5); // Should fail here
        vm.stopPrank();
    }

    // =========================================================================
    //                             EVENTS TESTS
    // =========================================================================

    function testEvents() public {
        vm.prank(producer);
        vm.expectEmit(true, true, true, true);
        emit SupplyChain.UserRoleRequested(1, producer, SupplyChain.UserRole.Producer);
        supplyChain.requestUserRole("Producer");

        vm.prank(admin);
        vm.expectEmit(true, true, true, true);
        emit SupplyChain.UserStatusChanged(1, producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);

        vm.prank(producer);
        vm.expectEmit(true, true, false, true);
        emit SupplyChain.TokenCreated(1, "Wheat", 100, producer);
        supplyChain.createToken("Wheat", 100, "", 0);
        
        // Setup for transfer
        vm.prank(factory);
        supplyChain.requestUserRole("Factory");
        vm.prank(admin);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);

        // Test TransferRequested event
        vm.prank(producer);
        vm.expectEmit(true, true, true, true);
        emit SupplyChain.TransferRequested(0, 1, 50, producer, factory);
        supplyChain.transfer(factory, 1, 50);
    }

    // =========================================================================
    //                       COMPLETE FLOW TEST
    // =========================================================================

    function testCompleteSupplyChainFlow() public {
        // 1. Admin approves all actors
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");
        vm.prank(factory);
        supplyChain.requestUserRole("Factory");
        vm.prank(retailer);
        supplyChain.requestUserRole("Retailer");
        vm.prank(consumer);
        supplyChain.requestUserRole("Consumer");

        vm.startPrank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(retailer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(consumer, SupplyChain.UserStatus.Approved);
        vm.stopPrank();

        // 2. Producer creates Token A
        vm.prank(producer);
        supplyChain.createToken("Wheat", 1000, "Organic", 0); // Token ID 1

        // 3. Producer transfers Token A to Factory
        vm.prank(producer);
        supplyChain.transfer(factory, 1, 500);
        vm.prank(factory);
        supplyChain.acceptTransfer(0);

        // 4. Factory creates Token B from Token A
        vm.prank(factory);
        supplyChain.createToken("Flour", 250, "Processed", 1); // Token ID 2

        // 5. Factory transfers Token B to Retailer
        vm.prank(factory);
        supplyChain.transfer(retailer, 2, 100);
        vm.prank(retailer);
        supplyChain.acceptTransfer(1);

        // 6. Retailer creates Token C from Token B
        vm.prank(retailer);
        supplyChain.createToken("Bread", 50, "Packaged", 2); // Token ID 3

        // 7. Retailer transfers Token C to Consumer
        vm.prank(retailer);
        supplyChain.transfer(consumer, 3, 20);
        vm.prank(consumer);
        supplyChain.acceptTransfer(2);

        // 8. Verify final balances
        assertEq(supplyChain.getTokenBalance(1, producer), 500);
        assertEq(supplyChain.getTokenBalance(1, factory), 500);
        assertEq(supplyChain.getTokenBalance(2, factory), 150);
        assertEq(supplyChain.getTokenBalance(2, retailer), 100);
        assertEq(supplyChain.getTokenBalance(3, retailer), 30);
        assertEq(supplyChain.getTokenBalance(3, consumer), 20);
    }

    // =========================================================================
    //                       EDGE CASE TESTS
    // =========================================================================

    function _setupApprovedProducerAndFactory() internal {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");
        vm.prank(factory);
        supplyChain.requestUserRole("Factory");
        vm.startPrank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);
        vm.stopPrank();
        vm.prank(producer);
        supplyChain.createToken("Wheat", 100, "", 0);
    }

    function testTransferZeroAmount() public {
        _setupApprovedProducerAndFactory();
        vm.prank(producer);
        vm.expectRevert("Amount must be greater than 0");
        supplyChain.transfer(factory, 1, 0);
    }

    function testTransferToSameAddress() public {
        _setupApprovedProducerAndFactory();
        vm.prank(producer);
        vm.expectRevert("Cannot transfer to yourself");
        supplyChain.transfer(producer, 1, 50);
    }

    function testTransferNonExistentToken() public {
        _setupApprovedProducerAndFactory();
        vm.prank(producer);
        vm.expectRevert(); // No specific message, but should fail on balance check
        supplyChain.transfer(factory, 99, 50);
    }

    function testAcceptNonExistentTransfer() public {
        _setupApprovedProducerAndFactory();
        vm.prank(factory);
        vm.expectRevert(); // Reverts because the transfer 'to' is address(0) for a non-existent transfer
        supplyChain.acceptTransfer(99);
    }

    function testDoubleAcceptTransfer() public {
        _setupApprovedProducerAndFactory();
        vm.prank(producer);
        supplyChain.transfer(factory, 1, 50);

        vm.prank(factory);
        supplyChain.acceptTransfer(0);

        vm.prank(factory);
        vm.expectRevert("Transfer not pending");
        supplyChain.acceptTransfer(0);
    }

    function testTransferAfterRejection() public {
        _setupApprovedProducerAndFactory();
        vm.prank(producer);
        supplyChain.transfer(factory, 1, 50);

        vm.prank(factory);
        supplyChain.rejectTransfer(0);

        vm.prank(factory);
        vm.expectRevert("Transfer not pending");
        supplyChain.acceptTransfer(0);
    }

    function testUnapprovedUserCannotTransfer() public {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer");
        vm.prank(factory);
        supplyChain.requestUserRole("Factory");
        vm.prank(admin);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);
        // Producer is NOT approved

        vm.prank(producer);
        vm.expectRevert("User not approved");
        supplyChain.transfer(factory, 1, 10);
    }
}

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
        supplyChain.requestUserRole("Producer Bob", "Producer");
        SupplyChain.User memory userInfo = supplyChain.getUserInfo(producer);
        assertEq(userInfo.userAddress, producer);
        assertEq(uint(userInfo.role), uint(SupplyChain.UserRole.Producer));
        assertEq(uint(userInfo.status), uint(SupplyChain.UserStatus.Pending));
        vm.stopPrank();
    }

    function testAdminApproveAndRejectUser() public {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer Bob", "Producer");

        vm.prank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        SupplyChain.User memory userInfo = supplyChain.getUserInfo(producer);
        assertEq(uint(userInfo.status), uint(SupplyChain.UserStatus.Approved));

        vm.prank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Rejected);
        userInfo = supplyChain.getUserInfo(producer);
        assertEq(uint(userInfo.status), uint(SupplyChain.UserStatus.Rejected));
    }

    function testOnlyAdminCanChangeStatus() public {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer Bob", "Producer");

        vm.startPrank(factory);
        vm.expectRevert("Only admin can call this function");
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        vm.stopPrank();
    }
    
    function testGetUserInfo() public {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer Bob", "Producer");
        SupplyChain.User memory user = supplyChain.getUserInfo(producer);
        assertEq(user.name, "Producer Bob");
    }

    function testIsAdmin() public {
        assertTrue(supplyChain.isAdmin(admin));
        assertFalse(supplyChain.isAdmin(producer));
    }

    // =========================================================================
    //                       TOKEN MANAGEMENT TESTS
    // =========================================================================

    function testUnapprovedUserCannotCreateToken() public {
        vm.prank(unapprovedUser);
        supplyChain.requestUserRole("Unapproved", "Producer");
        
        vm.startPrank(unapprovedUser);
        vm.expectRevert("User not approved");
        supplyChain.createToken("Wheat", 100, "Organic", 0);
        vm.stopPrank();
    }

    function testCreateTokenByProducer() public {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer", "Producer");
        vm.prank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);

        vm.prank(producer);
        supplyChain.createToken("Wheat", 100, "Organic", 0);
        
        (uint id, string memory name, , , , ) = supplyChain.getToken(1);
        assertEq(id, 1);
        assertEq(name, "Wheat");
        assertEq(supplyChain.getTokenBalance(1, producer), 100);
    }

    function testCreateTokenByFactoryWithParent() public {
        // Approve producer and factory
        vm.prank(producer);
        supplyChain.requestUserRole("Producer", "Producer");
        vm.prank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);

        vm.prank(factory);
        supplyChain.requestUserRole("Factory", "Factory");
        vm.prank(admin);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);

        // Producer creates token
        vm.prank(producer);
        supplyChain.createToken("Wheat", 100, "Organic", 0); // Token ID 1

        // Factory creates token with parent
        vm.prank(factory);
        supplyChain.createToken("Flour", 50, "Processed", 1); // Token ID 2

        (uint id, , , , uint parentId, ) = supplyChain.getToken(2);
        assertEq(id, 2);
        assertEq(parentId, 1);
    }

    function testGetUserTokens() public {
        vm.prank(producer);
        supplyChain.requestUserRole("Producer", "Producer");
        vm.prank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        
        vm.prank(producer);
        supplyChain.createToken("Token1", 10, "", 0);
        supplyChain.createToken("Token2", 20, "", 0);

        uint[] memory tokens = supplyChain.getUserTokens(producer);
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
        supplyChain.requestUserRole("P", "Producer");
        vm.prank(factory);
        supplyChain.requestUserRole("F", "Factory");
        vm.prank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);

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
        supplyChain.requestUserRole("P", "Producer");
        vm.prank(factory);
        supplyChain.requestUserRole("F", "Factory");
        vm.prank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);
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
        supplyChain.requestUserRole("P", "Producer");
        vm.prank(factory);
        supplyChain.requestUserRole("F", "Factory");
        vm.prank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);
        vm.prank(producer);
        supplyChain.createToken("Wheat", 100, "", 0);

        vm.prank(producer);
        vm.expectRevert("Insufficient balance");
        supplyChain.transfer(factory, 1, 101);
    }

    function testInvalidRoleTransfer() public {
        // Setup users
        vm.prank(producer);
        supplyChain.requestUserRole("P", "Producer");
        vm.prank(retailer);
        supplyChain.requestUserRole("R", "Retailer");
        vm.prank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(retailer, SupplyChain.UserStatus.Approved);
        
        vm.prank(producer);
        supplyChain.createToken("Wheat", 100, "", 0);

        vm.prank(producer);
        vm.expectRevert("Producer can only transfer to Factory");
        supplyChain.transfer(retailer, 1, 50);
    }

    function testConsumerCannotTransfer() public {
        vm.prank(consumer);
        supplyChain.requestUserRole("C", "Consumer");
        vm.prank(admin);
        supplyChain.changeStatusUser(consumer, SupplyChain.UserStatus.Approved);

        vm.prank(consumer);
        vm.expectRevert("This role cannot transfer tokens");
        supplyChain.transfer(factory, 1, 10);
    }

    // =========================================================================
    //                             EVENTS TESTS
    // =========================================================================

    function testEvents() public {
        vm.prank(producer);
        vm.expectEmit(true, true, true, true);
        emit SupplyChain.UserRoleRequested(2, producer, "Producer", SupplyChain.UserRole.Producer);
        supplyChain.requestUserRole("Producer", "Producer");

        vm.prank(admin);
        vm.expectEmit(true, true, true, true);
        emit SupplyChain.UserStatusChanged(2, producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);

        vm.prank(producer);
        vm.expectEmit(true, true, false, true);
        emit SupplyChain.TokenCreated(1, "Wheat", 100, producer);
        supplyChain.createToken("Wheat", 100, "", 0);
        
        // Setup for transfer
        vm.prank(factory);
        supplyChain.requestUserRole("F", "Factory");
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
        supplyChain.requestUserRole("P", "Producer");
        vm.prank(factory);
        supplyChain.requestUserRole("F", "Factory");
        vm.prank(retailer);
        supplyChain.requestUserRole("R", "Retailer");
        vm.prank(consumer);
        supplyChain.requestUserRole("C", "Consumer");

        vm.prank(admin);
        supplyChain.changeStatusUser(producer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(factory, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(retailer, SupplyChain.UserStatus.Approved);
        supplyChain.changeStatusUser(consumer, SupplyChain.UserStatus.Approved);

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
}

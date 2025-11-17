// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script} from "forge-std/Script.sol";
import {SupplyChain} from "../src/SupplyChain.sol";

contract Deploy is Script {
    function run() external returns (address) {
        vm.startBroadcast();
        SupplyChain supplyChain = new SupplyChain();
        vm.stopBroadcast();
        return address(supplyChain);
    }
}

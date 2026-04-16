// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

contract Counter {
    address public immutable owner;
    uint256 private counter = 0;

    error NotOwner();
    error CounterUnderflow();

    event CounterChanged(uint256 newValue, address indexed actor);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) {
            revert NotOwner();
        }
        _;
    }

    function getCounter() public view returns (uint256) {
        return counter;
    }

    function incrementCounter() public {
        counter++;
        emit CounterChanged(counter, msg.sender);
    }

    function decrementCounter() public {
        if (counter == 0) {
            revert CounterUnderflow();
        }
        counter--;
        emit CounterChanged(counter, msg.sender);
    }

    function resetCounter() public onlyOwner {
        counter = 0;
        emit CounterChanged(counter, msg.sender);
    }
}
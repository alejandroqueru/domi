#![no_std]

use soroban_sdk::{contract, contractimpl};

#[contract]
pub struct LeaseContract;

#[contractimpl]
impl LeaseContract {}

#[cfg(test)]
mod tests;

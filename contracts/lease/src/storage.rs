use soroban_sdk::{contracttype, Address, BytesN, Env};

use crate::errors::Error;
use crate::types::{
    ClaimDecision, Currency, DepositOutcome, EvidenceRecord, LeaseRecord, PaymentRecord,
};

const DAY_IN_LEDGERS: u32 = 17_280;
const TTL_THRESHOLD: u32 = 60 * DAY_IN_LEDGERS;
const TTL_EXTEND_TO: u32 = 120 * DAY_IN_LEDGERS;

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Platform,
    Operator,
    Token(Currency),
    Lease(BytesN<16>),
    Deposit(BytesN<16>),
    Payment(BytesN<16>, u32),
    Evidence(BytesN<16>, BytesN<32>),
    Decision(BytesN<16>, BytesN<16>),
}

fn extend_instance(env: &Env) {
    env.storage()
        .instance()
        .extend_ttl(TTL_THRESHOLD, TTL_EXTEND_TO);
}

fn read_address(env: &Env, key: &DataKey) -> Result<Address, Error> {
    let address = env
        .storage()
        .instance()
        .get(key)
        .ok_or(Error::NotConfigured)?;

    extend_instance(env);

    Ok(address)
}

fn has(env: &Env, key: &DataKey) -> bool {
    env.storage().persistent().has(key)
}

fn read<T: soroban_sdk::TryFromVal<Env, soroban_sdk::Val>>(
    env: &Env,
    key: &DataKey,
    missing: Error,
) -> Result<T, Error> {
    let value = env.storage().persistent().get(key).ok_or(missing)?;

    env.storage()
        .persistent()
        .extend_ttl(key, TTL_THRESHOLD, TTL_EXTEND_TO);

    Ok(value)
}

fn write<T: soroban_sdk::IntoVal<Env, soroban_sdk::Val>>(env: &Env, key: &DataKey, value: &T) {
    env.storage().persistent().set(key, value);
    env.storage()
        .persistent()
        .extend_ttl(key, TTL_THRESHOLD, TTL_EXTEND_TO);
}

pub struct Config {
    pub platform: Address,
    pub operator: Address,
    pub usdc: Address,
    pub xlm: Address,
}

pub fn write_config(env: &Env, config: &Config) {
    let instance = env.storage().instance();

    instance.set(&DataKey::Platform, &config.platform);
    instance.set(&DataKey::Operator, &config.operator);
    instance.set(&DataKey::Token(Currency::Usdc), &config.usdc);
    instance.set(&DataKey::Token(Currency::Xlm), &config.xlm);

    extend_instance(env);
}

pub fn platform(env: &Env) -> Result<Address, Error> {
    read_address(env, &DataKey::Platform)
}

pub fn operator(env: &Env) -> Result<Address, Error> {
    read_address(env, &DataKey::Operator)
}

pub fn token(env: &Env, currency: Currency) -> Result<Address, Error> {
    read_address(env, &DataKey::Token(currency))
}

pub fn has_deposit_outcome(env: &Env, lease_id: &BytesN<16>) -> bool {
    has(env, &DataKey::Deposit(lease_id.clone()))
}

pub fn deposit_outcome(env: &Env, lease_id: &BytesN<16>) -> Result<DepositOutcome, Error> {
    read(
        env,
        &DataKey::Deposit(lease_id.clone()),
        Error::DepositNotSettled,
    )
}

pub fn write_deposit_outcome(env: &Env, lease_id: &BytesN<16>, outcome: &DepositOutcome) {
    write(env, &DataKey::Deposit(lease_id.clone()), outcome);
}

pub fn has_lease(env: &Env, lease_id: &BytesN<16>) -> bool {
    has(env, &DataKey::Lease(lease_id.clone()))
}

pub fn lease(env: &Env, lease_id: &BytesN<16>) -> Result<LeaseRecord, Error> {
    read(env, &DataKey::Lease(lease_id.clone()), Error::LeaseNotFound)
}

pub fn write_lease(env: &Env, lease_id: &BytesN<16>, record: &LeaseRecord) {
    write(env, &DataKey::Lease(lease_id.clone()), record);
}

pub fn has_payment(env: &Env, lease_id: &BytesN<16>, month: u32) -> bool {
    has(env, &DataKey::Payment(lease_id.clone(), month))
}

pub fn payment(env: &Env, lease_id: &BytesN<16>, month: u32) -> Result<PaymentRecord, Error> {
    read(
        env,
        &DataKey::Payment(lease_id.clone(), month),
        Error::PaymentNotFound,
    )
}

pub fn write_payment(env: &Env, lease_id: &BytesN<16>, month: u32, record: &PaymentRecord) {
    write(env, &DataKey::Payment(lease_id.clone(), month), record);
}

pub fn has_evidence(env: &Env, lease_id: &BytesN<16>, hash: &BytesN<32>) -> bool {
    has(env, &DataKey::Evidence(lease_id.clone(), hash.clone()))
}

pub fn evidence(
    env: &Env,
    lease_id: &BytesN<16>,
    hash: &BytesN<32>,
) -> Result<EvidenceRecord, Error> {
    read(
        env,
        &DataKey::Evidence(lease_id.clone(), hash.clone()),
        Error::EvidenceNotFound,
    )
}

pub fn write_evidence(
    env: &Env,
    lease_id: &BytesN<16>,
    hash: &BytesN<32>,
    record: &EvidenceRecord,
) {
    write(
        env,
        &DataKey::Evidence(lease_id.clone(), hash.clone()),
        record,
    );
}

pub fn has_decision(env: &Env, lease_id: &BytesN<16>, claim_id: &BytesN<16>) -> bool {
    has(env, &DataKey::Decision(lease_id.clone(), claim_id.clone()))
}

pub fn decision(
    env: &Env,
    lease_id: &BytesN<16>,
    claim_id: &BytesN<16>,
) -> Result<ClaimDecision, Error> {
    read(
        env,
        &DataKey::Decision(lease_id.clone(), claim_id.clone()),
        Error::DecisionNotFound,
    )
}

pub fn write_decision(
    env: &Env,
    lease_id: &BytesN<16>,
    claim_id: &BytesN<16>,
    record: &ClaimDecision,
) {
    write(
        env,
        &DataKey::Decision(lease_id.clone(), claim_id.clone()),
        record,
    );
}

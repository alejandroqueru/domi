use soroban_sdk::{contractevent, Address, BytesN, Env};

use crate::types::{DepositOutcome, EvidenceKind, PaymentRecord};

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct LeaseProposed {
    #[topic]
    pub lease_id: BytesN<16>,
    pub landlord: Address,
    pub tenant: Address,
    pub rules_hash: BytesN<32>,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct LeaseAgreed {
    #[topic]
    pub lease_id: BytesN<16>,
    pub rules_hash: BytesN<32>,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct RentRecorded {
    #[topic]
    pub lease_id: BytesN<16>,
    #[topic]
    pub month: u32,
    pub payment: PaymentRecord,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct EvidenceRecorded {
    #[topic]
    pub lease_id: BytesN<16>,
    pub hash: BytesN<32>,
    pub kind: EvidenceKind,
    pub by: Address,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ClaimDecided {
    #[topic]
    pub lease_id: BytesN<16>,
    pub claim_id: BytesN<16>,
    pub reason_hash: BytesN<32>,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DepositSettled {
    #[topic]
    pub lease_id: BytesN<16>,
    pub escrow: Address,
    pub to_tenant: i128,
    pub to_landlord: i128,
}

pub fn lease_proposed(
    env: &Env,
    lease_id: &BytesN<16>,
    landlord: &Address,
    tenant: &Address,
    rules_hash: &BytesN<32>,
) {
    LeaseProposed {
        lease_id: lease_id.clone(),
        landlord: landlord.clone(),
        tenant: tenant.clone(),
        rules_hash: rules_hash.clone(),
    }
    .publish(env);
}

pub fn lease_agreed(env: &Env, lease_id: &BytesN<16>, rules_hash: &BytesN<32>) {
    LeaseAgreed {
        lease_id: lease_id.clone(),
        rules_hash: rules_hash.clone(),
    }
    .publish(env);
}

pub fn rent_recorded(env: &Env, lease_id: &BytesN<16>, month: u32, payment: &PaymentRecord) {
    RentRecorded {
        lease_id: lease_id.clone(),
        month,
        payment: payment.clone(),
    }
    .publish(env);
}

pub fn evidence_recorded(
    env: &Env,
    lease_id: &BytesN<16>,
    hash: &BytesN<32>,
    kind: EvidenceKind,
    by: &Address,
) {
    EvidenceRecorded {
        lease_id: lease_id.clone(),
        hash: hash.clone(),
        kind,
        by: by.clone(),
    }
    .publish(env);
}

pub fn claim_decided(
    env: &Env,
    lease_id: &BytesN<16>,
    claim_id: &BytesN<16>,
    reason_hash: &BytesN<32>,
) {
    ClaimDecided {
        lease_id: lease_id.clone(),
        claim_id: claim_id.clone(),
        reason_hash: reason_hash.clone(),
    }
    .publish(env);
}

pub fn deposit_settled(env: &Env, lease_id: &BytesN<16>, outcome: &DepositOutcome) {
    DepositSettled {
        lease_id: lease_id.clone(),
        escrow: outcome.escrow.clone(),
        to_tenant: outcome.to_tenant,
        to_landlord: outcome.to_landlord,
    }
    .publish(env);
}

#![no_std]

#[cfg(test)]
extern crate std;

mod calendar;
mod deposit;
mod errors;
mod events;
mod rent;
mod storage;
mod terms;
mod types;

use soroban_sdk::{contract, contractimpl, token::TokenClient, Address, BytesN, Env};

use crate::calendar::months_between;
use crate::errors::Error;
use crate::rent::{
    agreed_late_fee, count_payment, is_month_of_lease, on_time_deadline, payment_record,
    PaymentFacts,
};
use crate::types::{
    ClaimDecision, DepositOutcome, EvidenceKind, EvidenceRecord, LeaseRecord, LeaseState,
    LeaseTerms, PaymentRecord, PaymentSource, PaymentStats,
};

#[contract]
pub struct LeaseContract;

fn agreed_lease(env: &Env, lease_id: &BytesN<16>) -> Result<LeaseRecord, Error> {
    let record = storage::lease(env, lease_id)?;

    if record.state != LeaseState::Agreed {
        return Err(Error::NotAgreed);
    }

    Ok(record)
}

fn payable_lease(env: &Env, lease_id: &BytesN<16>, month: u32) -> Result<LeaseRecord, Error> {
    let record = agreed_lease(env, lease_id)?;

    if !is_month_of_lease(&record.terms, month) {
        return Err(Error::InvalidMonth);
    }

    if storage::has_payment(env, lease_id, month) {
        return Err(Error::AlreadyPaid);
    }

    Ok(record)
}

fn record_payment(
    env: &Env,
    lease_id: &BytesN<16>,
    month: u32,
    mut record: LeaseRecord,
    facts: PaymentFacts,
) -> Result<PaymentRecord, Error> {
    if facts.paid_at > env.ledger().timestamp() {
        return Err(Error::InvalidTimestamp);
    }

    let payment = payment_record(&record.terms, month, facts)?;

    count_payment(&mut record.stats, &payment)?;
    storage::write_payment(env, lease_id, month, &payment);
    storage::write_lease(env, lease_id, &record);
    events::rent_recorded(env, lease_id, month, &payment);

    Ok(payment)
}

#[contractimpl]
impl LeaseContract {
    pub fn __constructor(
        env: Env,
        platform: Address,
        operator: Address,
        usdc: Address,
        xlm: Address,
    ) {
        storage::write_config(
            &env,
            &storage::Config {
                platform,
                operator,
                usdc,
                xlm,
            },
        );
    }

    pub fn propose_lease(env: Env, lease_id: BytesN<16>, terms: LeaseTerms) -> Result<(), Error> {
        terms.landlord.require_auth();

        if storage::has_lease(&env, &lease_id) {
            return Err(Error::LeaseExists);
        }

        if !terms::are_valid(&terms) {
            return Err(Error::InvalidTerms);
        }

        let stats = PaymentStats {
            total_months: months_between(terms.first_month, terms.last_month),
            paid_months: 0,
            on_time_months: 0,
            in_app_months: 0,
            landlord_confirmed_months: 0,
            platform_decided_months: 0,
        };

        events::lease_proposed(
            &env,
            &lease_id,
            &terms.landlord,
            &terms.tenant,
            &terms.rules_hash,
        );
        storage::write_lease(
            &env,
            &lease_id,
            &LeaseRecord {
                terms,
                state: LeaseState::Proposed,
                agreed_at: None,
                stats,
            },
        );

        Ok(())
    }

    pub fn accept_lease(
        env: Env,
        lease_id: BytesN<16>,
        rules_hash: BytesN<32>,
    ) -> Result<(), Error> {
        let mut record = storage::lease(&env, &lease_id)?;

        record.terms.tenant.require_auth();

        if record.state != LeaseState::Proposed {
            return Err(Error::NotProposed);
        }

        if record.terms.rules_hash != rules_hash {
            return Err(Error::RulesMismatch);
        }

        record.state = LeaseState::Agreed;
        record.agreed_at = Some(env.ledger().timestamp());

        storage::write_lease(&env, &lease_id, &record);
        events::lease_agreed(&env, &lease_id, &rules_hash);

        Ok(())
    }

    pub fn pay_rent(env: Env, lease_id: BytesN<16>, month: u32) -> Result<PaymentRecord, Error> {
        let record = payable_lease(&env, &lease_id, month)?;

        record.terms.tenant.require_auth();

        let token = storage::token(&env, record.terms.currency)?;

        TokenClient::new(&env, &token).transfer(
            &record.terms.tenant,
            &record.terms.landlord,
            &record.terms.rent,
        );

        let facts = PaymentFacts {
            source: PaymentSource::App,
            paid_at: env.ledger().timestamp(),
            receipt_hash: None,
            reason_hash: None,
        };

        record_payment(&env, &lease_id, month, record, facts)
    }

    pub fn confirm_external_payment(
        env: Env,
        lease_id: BytesN<16>,
        month: u32,
        paid_at: u64,
        receipt_hash: BytesN<32>,
    ) -> Result<PaymentRecord, Error> {
        let record = payable_lease(&env, &lease_id, month)?;

        record.terms.landlord.require_auth();

        let facts = PaymentFacts {
            source: PaymentSource::Landlord,
            paid_at,
            receipt_hash: Some(receipt_hash),
            reason_hash: None,
        };

        record_payment(&env, &lease_id, month, record, facts)
    }

    pub fn record_payment_decision(
        env: Env,
        lease_id: BytesN<16>,
        month: u32,
        paid_at: u64,
        receipt_hash: BytesN<32>,
        reason_hash: BytesN<32>,
    ) -> Result<PaymentRecord, Error> {
        storage::platform(&env)?.require_auth();

        let record = payable_lease(&env, &lease_id, month)?;

        let facts = PaymentFacts {
            source: PaymentSource::Platform,
            paid_at,
            receipt_hash: Some(receipt_hash),
            reason_hash: Some(reason_hash),
        };

        record_payment(&env, &lease_id, month, record, facts)
    }

    pub fn record_claim_decision(
        env: Env,
        lease_id: BytesN<16>,
        claim_id: BytesN<16>,
        reason_hash: BytesN<32>,
    ) -> Result<(), Error> {
        storage::platform(&env)?.require_auth();

        agreed_lease(&env, &lease_id)?;

        if storage::has_decision(&env, &lease_id, &claim_id) {
            return Err(Error::DecisionExists);
        }

        let decision = ClaimDecision {
            reason_hash: reason_hash.clone(),
            decided_at: env.ledger().timestamp(),
        };

        storage::write_decision(&env, &lease_id, &claim_id, &decision);
        events::claim_decided(&env, &lease_id, &claim_id, &reason_hash);

        Ok(())
    }

    pub fn record_evidence(
        env: Env,
        lease_id: BytesN<16>,
        by: Address,
        kind: EvidenceKind,
        hash: BytesN<32>,
    ) -> Result<(), Error> {
        by.require_auth();

        let record = agreed_lease(&env, &lease_id)?;

        if by != record.terms.landlord && by != record.terms.tenant {
            return Err(Error::NotAParty);
        }

        if storage::has_evidence(&env, &lease_id, &hash) {
            return Err(Error::EvidenceExists);
        }

        let evidence = EvidenceRecord {
            kind,
            by: by.clone(),
            recorded_at: env.ledger().timestamp(),
        };

        storage::write_evidence(&env, &lease_id, &hash, &evidence);
        events::evidence_recorded(&env, &lease_id, &hash, kind, &by);

        Ok(())
    }

    pub fn record_deposit_outcome(
        env: Env,
        lease_id: BytesN<16>,
        escrow: Address,
        to_tenant: i128,
        to_landlord: i128,
    ) -> Result<(), Error> {
        storage::operator(&env)?.require_auth();

        let record = agreed_lease(&env, &lease_id)?;

        if storage::has_deposit_outcome(&env, &lease_id) {
            return Err(Error::DepositAlreadySettled);
        }

        if !deposit::is_valid_split(record.terms.deposit, to_tenant, to_landlord) {
            return Err(Error::InvalidOutcome);
        }

        let outcome = DepositOutcome {
            escrow,
            to_tenant,
            to_landlord,
            settled_at: env.ledger().timestamp(),
        };

        storage::write_deposit_outcome(&env, &lease_id, &outcome);
        events::deposit_settled(&env, &lease_id, &outcome);

        Ok(())
    }

    pub fn late_fee(env: Env, lease_id: BytesN<16>, month: u32) -> Result<i128, Error> {
        let record = agreed_lease(&env, &lease_id)?;

        if !is_month_of_lease(&record.terms, month) {
            return Err(Error::InvalidMonth);
        }

        if storage::has_payment(&env, &lease_id, month) {
            return Ok(storage::payment(&env, &lease_id, month)?.late_fee);
        }

        if env.ledger().timestamp() < on_time_deadline(&record.terms, month) {
            return Ok(0);
        }

        agreed_late_fee(&record.terms)
    }

    pub fn lease(env: Env, lease_id: BytesN<16>) -> Result<LeaseRecord, Error> {
        storage::lease(&env, &lease_id)
    }

    pub fn payment(env: Env, lease_id: BytesN<16>, month: u32) -> Result<PaymentRecord, Error> {
        storage::payment(&env, &lease_id, month)
    }

    pub fn evidence(
        env: Env,
        lease_id: BytesN<16>,
        hash: BytesN<32>,
    ) -> Result<EvidenceRecord, Error> {
        storage::evidence(&env, &lease_id, &hash)
    }

    pub fn deposit_outcome(env: Env, lease_id: BytesN<16>) -> Result<DepositOutcome, Error> {
        storage::deposit_outcome(&env, &lease_id)
    }

    pub fn claim_decision(
        env: Env,
        lease_id: BytesN<16>,
        claim_id: BytesN<16>,
    ) -> Result<ClaimDecision, Error> {
        storage::decision(&env, &lease_id, &claim_id)
    }
}

#[cfg(test)]
mod tests;

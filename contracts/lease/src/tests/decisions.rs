use soroban_sdk::{testutils::Events as _, BytesN, Event as _};

use super::setup::{agreed, at, proof, DAY, JAN_1_2027};
use crate::errors::Error;
use crate::events::ClaimDecided;
use crate::types::PaymentSource;

fn claim_id(s: &super::setup::Setup) -> BytesN<16> {
    BytesN::from_array(&s.env, &[5; 16])
}

#[test]
fn the_platform_records_an_external_payment_the_landlord_did_not_confirm() {
    let s = agreed();
    at(&s, JAN_1_2027 + 20 * DAY);

    let payment = s.client.record_payment_decision(
        &s.lease_id,
        &202_701,
        &(JAN_1_2027 + 2 * DAY),
        &proof(&s.env, 3),
        &proof(&s.env, 4),
    );

    assert_eq!(payment.source, PaymentSource::Platform);
    assert_eq!(payment.receipt_hash, Some(proof(&s.env, 3)));
    assert_eq!(payment.reason_hash, Some(proof(&s.env, 4)));
    assert!(payment.on_time);
}

#[test]
fn a_payment_decision_requires_the_platform_signature() {
    let s = agreed();

    s.client.record_payment_decision(
        &s.lease_id,
        &202_701,
        &JAN_1_2027,
        &proof(&s.env, 3),
        &proof(&s.env, 4),
    );

    assert_eq!(s.env.auths()[0].0, s.platform);
}

#[test]
fn the_platform_cannot_record_a_month_that_is_already_paid() {
    let s = agreed();
    s.client.pay_rent(&s.lease_id, &202_701);

    let result = s.client.try_record_payment_decision(
        &s.lease_id,
        &202_701,
        &JAN_1_2027,
        &proof(&s.env, 3),
        &proof(&s.env, 4),
    );

    assert_eq!(result, Err(Ok(Error::AlreadyPaid)));
}

#[test]
fn the_platform_records_a_claim_decision_with_its_reason() {
    let s = agreed();

    s.client
        .record_claim_decision(&s.lease_id, &claim_id(&s), &proof(&s.env, 6));

    let decision = s.client.claim_decision(&s.lease_id, &claim_id(&s));
    assert_eq!(decision.reason_hash, proof(&s.env, 6));
    assert_eq!(decision.decided_at, JAN_1_2027);
}

#[test]
fn a_claim_decision_requires_the_platform_signature() {
    let s = agreed();

    s.client
        .record_claim_decision(&s.lease_id, &claim_id(&s), &proof(&s.env, 6));

    assert_eq!(s.env.auths()[0].0, s.platform);
}

#[test]
fn a_claim_decision_publishes_an_event() {
    let s = agreed();

    s.client
        .record_claim_decision(&s.lease_id, &claim_id(&s), &proof(&s.env, 6));

    let expected = ClaimDecided {
        lease_id: s.lease_id.clone(),
        claim_id: claim_id(&s),
        reason_hash: proof(&s.env, 6),
    };
    assert_eq!(
        s.env.events().all(),
        std::vec![expected.to_xdr(&s.env, &s.contract_id)]
    );
}

#[test]
fn a_claim_decision_cannot_be_changed() {
    let s = agreed();
    s.client
        .record_claim_decision(&s.lease_id, &claim_id(&s), &proof(&s.env, 6));

    let result = s
        .client
        .try_record_claim_decision(&s.lease_id, &claim_id(&s), &proof(&s.env, 7));

    assert_eq!(result, Err(Ok(Error::DecisionExists)));
}

#[test]
fn an_unknown_claim_has_no_decision() {
    let s = agreed();

    assert_eq!(
        s.client.try_claim_decision(&s.lease_id, &claim_id(&s)),
        Err(Ok(Error::DecisionNotFound))
    );
}

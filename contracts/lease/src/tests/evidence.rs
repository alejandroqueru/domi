use soroban_sdk::{testutils::Address as _, testutils::Events as _, Address, Event as _};

use super::setup::{agreed, proof, setup, terms, JAN_1_2027};
use crate::errors::Error;
use crate::events::EvidenceRecorded;
use crate::types::EvidenceKind;

#[test]
fn a_party_records_the_hash_of_their_evidence() {
    let s = agreed();

    s.client.record_evidence(
        &s.lease_id,
        &s.landlord,
        &EvidenceKind::InventoryIn,
        &proof(&s.env, 2),
    );

    let record = s.client.evidence(&s.lease_id, &proof(&s.env, 2));
    assert_eq!(record.by, s.landlord);
    assert_eq!(record.kind, EvidenceKind::InventoryIn);
    assert_eq!(record.recorded_at, JAN_1_2027);
}

#[test]
fn the_tenant_can_record_evidence_too() {
    let s = agreed();

    s.client.record_evidence(
        &s.lease_id,
        &s.tenant,
        &EvidenceKind::Claim,
        &proof(&s.env, 2),
    );

    assert_eq!(
        s.client.evidence(&s.lease_id, &proof(&s.env, 2)).by,
        s.tenant
    );
}

#[test]
fn recording_evidence_requires_the_signature_of_who_records_it() {
    let s = agreed();

    s.client.record_evidence(
        &s.lease_id,
        &s.tenant,
        &EvidenceKind::InventoryOut,
        &proof(&s.env, 2),
    );

    assert_eq!(s.env.auths()[0].0, s.tenant);
}

#[test]
fn recording_evidence_publishes_an_event() {
    let s = agreed();

    s.client.record_evidence(
        &s.lease_id,
        &s.tenant,
        &EvidenceKind::Claim,
        &proof(&s.env, 2),
    );

    let expected = EvidenceRecorded {
        lease_id: s.lease_id.clone(),
        hash: proof(&s.env, 2),
        kind: EvidenceKind::Claim,
        by: s.tenant.clone(),
    };
    assert_eq!(
        s.env.events().all(),
        std::vec![expected.to_xdr(&s.env, &s.contract_id)]
    );
}

#[test]
fn someone_outside_the_lease_cannot_record_evidence() {
    let s = agreed();
    let stranger = Address::generate(&s.env);

    let result = s.client.try_record_evidence(
        &s.lease_id,
        &stranger,
        &EvidenceKind::Claim,
        &proof(&s.env, 2),
    );

    assert_eq!(result, Err(Ok(Error::NotAParty)));
}

#[test]
fn the_same_evidence_cannot_be_recorded_twice() {
    let s = agreed();
    s.client.record_evidence(
        &s.lease_id,
        &s.tenant,
        &EvidenceKind::Claim,
        &proof(&s.env, 2),
    );

    let result = s.client.try_record_evidence(
        &s.lease_id,
        &s.landlord,
        &EvidenceKind::Claim,
        &proof(&s.env, 2),
    );

    assert_eq!(result, Err(Ok(Error::EvidenceExists)));
}

#[test]
fn evidence_cannot_be_recorded_before_both_parties_agree() {
    let s = setup();
    s.client.propose_lease(&s.lease_id, &terms(&s));

    let result = s.client.try_record_evidence(
        &s.lease_id,
        &s.landlord,
        &EvidenceKind::InventoryIn,
        &proof(&s.env, 2),
    );

    assert_eq!(result, Err(Ok(Error::NotAgreed)));
}

#[test]
fn unknown_evidence_is_not_found() {
    let s = agreed();

    assert_eq!(
        s.client.try_evidence(&s.lease_id, &proof(&s.env, 2)),
        Err(Ok(Error::EvidenceNotFound))
    );
}

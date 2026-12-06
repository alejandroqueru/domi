use soroban_sdk::{
    testutils::{AuthorizedFunction, Events as _},
    BytesN, Event as _, IntoVal, Symbol,
};

use super::setup::{agree, agreed, proof, rules_hash, setup, terms, JAN_1_2027};
use crate::errors::Error;
use crate::events::{LeaseAgreed, LeaseProposed};
use crate::types::{LateFee, LeaseState};

#[test]
fn the_landlord_proposes_the_lease() {
    let s = setup();
    let lease_terms = terms(&s);

    s.client.propose_lease(&s.lease_id, &lease_terms);

    let record = s.client.lease(&s.lease_id);
    assert_eq!(record.terms, lease_terms);
    assert_eq!(record.state, LeaseState::Proposed);
}

#[test]
fn proposing_requires_the_landlord_signature() {
    let s = setup();
    let lease_terms = terms(&s);

    s.client.propose_lease(&s.lease_id, &lease_terms);

    let auths = s.env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, s.landlord);
    assert_eq!(
        auths[0].1.function,
        AuthorizedFunction::Contract((
            s.contract_id.clone(),
            Symbol::new(&s.env, "propose_lease"),
            (s.lease_id.clone(), lease_terms).into_val(&s.env),
        ))
    );
}

#[test]
fn proposing_publishes_an_event() {
    let s = setup();

    s.client.propose_lease(&s.lease_id, &terms(&s));

    let expected = LeaseProposed {
        lease_id: s.lease_id.clone(),
        landlord: s.landlord.clone(),
        tenant: s.tenant.clone(),
        rules_hash: rules_hash(&s.env),
    };
    assert_eq!(
        s.env.events().all(),
        std::vec![expected.to_xdr(&s.env, &s.contract_id)]
    );
}

#[test]
fn a_lease_cannot_be_proposed_twice() {
    let s = setup();
    s.client.propose_lease(&s.lease_id, &terms(&s));

    let result = s.client.try_propose_lease(&s.lease_id, &terms(&s));

    assert_eq!(result, Err(Ok(Error::LeaseExists)));
}

#[test]
fn the_landlord_cannot_be_the_tenant() {
    let s = setup();
    let mut lease_terms = terms(&s);
    lease_terms.tenant = s.landlord.clone();

    assert_eq!(
        s.client.try_propose_lease(&s.lease_id, &lease_terms),
        Err(Ok(Error::InvalidTerms))
    );
}

#[test]
fn rejects_terms_outside_the_rules() {
    let s = setup();
    let base = terms(&s);
    let mut zero_rent = base.clone();
    zero_rent.rent = 0;
    let mut zero_deposit = base.clone();
    zero_deposit.deposit = 0;
    let mut bad_day = base.clone();
    bad_day.payment_day = 32;
    let mut bad_month = base.clone();
    bad_month.first_month = 202_713;
    let mut reversed = base.clone();
    reversed.last_month = 202_612;
    let mut no_review = base.clone();
    no_review.review_days = 0;
    let mut no_claim = base.clone();
    no_claim.claim_days = 0;
    let mut zero_fee = base.clone();
    zero_fee.late_fee = LateFee::Fixed(0);
    let mut huge_fee = base.clone();
    huge_fee.late_fee = LateFee::Percent(10_001);
    let mut grace_without_fee = base.clone();
    grace_without_fee.late_fee = LateFee::None;

    for invalid in [
        zero_rent,
        zero_deposit,
        bad_day,
        bad_month,
        reversed,
        no_review,
        no_claim,
        zero_fee,
        huge_fee,
        grace_without_fee,
    ] {
        assert_eq!(
            s.client.try_propose_lease(&s.lease_id, &invalid),
            Err(Ok(Error::InvalidTerms))
        );
    }
}

#[test]
fn the_tenant_accepts_the_same_rules_and_the_lease_is_agreed() {
    let s = setup();
    s.client.propose_lease(&s.lease_id, &terms(&s));

    s.client.accept_lease(&s.lease_id, &rules_hash(&s.env));

    let record = s.client.lease(&s.lease_id);
    assert_eq!(record.state, LeaseState::Agreed);
    assert_eq!(record.agreed_at, Some(JAN_1_2027));
}

#[test]
fn accepting_requires_the_tenant_signature() {
    let s = setup();
    s.client.propose_lease(&s.lease_id, &terms(&s));

    s.client.accept_lease(&s.lease_id, &rules_hash(&s.env));

    let auths = s.env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, s.tenant);
}

#[test]
fn accepting_publishes_an_event() {
    let s = setup();
    s.client.propose_lease(&s.lease_id, &terms(&s));

    s.client.accept_lease(&s.lease_id, &rules_hash(&s.env));

    let expected = LeaseAgreed {
        lease_id: s.lease_id.clone(),
        rules_hash: rules_hash(&s.env),
    };
    assert_eq!(
        s.env.events().all(),
        std::vec![expected.to_xdr(&s.env, &s.contract_id)]
    );
}

#[test]
fn the_tenant_cannot_accept_different_rules() {
    let s = setup();
    s.client.propose_lease(&s.lease_id, &terms(&s));

    let result = s.client.try_accept_lease(&s.lease_id, &proof(&s.env, 9));

    assert_eq!(result, Err(Ok(Error::RulesMismatch)));
}

#[test]
fn a_lease_cannot_be_accepted_twice() {
    let s = agreed();

    let result = s.client.try_accept_lease(&s.lease_id, &rules_hash(&s.env));

    assert_eq!(result, Err(Ok(Error::NotProposed)));
}

#[test]
fn an_unknown_lease_cannot_be_accepted_or_read() {
    let s = setup();
    let unknown = BytesN::from_array(&s.env, &[0; 16]);

    assert_eq!(
        s.client.try_accept_lease(&unknown, &rules_hash(&s.env)),
        Err(Ok(Error::LeaseNotFound))
    );
    assert_eq!(s.client.try_lease(&unknown), Err(Ok(Error::LeaseNotFound)));
}

#[test]
fn without_signatures_nothing_is_recorded() {
    let s = setup();
    let lease_terms = terms(&s);
    s.env.set_auths(&[]);

    assert!(s
        .client
        .try_propose_lease(&s.lease_id, &lease_terms)
        .is_err());
    assert_eq!(
        s.client.try_lease(&s.lease_id),
        Err(Ok(Error::LeaseNotFound))
    );
}

#[test]
fn the_same_parties_can_have_several_leases() {
    let s = setup();
    let other_id = BytesN::from_array(&s.env, &[8; 16]);
    agree(&s, &terms(&s));

    s.client.propose_lease(&other_id, &terms(&s));

    assert_eq!(s.client.lease(&other_id).state, LeaseState::Proposed);
}

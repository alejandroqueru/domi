use soroban_sdk::{testutils::Address as _, testutils::Events as _, Address, Event as _};

use super::setup::{agreed, at, setup, terms, DAY, JAN_1_2027, RENT};
use crate::errors::Error;
use crate::events::DepositSettled;
use crate::types::DepositOutcome;

const HALF: i128 = RENT / 2;

#[test]
fn the_operator_records_where_the_deposit_went() {
    let s = agreed();
    let escrow = Address::generate(&s.env);
    at(&s, JAN_1_2027 + 400 * DAY);

    s.client
        .record_deposit_outcome(&s.lease_id, &escrow, &HALF, &(RENT - HALF));

    assert_eq!(
        s.client.deposit_outcome(&s.lease_id),
        DepositOutcome {
            escrow,
            to_tenant: HALF,
            to_landlord: RENT - HALF,
            settled_at: JAN_1_2027 + 400 * DAY,
        }
    );
}

#[test]
fn a_deposit_outcome_requires_the_operator_signature() {
    let s = agreed();

    s.client
        .record_deposit_outcome(&s.lease_id, &Address::generate(&s.env), &RENT, &0);

    assert_eq!(s.env.auths()[0].0, s.operator);
}

#[test]
fn a_deposit_outcome_is_recorded_once() {
    let s = agreed();
    let escrow = Address::generate(&s.env);
    s.client
        .record_deposit_outcome(&s.lease_id, &escrow, &RENT, &0);

    let result = s
        .client
        .try_record_deposit_outcome(&s.lease_id, &escrow, &0, &RENT);

    assert_eq!(result, Err(Ok(Error::DepositAlreadySettled)));
}

#[test]
fn a_deposit_outcome_cannot_exceed_the_deposit() {
    let s = agreed();

    let result =
        s.client
            .try_record_deposit_outcome(&s.lease_id, &Address::generate(&s.env), &RENT, &1);

    assert_eq!(result, Err(Ok(Error::InvalidOutcome)));
}

#[test]
fn a_deposit_outcome_rejects_negative_or_empty_amounts() {
    let s = agreed();
    let escrow = Address::generate(&s.env);

    assert_eq!(
        s.client
            .try_record_deposit_outcome(&s.lease_id, &escrow, &-1, &RENT),
        Err(Ok(Error::InvalidOutcome))
    );
    assert_eq!(
        s.client
            .try_record_deposit_outcome(&s.lease_id, &escrow, &0, &0),
        Err(Ok(Error::InvalidOutcome))
    );
}

#[test]
fn a_deposit_outcome_needs_an_agreed_lease() {
    let s = setup();
    s.client.propose_lease(&s.lease_id, &terms(&s));

    let result =
        s.client
            .try_record_deposit_outcome(&s.lease_id, &Address::generate(&s.env), &RENT, &0);

    assert_eq!(result, Err(Ok(Error::NotAgreed)));
}

#[test]
fn a_missing_deposit_outcome_is_reported() {
    let s = agreed();

    assert_eq!(
        s.client.try_deposit_outcome(&s.lease_id),
        Err(Ok(Error::DepositNotSettled))
    );
}

#[test]
fn recording_a_deposit_outcome_publishes_an_event() {
    let s = agreed();
    let escrow = Address::generate(&s.env);

    s.client
        .record_deposit_outcome(&s.lease_id, &escrow, &RENT, &0);

    let expected = DepositSettled {
        lease_id: s.lease_id.clone(),
        escrow,
        to_tenant: RENT,
        to_landlord: 0,
    };
    assert_eq!(
        s.env.events().all(),
        std::vec![expected.to_xdr(&s.env, &s.contract_id)]
    );
}

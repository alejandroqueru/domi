use soroban_sdk::{testutils::Events as _, Event as _};

use super::setup::{agree, agreed, at, proof, setup, terms, DAY, JAN_1_2027, RENT, TENANT_BALANCE};
use crate::errors::Error;
use crate::events::RentRecorded;
use crate::types::{Currency, LateFee, PaymentSource};

const JAN_5_2027: u64 = JAN_1_2027 + 4 * DAY;
const JAN_ON_TIME_DEADLINE: u64 = JAN_5_2027 + 4 * DAY;
const FEB_28_2027: u64 = JAN_1_2027 + 58 * DAY;
const FIVE_PERCENT_OF_RENT: i128 = 225_000_000;

#[test]
fn the_tenant_pays_rent_in_the_app_straight_to_the_landlord() {
    let s = agreed();

    s.client.pay_rent(&s.lease_id, &202_701);

    assert_eq!(s.token.balance(&s.landlord), RENT);
    assert_eq!(s.token.balance(&s.tenant), TENANT_BALANCE - RENT);
}

#[test]
fn an_app_payment_before_the_deadline_is_on_time() {
    let s = agreed();

    let payment = s.client.pay_rent(&s.lease_id, &202_701);

    assert_eq!(payment.source, PaymentSource::App);
    assert_eq!(payment.amount, RENT);
    assert_eq!(payment.paid_at, JAN_1_2027);
    assert!(payment.on_time);
    assert_eq!(payment.late_fee, 0);
    assert_eq!(s.client.payment(&s.lease_id, &202_701), payment);
}

#[test]
fn the_last_second_of_the_grace_days_is_still_on_time() {
    let s = agreed();
    at(&s, JAN_ON_TIME_DEADLINE - 1);

    assert!(s.client.pay_rent(&s.lease_id, &202_701).on_time);
}

#[test]
fn a_payment_after_the_grace_days_is_late_and_owes_the_agreed_fee() {
    let s = agreed();
    at(&s, JAN_ON_TIME_DEADLINE);

    let payment = s.client.pay_rent(&s.lease_id, &202_701);

    assert!(!payment.on_time);
    assert_eq!(payment.late_fee, FIVE_PERCENT_OF_RENT);
}

#[test]
fn a_payment_day_past_the_end_of_the_month_falls_on_its_last_day() {
    let s = setup();
    let mut lease_terms = terms(&s);
    lease_terms.payment_day = 31;
    lease_terms.grace_days = 0;
    agree(&s, &lease_terms);
    at(&s, FEB_28_2027 + DAY - 1);

    assert!(s.client.pay_rent(&s.lease_id, &202_702).on_time);
}

#[test]
fn paying_requires_the_tenant_signature() {
    let s = agreed();

    s.client.pay_rent(&s.lease_id, &202_701);

    assert_eq!(s.env.auths()[0].0, s.tenant);
}

#[test]
fn paying_publishes_an_event() {
    let s = agreed();

    let payment = s.client.pay_rent(&s.lease_id, &202_701);

    let expected = RentRecorded {
        lease_id: s.lease_id.clone(),
        month: 202_701,
        payment,
    };
    assert!(s
        .env
        .events()
        .all()
        .filter_by_contract(&s.contract_id)
        .events()
        .contains(&expected.to_xdr(&s.env, &s.contract_id)));
}

#[test]
fn a_month_cannot_be_paid_twice() {
    let s = agreed();
    s.client.pay_rent(&s.lease_id, &202_701);

    assert_eq!(
        s.client.try_pay_rent(&s.lease_id, &202_701),
        Err(Ok(Error::AlreadyPaid))
    );
}

#[test]
fn only_months_of_the_lease_can_be_paid() {
    let s = agreed();

    for month in [202_612, 202_801, 202_713, 202_700] {
        assert_eq!(
            s.client.try_pay_rent(&s.lease_id, &month),
            Err(Ok(Error::InvalidMonth))
        );
    }
}

#[test]
fn rent_cannot_be_paid_before_both_parties_agree() {
    let s = setup();
    s.client.propose_lease(&s.lease_id, &terms(&s));

    assert_eq!(
        s.client.try_pay_rent(&s.lease_id, &202_701),
        Err(Ok(Error::NotAgreed))
    );
}

#[test]
fn a_lease_in_xlm_is_paid_in_xlm() {
    let s = setup();
    let mut lease_terms = terms(&s);
    lease_terms.currency = Currency::Xlm;
    agree(&s, &lease_terms);

    s.client.pay_rent(&s.lease_id, &202_701);

    assert_eq!(s.xlm.balance(&s.landlord), RENT);
    assert_eq!(s.token.balance(&s.landlord), 0);
}

#[test]
fn the_landlord_confirms_an_external_payment_with_its_receipt() {
    let s = agreed();
    at(&s, JAN_1_2027 + 10 * DAY);

    let payment =
        s.client
            .confirm_external_payment(&s.lease_id, &202_701, &JAN_5_2027, &proof(&s.env, 3));

    assert_eq!(payment.source, PaymentSource::Landlord);
    assert_eq!(payment.paid_at, JAN_5_2027);
    assert!(payment.on_time);
    assert_eq!(payment.receipt_hash, Some(proof(&s.env, 3)));
    assert_eq!(s.token.balance(&s.landlord), 0);
}

#[test]
fn confirming_requires_the_landlord_signature() {
    let s = agreed();

    s.client
        .confirm_external_payment(&s.lease_id, &202_701, &JAN_1_2027, &proof(&s.env, 3));

    assert_eq!(s.env.auths()[0].0, s.landlord);
}

#[test]
fn a_late_external_payment_owes_the_agreed_fee() {
    let s = agreed();
    at(&s, JAN_1_2027 + 20 * DAY);

    let payment = s.client.confirm_external_payment(
        &s.lease_id,
        &202_701,
        &JAN_ON_TIME_DEADLINE,
        &proof(&s.env, 3),
    );

    assert_eq!(payment.late_fee, FIVE_PERCENT_OF_RENT);
}

#[test]
fn an_external_payment_cannot_be_dated_in_the_future() {
    let s = agreed();

    let result = s.client.try_confirm_external_payment(
        &s.lease_id,
        &202_701,
        &(JAN_1_2027 + 1),
        &proof(&s.env, 3),
    );

    assert_eq!(result, Err(Ok(Error::InvalidTimestamp)));
}

#[test]
fn a_month_paid_in_the_app_cannot_be_confirmed_again() {
    let s = agreed();
    s.client.pay_rent(&s.lease_id, &202_701);

    let result = s.client.try_confirm_external_payment(
        &s.lease_id,
        &202_701,
        &JAN_1_2027,
        &proof(&s.env, 3),
    );

    assert_eq!(result, Err(Ok(Error::AlreadyPaid)));
}

#[test]
fn an_unpaid_month_owes_nothing_before_the_deadline() {
    let s = agreed();
    at(&s, JAN_ON_TIME_DEADLINE - 1);

    assert_eq!(s.client.late_fee(&s.lease_id, &202_701), 0);
}

#[test]
fn an_unpaid_month_owes_the_fee_after_the_deadline() {
    let s = agreed();
    at(&s, JAN_ON_TIME_DEADLINE);

    assert_eq!(
        s.client.late_fee(&s.lease_id, &202_701),
        FIVE_PERCENT_OF_RENT
    );
}

#[test]
fn a_fixed_fee_is_charged_as_agreed() {
    let s = setup();
    let mut lease_terms = terms(&s);
    lease_terms.late_fee = LateFee::Fixed(100_000_000);
    agree(&s, &lease_terms);
    at(&s, JAN_ON_TIME_DEADLINE);

    assert_eq!(s.client.late_fee(&s.lease_id, &202_701), 100_000_000);
}

#[test]
fn without_a_late_fee_clause_nothing_is_owed() {
    let s = setup();
    let mut lease_terms = terms(&s);
    lease_terms.late_fee = LateFee::None;
    lease_terms.grace_days = 0;
    agree(&s, &lease_terms);
    at(&s, JAN_1_2027 + 40 * DAY);

    assert_eq!(s.client.late_fee(&s.lease_id, &202_701), 0);
}

#[test]
fn an_unpaid_month_has_no_payment_record() {
    let s = agreed();

    assert_eq!(
        s.client.try_payment(&s.lease_id, &202_701),
        Err(Ok(Error::PaymentNotFound))
    );
}

#[test]
fn the_history_counts_payments_by_origin_and_punctuality() {
    let s = agreed();
    s.client.pay_rent(&s.lease_id, &202_701);
    at(&s, JAN_1_2027 + 40 * DAY);
    s.client.confirm_external_payment(
        &s.lease_id,
        &202_702,
        &(JAN_1_2027 + 39 * DAY),
        &proof(&s.env, 3),
    );
    s.client.record_payment_decision(
        &s.lease_id,
        &202_703,
        &(JAN_1_2027 + 35 * DAY),
        &proof(&s.env, 4),
        &proof(&s.env, 5),
    );

    let stats = s.client.lease(&s.lease_id).stats;

    assert_eq!(stats.total_months, 12);
    assert_eq!(stats.paid_months, 3);
    assert_eq!(stats.on_time_months, 2);
    assert_eq!(stats.in_app_months, 1);
    assert_eq!(stats.landlord_confirmed_months, 1);
    assert_eq!(stats.platform_decided_months, 1);
}

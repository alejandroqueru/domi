use crate::calendar::is_valid_month;
use crate::types::{LateFee, LeaseTerms};

const FIRST_PAYMENT_DAY: u32 = 1;
const LAST_PAYMENT_DAY: u32 = 31;
const MAX_LATE_FEE_BASIS_POINTS: u32 = 10_000;

fn is_valid_late_fee(late_fee: &LateFee, grace_days: u32) -> bool {
    match late_fee {
        LateFee::None => grace_days == 0,
        LateFee::Fixed(amount) => *amount > 0,
        LateFee::Percent(basis_points) => (1..=MAX_LATE_FEE_BASIS_POINTS).contains(basis_points),
    }
}

pub fn are_valid(terms: &LeaseTerms) -> bool {
    terms.landlord != terms.tenant
        && terms.rent > 0
        && terms.deposit > 0
        && (FIRST_PAYMENT_DAY..=LAST_PAYMENT_DAY).contains(&terms.payment_day)
        && is_valid_month(terms.first_month)
        && is_valid_month(terms.last_month)
        && terms.first_month <= terms.last_month
        && terms.review_days > 0
        && terms.claim_days > 0
        && is_valid_late_fee(&terms.late_fee, terms.grace_days)
}

use super::setup::{DAY, JAN_1_2027};
use crate::calendar::{day_start, due_day, is_valid_month};

#[test]
fn counts_seconds_since_1970_for_a_date() {
    assert_eq!(day_start(2027, 1, 1), JAN_1_2027);
    assert_eq!(day_start(2028, 3, 1), JAN_1_2027 + 425 * DAY);
}

#[test]
fn keeps_the_payment_day_when_the_month_has_it() {
    assert_eq!(due_day(2027, 1, 31), 31);
}

#[test]
fn moves_the_payment_day_to_the_last_day_of_a_short_month() {
    assert_eq!(due_day(2027, 2, 31), 28);
    assert_eq!(due_day(2028, 2, 31), 29);
    assert_eq!(due_day(2027, 4, 31), 30);
}

#[test]
fn accepts_only_real_months() {
    assert!(is_valid_month(202_701));
    assert!(is_valid_month(202_712));
    assert!(!is_valid_month(202_700));
    assert!(!is_valid_month(202_713));
}

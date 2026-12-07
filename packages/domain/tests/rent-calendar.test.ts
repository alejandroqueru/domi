import { describe, expect, test } from "vitest";
import { chainMonth, leaseMonths, monthDueDate } from "../src/rent-calendar";

describe("leaseMonths", () => {
  test("lists every month from the start to the end of the lease", () => {
    expect(leaseMonths("2027-11-15", "2028-02-14")).toEqual(["2027-11", "2027-12", "2028-01", "2028-02"]);
  });

  test("returns one month for a lease inside a single month", () => {
    expect(leaseMonths("2027-03-01", "2027-03-31")).toEqual(["2027-03"]);
  });
});

describe("monthDueDate", () => {
  test("uses the payment day of the month", () => {
    expect(monthDueDate("2027-03", 5)).toEqual(new Date("2027-03-05T00:00:00Z"));
  });

  test("moves the payment day to the last day of a short month", () => {
    expect(monthDueDate("2027-02", 30)).toEqual(new Date("2027-02-28T00:00:00Z"));
  });
});

describe("chainMonth", () => {
  test("writes the month as the number Domi Lease expects", () => {
    expect(chainMonth("2027-03")).toBe(202703);
  });
});

import { hasPassed, leaseEnd } from "@domi/domain";
import type { Lease } from "../db/lease-store";
import type { AppDeps } from "../deps";
import { closeDeposit } from "../routes/leases/deposit-closing";
import { reviewDeadline } from "../routes/leases/review-deadline";
import { escalateHalfSignedSettlement } from "./escalate-settlement";

export type WorkerReport = {
  activated: number;
  finished: number;
  inClaim: number;
  refunded: number;
  awaitingSignatures: number;
  escalatedSettlements: number;
  escalatedClaims: number;
  failed: string[];
};

async function leasesIn(deps: AppDeps, statuses: Parameters<AppDeps["leases"]["listIdsInStatuses"]>[0]): Promise<Lease[]> {
  const ids = await deps.leases.listIdsInStatuses(statuses);
  const found = await Promise.all(ids.map((id) => deps.leases.findById(id)));

  return found.filter((lease): lease is Lease => lease !== null);
}

async function activateReviewedLeases(deps: AppDeps, report: WorkerReport): Promise<void> {
  for (const lease of await leasesIn(deps, ["en_revision_entrada"])) {
    const deadline = reviewDeadline(lease, deps.timeScale);

    if (!deadline || !hasPassed(deadline, deps.now()) || (await deps.claims.findOpenDelivery(lease.id))) {
      continue;
    }

    if (await deps.leases.markActive(lease.id)) {
      report.activated += 1;
    }
  }
}

async function finishEndedLeases(deps: AppDeps, report: WorkerReport): Promise<void> {
  for (const lease of await leasesIn(deps, ["activo"])) {
    if (hasPassed(leaseEnd(lease.endDate), deps.now()) && (await deps.leases.markFinished(lease.id))) {
      report.finished += 1;
    }
  }
}

async function closeFinishedDeposits(deps: AppDeps, report: WorkerReport): Promise<void> {
  for (const lease of await leasesIn(deps, ["finalizado", "en_reclamo"])) {
    try {
      const closing = await closeDeposit(deps, lease);

      if (closing.ok && closing.kind === "refund") {
        report.refunded += 1;
      }

      if (closing.ok && closing.kind === "split" && !closing.settlement.submittedAt) {
        report.awaitingSignatures += 1;
      }

      if (closing.ok && closing.kind === "split" && (await escalateHalfSignedSettlement(deps, lease, closing.settlement))) {
        report.escalatedSettlements += 1;
      }

      if (!closing.ok && closing.reason === "open_claims" && (await deps.leases.markInClaim(lease.id))) {
        report.inClaim += 1;
      }
    } catch (error) {
      console.error(`Closing the deposit of lease ${lease.id} failed`, error);
      report.failed.push(lease.id);
    }
  }
}

export async function runWorker(deps: AppDeps): Promise<WorkerReport> {
  const report: WorkerReport = { activated: 0, finished: 0, inClaim: 0, refunded: 0, awaitingSignatures: 0, escalatedSettlements: 0, escalatedClaims: 0, failed: [] };

  await activateReviewedLeases(deps, report);
  await finishEndedLeases(deps, report);
  report.escalatedClaims = await deps.claims.escalateUnanswered(deps.now(), deps.timeScale);
  await closeFinishedDeposits(deps, report);

  return report;
}

/** Waits and slow changes that all stop together when a scene ends. */
type Job = { left: number; total: number; step?: (t: number) => void; end?: () => void };

export class Clock {
  private jobs: Job[] = [];

  after(seconds: number, end: () => void): void {
    this.jobs.push({ left: seconds, total: seconds, end: end });
  }

  /** Calls step with 0 to 1, eased at both ends. */
  over(seconds: number, step: (t: number) => void, end?: () => void): void {
    step(0);
    this.jobs.push({ left: seconds, total: seconds, step: step, end: end });
  }

  tick(dt: number): void {
    for (const job of this.jobs.slice()) {
      if (this.jobs.indexOf(job) < 0) continue;
      job.left -= dt;
      const t = Math.min(1, 1 - job.left / job.total);
      if (job.step) job.step(t * t * (3 - 2 * t));
      if (job.left <= 0) {
        this.jobs.splice(this.jobs.indexOf(job), 1);
        if (job.end) job.end();
      }
    }
  }

  clear(): void {
    this.jobs = [];
  }
}

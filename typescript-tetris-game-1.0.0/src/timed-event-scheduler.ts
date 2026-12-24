export type TimedEvent = {
  id: string;
  intervalMs: number;
  enabled: () => boolean;
  onTrigger: () => void;
  warningMs?: number;
  onWarning?: (secondsLeft: number | null) => void;
};

export class TimedEventScheduler {
  private nextTimes = new Map<string, number>();

  constructor(private readonly events: TimedEvent[]) {
    this.reset();
  }

  reset(): void {
    this.nextTimes = new Map(
      this.events.map(({ id, intervalMs }) => [id, intervalMs]),
    );
  }

  resetEvent(id: string, elapsedMs: number): void {
    const event = this.events.find((candidate) => candidate.id === id);
    if (event) this.nextTimes.set(id, elapsedMs + event.intervalMs);
  }

  update(elapsedMs: number): void {
    this.events.forEach((event) => {
      if (!event.enabled()) {
        event.onWarning?.(null);
        return;
      }

      const nextAt = this.nextTimes.get(event.id)!;

      if (elapsedMs >= nextAt) {
        event.onWarning?.(null);
        event.onTrigger();
        this.nextTimes.set(event.id, elapsedMs + event.intervalMs);
        return;
      }

      if (event.warningMs && elapsedMs >= nextAt - event.warningMs) {
        event.onWarning?.(Math.ceil((nextAt - elapsedMs) / 1000));
      } else {
        event.onWarning?.(null);
      }
    });
  }
}

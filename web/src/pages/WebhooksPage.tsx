import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, unwrap, type WebhookEvent } from "../api/client";
import { queryKeys } from "../api/queries";
import { Button, Card, ErrorNotice, Loading, Mono, Notice, PageHeader, SelectField } from "../components/ui";
import { useI18n } from "../i18n";
import { formatDateTime, formatTime, shortId } from "../lib/format";
import styles from "./pages.module.css";

type Shown = "PENDING" | "RETRYING" | "DELIVERED" | "FAILED";

// The API has three states; a pending event that was already refused once is worth telling apart.
function shownStatus(event: WebhookEvent): Shown {
  return event.status === "PENDING" && event.attempts > 0 ? "RETRYING" : event.status;
}

function Event({ event }: { event: WebhookEvent }) {
  const { t, locale } = useI18n();
  const status = shownStatus(event);
  return (
    <li className={`${styles.event} ${styles[`event${status}`] ?? ""}`} data-testid="webhook-event" data-status={status}>
      <div className={styles.eventHead}>
        <Mono>{event.type}</Mono>
        <span className={`${styles.badge} ${styles[`badge${status}`] ?? ""}`}>{t.webhooks.status[status]}</span>
      </div>
      <dl className={styles.eventFacts}>
        <div>
          <dt>{t.webhooks.event}</dt>
          <dd>
            <Mono>{shortId(event.id)}</Mono> · {t.webhooks.transfer} <Mono>{shortId(event.transferId)}</Mono>
          </dd>
        </div>
        <div>
          <dt>{t.webhooks.created}</dt>
          <dd>{formatDateTime(event.createdAt, locale)}</dd>
        </div>
      </dl>
      <p data-testid="attempts">
        <strong>{t.webhooks.attempts(event.attempts)}</strong>
        {event.deliveredAt && ` · ${t.webhooks.deliveredAt(formatTime(event.deliveredAt, locale))}`}
        {event.nextAttemptAt && event.attempts > 0 && ` · ${t.webhooks.nextAttempt(formatTime(event.nextAttemptAt, locale))}`}
      </p>
      {event.lastError && (
        <p>
          {t.webhooks.lastError}: <Mono>{event.lastError}</Mono>
        </p>
      )}
      {event.receipt && (
        <p>
          {t.webhooks.accepted(event.receipt.firstAttempt)}
          {event.receipt.deliveries > 1 && ` ${t.webhooks.duplicates(event.receipt.deliveries - 1)}`}
        </p>
      )}
    </li>
  );
}

export function WebhooksPage() {
  const { t } = useI18n();
  const [failures, setFailures] = useState(1);

  const events = useQuery({
    queryKey: queryKeys.webhookEvents,
    queryFn: async () => (await unwrap(api.GET("/v1/webhook-events", { params: { query: { limit: 20 } } }))).events,
    refetchInterval: 1000,
  });

  const receiver = useMutation({
    mutationFn: (count: number) => unwrap(api.POST("/v1/webhook-receiver/failures", { body: { failures: count } })),
  });

  const waiting = events.data?.filter((event) => event.status === "PENDING").length ?? 0;

  return (
    <>
      <PageHeader title={t.webhooks.title} lead={t.webhooks.lead} />

      <Card>
        <h2>{t.webhooks.receiverTitle}</h2>
        <p className={styles.muted}>{t.webhooks.receiverLead}</p>
        <div className={styles.inline}>
          <SelectField
            label={t.webhooks.failures}
            name="failures"
            value={failures}
            onChange={(event) => setFailures(Number(event.target.value))}
          >
            {[1, 2, 3, 4, 5].map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </SelectField>
          <Button onClick={() => receiver.mutate(failures)} disabled={receiver.isPending}>
            {t.webhooks.arm}
          </Button>
          <Button variant="secondary" onClick={() => receiver.mutate(0)} disabled={receiver.isPending}>
            {t.webhooks.disarm}
          </Button>
        </div>
        <ErrorNotice error={receiver.error} />
        {receiver.data &&
          (receiver.data.failures > 0 ? (
            <Notice tone="warning">
              {t.webhooks.armed(receiver.data.failures)}
              {waiting > 0 && ` ${t.webhooks.pendingFirst(waiting)}`}
            </Notice>
          ) : (
            <Notice tone="success">{t.webhooks.disarmed}</Notice>
          ))}
      </Card>

      <div className={styles.sectionTitle}>
        <h2>{t.webhooks.eventsTitle}</h2>
        <span className={styles.muted}>{t.webhooks.live}</span>
      </div>
      {events.isPending && <Loading />}
      <ErrorNotice error={events.error} />
      {events.data &&
        (events.data.length === 0 ? (
          <p>{t.webhooks.empty}</p>
        ) : (
          <ul className={styles.events}>
            {events.data.map((event) => (
              <Event key={event.id} event={event} />
            ))}
          </ul>
        ))}
    </>
  );
}

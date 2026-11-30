import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { api, ApiError } from "../api/client";
import { queryKeys, useAccounts, useRecipients } from "../api/queries";
import { Button, Card, ErrorNotice, Loading, Mono, Notice, PageHeader, SelectField, TextField } from "../components/ui";
import { submitTransfer, type Attempt, type TransferInput } from "../features/transfer/submit";
import { useI18n } from "../i18n";
import type { Messages } from "../i18n/en";
import { messageForCode } from "../lib/errors";
import { formatMoney, parseAmount } from "../lib/money";
import styles from "./pages.module.css";

async function postTransfer(idempotencyKey: string, body: TransferInput): Promise<Attempt> {
  let result;
  try {
    result = await api.POST("/v1/transfers", { params: { header: { "idempotency-key": idempotencyKey } }, body });
  } catch {
    throw new ApiError(0, "network", null, null);
  }
  const { data, error, response } = result;
  return {
    status: response.status,
    replayed: response.headers.get("Idempotent-Replayed") === "true",
    transferId: data?.id ?? null,
    errorCode: data ? null : (error?.error.code ?? "unknown"),
  };
}

function attemptText(attempt: Attempt, t: Messages): string {
  if (attempt.transferId === null) {
    return `${t.transfer.refused(attempt.status)}. ${messageForCode(attempt.errorCode ?? "unknown", null, t)}`;
  }
  return attempt.replayed ? t.transfer.replayed : t.transfer.created;
}

export function TransferPage() {
  const { t, locale } = useI18n();
  const accounts = useAccounts();
  const recipients = useRecipients();
  const queryClient = useQueryClient();
  const twiceId = useId();

  const [chosenFrom, setChosenFrom] = useState("");
  const [toId, setToId] = useState("");
  const [amountText, setAmountText] = useState("");
  const [twice, setTwice] = useState(false);
  const [amountError, setAmountError] = useState<string | null>(null);

  const from = accounts.data?.find((account) => account.id === chosenFrom) ?? accounts.data?.[0];
  const ownDestinations = (accounts.data ?? []).filter((account) => account.id !== from?.id && account.currency === from?.currency);
  const otherDestinations = (recipients.data ?? []).filter((recipient) => recipient.currency === from?.currency);
  const destinationIds = [...ownDestinations.map((a) => a.id), ...otherDestinations.map((r) => r.accountId)];
  const to = destinationIds.includes(toId) ? toId : (otherDestinations[0]?.accountId ?? ownDestinations[0]?.id ?? "");

  const transfer = useMutation({
    mutationFn: (input: TransferInput) => submitTransfer(postTransfer, input, { twice, newKey: () => crypto.randomUUID() }),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.accounts }),
        queryClient.invalidateQueries({ queryKey: ["entries"] }),
        queryClient.invalidateQueries({ queryKey: queryKeys.webhookEvents }),
      ]),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const amount = parseAmount(amountText);
    if (amount === null) {
      setAmountError(t.transfer.amountInvalid);
      return;
    }
    setAmountError(null);
    if (!from || !to) {
      return;
    }
    transfer.mutate({ fromAccountId: from.id, toAccountId: to, amount });
  };

  if (accounts.isPending || recipients.isPending) {
    return (
      <>
        <PageHeader title={t.transfer.title} lead={t.transfer.lead} />
        <Loading />
      </>
    );
  }

  const result = transfer.data;

  return (
    <>
      <PageHeader title={t.transfer.title} lead={t.transfer.lead} />
      <ErrorNotice error={accounts.error ?? recipients.error} />
      {from && (
        <Card>
          <form className={styles.form} onSubmit={submit} noValidate>
            <SelectField label={t.transfer.from} name="from" value={from.id} onChange={(event) => setChosenFrom(event.target.value)}>
              {accounts.data?.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name} · {formatMoney(account.balance, account.currency, locale)}
                </option>
              ))}
            </SelectField>
            <SelectField
              label={t.transfer.to}
              name="to"
              value={to}
              onChange={(event) => setToId(event.target.value)}
              error={destinationIds.length === 0 ? t.transfer.noDestination : null}
            >
              {destinationIds.length === 0 && <option value="">{t.transfer.chooseAccount}</option>}
              {otherDestinations.length > 0 && (
                <optgroup label={t.transfer.others}>
                  {otherDestinations.map((recipient) => (
                    <option key={recipient.accountId} value={recipient.accountId}>
                      {recipient.ownerName} · {recipient.accountName}
                    </option>
                  ))}
                </optgroup>
              )}
              {ownDestinations.length > 0 && (
                <optgroup label={t.transfer.mine}>
                  {ownDestinations.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </SelectField>
            <TextField
              label={t.transfer.amount}
              name="amount"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              hint={t.transfer.amountHint(from.currency)}
              error={amountError}
              value={amountText}
              onChange={(event) => setAmountText(event.target.value)}
            />
            <div className={styles.checkbox}>
              <input
                id={twiceId}
                type="checkbox"
                checked={twice}
                onChange={(event) => setTwice(event.target.checked)}
                aria-describedby={`${twiceId}-hint`}
              />
              <label htmlFor={twiceId}>{t.transfer.twice}</label>
              <span className={styles.muted} id={`${twiceId}-hint`}>
                {t.transfer.twiceHint}
              </span>
            </div>
            <ErrorNotice error={transfer.error} />
            <Button type="submit" wide disabled={transfer.isPending || destinationIds.length === 0}>
              {transfer.isPending ? t.transfer.submitting : t.transfer.submit}
            </Button>
          </form>
        </Card>
      )}

      {result && (
        <Card>
          <h2>{t.transfer.resultTitle}</h2>
          <div className={styles.keyRow}>
            <span className={styles.muted}>{t.transfer.key}</span>
            <Mono>{result.idempotencyKey}</Mono>
          </div>
          <ol className={styles.attempts}>
            {result.attempts.map((attempt, index) => (
              <li
                key={index}
                data-testid="attempt"
                className={[
                  styles.attempt,
                  attempt.transferId === null ? styles.attemptRefused : !attempt.replayed && styles.attemptCreated,
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span className={styles.attemptTitle}>{t.transfer.request(index + 1)}</span>
                <span>{attemptText(attempt, t)}</span>
                {attempt.transferId && (
                  <span className={styles.muted}>
                    {t.transfer.transferId} <Mono>{attempt.transferId}</Mono>
                  </span>
                )}
              </li>
            ))}
          </ol>
          <Notice tone={result.transfersCreated === 1 ? "success" : "warning"}>
            <span className={styles.summary} data-testid="transfer-summary">
              {t.transfer.summary(result.attempts.length, result.transfersCreated)}
            </span>
          </Notice>
          <div className={styles.links}>
            <Link to={`/statement?account=${transfer.variables?.fromAccountId ?? ""}`}>{t.transfer.seeStatement}</Link>
            <Link to="/webhooks">{t.transfer.seeWebhooks}</Link>
          </div>
        </Card>
      )}
    </>
  );
}

import { useInfiniteQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { api, unwrap, type LedgerEntry } from "../api/client";
import { queryKeys, useAccounts } from "../api/queries";
import { Button, ErrorNotice, Loading, Mono, PageHeader, SelectField } from "../components/ui";
import { useI18n } from "../i18n";
import type { Messages } from "../i18n/en";
import { formatDateTime, shortId } from "../lib/format";
import { formatMoney } from "../lib/money";
import styles from "./pages.module.css";

function describe(entry: LedgerEntry, t: Messages): string {
  if (entry.counterparty.kind === "SYSTEM") {
    return t.statement.opening;
  }
  const { ownerName, name } = entry.counterparty;
  const who = ownerName ? `${ownerName} · ${name}` : name;
  return entry.amount.startsWith("-") ? t.statement.to(who) : t.statement.from(who);
}

function Entries({ accountId }: { accountId: string }) {
  const { t, locale } = useI18n();
  const entries = useInfiniteQuery({
    queryKey: queryKeys.entries(accountId),
    queryFn: ({ pageParam }) =>
      unwrap(
        api.GET("/v1/accounts/{id}/entries", {
          params: { path: { id: accountId }, query: { limit: 20, ...(pageParam ? { cursor: pageParam } : {}) } },
        }),
      ),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });

  if (entries.isPending) {
    return <Loading />;
  }
  if (entries.error) {
    return <ErrorNotice error={entries.error} />;
  }
  const all = entries.data.pages.flatMap((page) => page.entries);
  if (all.length === 0) {
    return <p>{t.statement.empty}</p>;
  }
  return (
    <>
      <ul className={styles.entries}>
        {all.map((entry) => {
          const debit = entry.amount.startsWith("-");
          return (
            <li key={entry.id} className={styles.entry} data-testid="entry">
              <div className={styles.entryWhat}>
                <span className={styles.entryTitle}>{describe(entry, t)}</span>
                <span className={styles.entryMeta}>
                  {formatDateTime(entry.createdAt, locale)} · {t.statement.transfer} <Mono>{shortId(entry.transferId)}</Mono>
                </span>
              </div>
              <span className={`${styles.amount} ${debit ? styles.debit : styles.credit}`}>
                <span className={styles.kind}>{debit ? t.statement.debit : t.statement.credit}</span>
                {debit ? "" : "+"}
                {formatMoney(entry.amount, entry.currency, locale)}
              </span>
            </li>
          );
        })}
      </ul>
      {entries.hasNextPage && (
        <Button variant="secondary" onClick={() => void entries.fetchNextPage()} disabled={entries.isFetchingNextPage}>
          {t.statement.more}
        </Button>
      )}
    </>
  );
}

export function StatementPage() {
  const { t, locale } = useI18n();
  const accounts = useAccounts();
  const [params, setParams] = useSearchParams();
  const wanted = params.get("account");
  const account = accounts.data?.find((candidate) => candidate.id === wanted) ?? accounts.data?.[0];

  return (
    <>
      <PageHeader title={t.statement.title} lead={t.statement.lead} />
      {accounts.isPending && <Loading />}
      <ErrorNotice error={accounts.error} />
      {account && (
        <>
          <SelectField
            label={t.statement.account}
            name="account"
            value={account.id}
            onChange={(event) => setParams({ account: event.target.value }, { replace: true })}
            hint={`${t.statement.balance}: ${formatMoney(account.balance, account.currency, locale)}`}
          >
            {accounts.data?.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.name} ({candidate.currency})
              </option>
            ))}
          </SelectField>
          <Entries accountId={account.id} />
        </>
      )}
    </>
  );
}

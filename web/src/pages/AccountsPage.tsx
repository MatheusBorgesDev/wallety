import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { api, unwrap } from "../api/client";
import { queryKeys, useAccounts } from "../api/queries";
import { Button, Card, ErrorNotice, Loading, Notice, PageHeader, SelectField, TextField } from "../components/ui";
import { useI18n } from "../i18n";
import { formatMoney } from "../lib/money";
import styles from "./pages.module.css";

const CURRENCIES = ["BRL", "USD"];

export function AccountsPage() {
  const { t, locale } = useI18n();
  const accounts = useAccounts();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState(CURRENCIES[0]!);

  const open = useMutation({
    mutationFn: () => unwrap(api.POST("/v1/accounts", { body: { name, currency } })),
    onSuccess: async () => {
      setName("");
      await queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    open.mutate();
  };

  return (
    <>
      <PageHeader title={t.accounts.title} lead={t.accounts.lead} />
      {accounts.isPending && <Loading />}
      <ErrorNotice error={accounts.error} />
      {accounts.data &&
        (accounts.data.length === 0 ? (
          <p>{t.accounts.empty}</p>
        ) : (
          <ul className={styles.accountList}>
            {accounts.data.map((account) => (
              <li key={account.id} className={styles.account} data-testid="account">
                <div>
                  <span className={styles.accountName}>{account.name}</span>
                  <span className={styles.currency}>{account.currency}</span>
                  <div>
                    <Link to={`/statement?account=${account.id}`}>{t.accounts.statement}</Link>
                  </div>
                </div>
                <div>
                  <span className={styles.balanceLabel}>{t.accounts.balance}</span>
                  <span className={styles.balance} data-testid="balance">
                    {formatMoney(account.balance, account.currency, locale)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ))}

      <Card>
        <h2>{t.accounts.openTitle}</h2>
        <p className={styles.muted}>{t.accounts.openLead}</p>
        <form className={styles.form} onSubmit={submit}>
          <TextField
            label={t.accounts.name}
            name="name"
            required
            maxLength={60}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <SelectField label={t.accounts.currency} name="currency" value={currency} onChange={(event) => setCurrency(event.target.value)}>
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </SelectField>
          <ErrorNotice error={open.error} />
          {open.isSuccess && <Notice tone="success">{t.accounts.opened(open.data.name)}</Notice>}
          <Button type="submit" variant="secondary" disabled={open.isPending}>
            {t.accounts.open}
          </Button>
        </form>
      </Card>
    </>
  );
}

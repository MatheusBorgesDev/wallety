import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "./client";

export const queryKeys = {
  me: ["me"] as const,
  accounts: ["accounts"] as const,
  recipients: ["recipients"] as const,
  entries: (accountId: string) => ["entries", accountId] as const,
  webhookEvents: ["webhook-events"] as const,
};

export function useMe() {
  return useQuery({ queryKey: queryKeys.me, queryFn: () => unwrap(api.GET("/v1/me")), staleTime: 60_000 });
}

export function useAccounts() {
  return useQuery({
    queryKey: queryKeys.accounts,
    queryFn: async () => (await unwrap(api.GET("/v1/accounts"))).accounts,
  });
}

export function useRecipients() {
  return useQuery({
    queryKey: queryKeys.recipients,
    queryFn: async () => (await unwrap(api.GET("/v1/recipients"))).recipients,
  });
}

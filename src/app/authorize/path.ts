export const authorizePath = (serverId: string, state: string) =>
  `/authorize?${new URLSearchParams({ server: serverId, state })}`;

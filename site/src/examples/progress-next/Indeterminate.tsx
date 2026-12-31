import { Progress } from "@salt-ds/lab";

export const Indeterminate = () => (
  <div style={{ width: 320 }}>
    <Progress label="Loading accounts" disableAnnouncer />
  </div>
);

import { Text, Toast, ToastContent } from "@salt-ds/core";
import { StepSuccessIcon } from "@salt-ds/icons";

export const CustomIcon = () => (
  <Toast
    status="success"
    role="status"
    icon={<StepSuccessIcon aria-hidden />}
    style={{ maxWidth: 320 }}
  >
    <ToastContent>
      <Text fontWeight="bolder">Review complete</Text>
      <div>All items have been approved.</div>
    </ToastContent>
  </Toast>
);

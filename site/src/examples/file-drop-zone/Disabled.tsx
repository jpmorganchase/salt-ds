import {
  FileDropZone,
  FileDropZoneIcon,
  FileDropZoneTrigger,
  Text,
} from "@salt-ds/core";

export const Disabled = () => (
  <FileDropZone style={{ maxWidth: 320 }} disabled>
    <FileDropZoneIcon aria-hidden />
    <Text disabled>File selection is unavailable.</Text>
    <FileDropZoneTrigger disabled />
  </FileDropZone>
);

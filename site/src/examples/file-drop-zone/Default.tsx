import {
  Button,
  FileDropZone,
  FileDropZoneIcon,
  FileDropZoneTrigger,
  StackLayout,
  Text,
} from "@salt-ds/core";
import { type SyntheticEvent, useRef, useState } from "react";

export const Default = () => {
  const [files, setFiles] = useState<File[]>([]);
  const trigger = useRef<HTMLButtonElement>(null);

  function addFiles(_event: SyntheticEvent, selected: File[]) {
    setFiles((previous) => [...previous, ...selected]);
  }

  return (
    <StackLayout style={{ width: "100%", maxWidth: 320 }}>
      <FileDropZone onDrop={addFiles}>
        <FileDropZoneIcon aria-hidden />
        <Text fontWeight="bolder">Drop files here or</Text>
        <FileDropZoneTrigger multiple onChange={addFiles} ref={trigger} />
      </FileDropZone>
      <Text role="status" style={{ overflowWrap: "anywhere" }}>
        {files.length
          ? `Selected files: ${files.map((file) => file.name).join(", ")}`
          : "No files selected"}
      </Text>
      {files.length > 0 && (
        <Button
          appearance="bordered"
          onClick={() => {
            setFiles([]);
            trigger.current?.focus();
          }}
        >
          Clear selection
        </Button>
      )}
    </StackLayout>
  );
};

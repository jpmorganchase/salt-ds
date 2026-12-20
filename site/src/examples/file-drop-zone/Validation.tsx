import {
  FileDropZone,
  FileDropZoneIcon,
  FileDropZoneTrigger,
  Text,
  useId,
} from "@salt-ds/core";
import { type SyntheticEvent, useState } from "react";

export const Validation = () => {
  const [file, setFile] = useState<File>();
  const [error, setError] = useState(false);
  const status = error ? "error" : file ? "success" : undefined;
  const hintId = useId();

  function chooseImage(_event: SyntheticEvent, files: File[]) {
    if (!files.length) return;
    const valid = files.length === 1 && files[0].type === "image/png";
    setError(!valid);
    setFile(valid ? files[0] : undefined);
  }

  return (
    <FileDropZone
      style={{ maxWidth: 320, overflowWrap: "anywhere" }}
      onDrop={chooseImage}
      status={status}
    >
      <FileDropZoneIcon aria-hidden status={status} />
      <Text id={hintId}>Drop one PNG image here.</Text>
      <FileDropZoneTrigger
        accept="image/png"
        aria-describedby={hintId}
        onChange={chooseImage}
      >
        Choose an image
      </FileDropZoneTrigger>
      <Text role="status">
        {error
          ? "Choose one PNG image."
          : file && `${file.name} is ready to upload.`}
      </Text>
    </FileDropZone>
  );
};

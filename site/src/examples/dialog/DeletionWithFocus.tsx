import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeader,
  FlexLayout,
  H3,
  StackLayout,
  Text,
  useId,
} from "@salt-ds/core";
import { useRef, useState } from "react";

const initialRecords = [
  { id: "atlas", name: "Atlas" },
  { id: "mercury", name: "Mercury" },
  { id: "nova", name: "Nova" },
];

type ResearchRecord = (typeof initialRecords)[number];

export const DeletionWithFocus = () => {
  const [records, setRecords] = useState(initialRecords);
  const [selectedRecord, setSelectedRecord] = useState<ResearchRecord>();
  const [open, setOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const descriptionId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const deleteButtons = useRef(new Map<string, HTMLButtonElement>());
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const nextRecordNumber = useRef(1);

  const requestDeletion = (record: ResearchRecord) => {
    returnFocusRef.current = deleteButtons.current.get(record.id) ?? null;
    setSelectedRecord(record);
    setOpen(true);
  };

  const confirmDeletion = () => {
    if (!open || !selectedRecord) return;
    const index = records.findIndex(({ id }) => id === selectedRecord.id);
    const remaining = records.filter(({ id }) => id !== selectedRecord.id);
    // Focus the next record, the previous record if the last one was deleted,
    // or Add record if none remain.
    const target = remaining[Math.min(index, remaining.length - 1)];
    returnFocusRef.current = target
      ? (deleteButtons.current.get(target.id) ?? null)
      : addRef.current;
    setRecords(remaining);
    setAnnouncement(`Deleted ${selectedRecord.name}.`);
    setOpen(false);
  };

  const addRecord = () => {
    const number = nextRecordNumber.current++;
    const record = { id: `added-${number}`, name: `New record ${number}` };
    setRecords((current) => [...current, record]);
    setAnnouncement(`Added ${record.name}.`);
  };

  return (
    <StackLayout gap={2} style={{ width: "100%", maxWidth: 480 }}>
      <FlexLayout align="center" justify="space-between" gap={2}>
        <H3>Research records</H3>
        <Button ref={addRef} appearance="bordered" onClick={addRecord}>
          Add record
        </Button>
      </FlexLayout>
      {records.length > 0 ? (
        <StackLayout
          as="ul"
          aria-label="Research records"
          gap={1}
          style={{ listStyle: "none", margin: 0, padding: 0 }}
        >
          {records.map((record) => (
            <FlexLayout
              as="li"
              key={record.id}
              align="center"
              justify="space-between"
              gap={2}
            >
              <Text>{record.name}</Text>
              <Button
                ref={(element) => {
                  if (element) deleteButtons.current.set(record.id, element);
                  else deleteButtons.current.delete(record.id);
                }}
                aria-label={`Delete ${record.name}`}
                appearance="transparent"
                onClick={() => requestDeletion(record)}
              >
                Delete
              </Button>
            </FlexLayout>
          ))}
        </StackLayout>
      ) : (
        <Text>No records remain.</Text>
      )}
      <Text as="p" role="status">
        {announcement}
      </Text>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        aria-describedby={descriptionId}
        initialFocus={cancelRef}
        returnFocus={returnFocusRef}
        disableDismiss
        size="small"
      >
        <DialogHeader header="Delete record?" />
        <DialogContent id={descriptionId}>
          Delete {selectedRecord?.name}? This cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button
            ref={cancelRef}
            appearance="bordered"
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button sentiment="negative" onClick={confirmDeletion}>
            Confirm delete
          </Button>
        </DialogActions>
      </Dialog>
    </StackLayout>
  );
};

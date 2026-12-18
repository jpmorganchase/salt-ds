import {
  FlexLayout,
  FormFieldHelperText,
  Input,
  Kbd,
  StackLayout,
  Switch,
  Table,
  TBody,
  TD,
  Text,
  TH,
  THead,
  TR,
} from "@salt-ds/core";
import { FilterIcon } from "@salt-ds/icons";
import { type ChangeEvent, type ReactNode, type Ref, useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import styles from "./example.module.css";

type Shortcut = {
  label: string;
  keys: string[];
  description?: string;
};

const shortcutList: Shortcut[] = [
  {
    label: "Open command palette",
    keys: ["mod+alt+p"],
  },
  {
    label: "Next",
    keys: ["mod+shift+e"],
  },
  {
    label: "Previous",
    keys: ["mod+e"],
  },
  {
    label: "Duplicate ticket",
    keys: ["mod+d"],
    description: "Make a copy of your ticket",
  },
  {
    label: "Set direction to buy",
    keys: ["mod+b"],
  },
  {
    label: "Set direction to sell",
    keys: ["mod+s"],
  },
  {
    label: "Bottom of list",
    keys: ["mod+end"],
  },
  {
    label: "Top of list",
    keys: ["mod+home"],
  },
  {
    label: "Test",
    keys: ["mod+u", "mod+y"],
    description:
      "Try the test action with either key combination (Ctrl/Cmd + U or Y)",
  },
];

export function displayKeyName(key: string): string {
  const isMac = navigator.userAgent.toUpperCase().includes("MAC");

  const keyMap: Record<string, string> = {
    mod: isMac ? "cmd" : "ctrl",
    alt: isMac ? "option" : "alt",
    shift: "shift",
  };

  return keyMap[key] ?? key;
}

function highlightTextMatch(text: string, query: string): ReactNode {
  if (!query) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  return text.split(regex).map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: In this case, using index as key is acceptable
      <strong key={i}>{part}</strong>
    ) : (
      part
    ),
  );
}

const bindings = new Map(
  shortcutList.flatMap(({ keys, label }) =>
    keys.map((key) => [key, label] as const),
  ),
);

export const ShortcutList = ({
  shortcutsEnabled,
  setShortcutsEnabled,
}: {
  shortcutsEnabled: boolean;
  setShortcutsEnabled: (enabled: boolean) => void;
}) => {
  const [filter, setFilter] = useState("");

  // Bind shortcuts only while focus is in this example. Let the text field
  // keep its native editing shortcuts.
  const shortcutsRef = useHotkeys<HTMLDivElement>(
    [...bindings.keys()],
    (event, { alt, shift, keys }) => {
      const combination = [
        "mod",
        alt && "alt",
        shift && "shift",
        ...(keys ?? []),
      ]
        .filter(Boolean)
        .join("+");
      const action = bindings.get(combination);
      if (action) {
        event.preventDefault();
        alert(`${action} triggered`);
      }
    },
    {
      enabled: shortcutsEnabled,
      enableOnFormTags: ["input"],
      ignoreEventWhen: (event) =>
        event.target instanceof HTMLInputElement &&
        event.target.type !== "checkbox",
    },
  );

  const filteredShortcuts: Shortcut[] = shortcutList.filter((s) => {
    const searchText = filter.trim().toLowerCase();
    return (
      s.label.toLowerCase().includes(searchText) ||
      s.description?.toLowerCase().includes(searchText)
    );
  });

  const handleSwitchChange = (event: ChangeEvent<HTMLInputElement>): void =>
    setShortcutsEnabled(event.target.checked);
  const handleFilterChange = (event: ChangeEvent<HTMLInputElement>): void =>
    setFilter(event.target.value);

  return (
    <StackLayout ref={shortcutsRef as Ref<HTMLDivElement>} gap={3}>
      <Switch
        checked={shortcutsEnabled}
        onChange={handleSwitchChange}
        label="Turn on keyboard shortcuts"
      />
      {shortcutsEnabled && (
        <StackLayout gap={1}>
          <Text className={styles.actionsTitle} styleAs="h3">
            Actions
          </Text>
          <StackLayout gap={filteredShortcuts.length ? 3 : 0.75}>
            <Input
              onChange={handleFilterChange}
              value={filter}
              bordered
              variant="secondary"
              placeholder="Filter actions"
              startAdornment={
                <FilterIcon color="secondary" aria-hidden="true" />
              }
              aria-label="Filter actions"
            />
            {filteredShortcuts.length ? (
              <StackLayout className={styles.tableScroll}>
                <Table>
                  <THead>
                    <TR>
                      <TH>Action</TH>
                      <TH>Key combination</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {filteredShortcuts.map((shortcut) => (
                      <TR key={shortcut.label}>
                        <TD className={styles.tableCell}>
                          <StackLayout gap={0.5} className={styles.shortcuts}>
                            <Text>
                              {highlightTextMatch(
                                shortcut.label,
                                filter.trim(),
                              )}
                            </Text>
                            {shortcut.description && (
                              <Text color="secondary">
                                {highlightTextMatch(
                                  shortcut.description,
                                  filter.trim(),
                                )}
                              </Text>
                            )}
                          </StackLayout>
                        </TD>
                        <TD className={styles.tableCell}>
                          <FlexLayout gap={0.5} wrap>
                            {shortcut.keys.map((combo, comboIdx) => (
                              <FlexLayout
                                align="center"
                                gap={0.5}
                                // biome-ignore lint/suspicious/noArrayIndexKey: In this case, using index as key is acceptable
                                key={`${combo}-${comboIdx}`}
                                wrap
                              >
                                {combo.split("+").map((key, idx, arr) => (
                                  <FlexLayout
                                    align="center"
                                    wrap
                                    gap={0.5}
                                    // biome-ignore lint/suspicious/noArrayIndexKey: In this case, using index as key is acceptable
                                    key={`${combo}-${key}-${idx}`}
                                  >
                                    <div className={styles.keyboardKey}>
                                      <Kbd>{displayKeyName(key)}</Kbd>
                                    </div>
                                    {idx < arr.length - 1 && (
                                      <Text className={styles.keyboardKey}>
                                        +
                                      </Text>
                                    )}
                                  </FlexLayout>
                                ))}
                                {comboIdx < shortcut.keys.length - 1 && (
                                  <Text className={styles.keyboardKey}>,</Text>
                                )}
                              </FlexLayout>
                            ))}
                          </FlexLayout>
                        </TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </StackLayout>
            ) : (
              <FormFieldHelperText color="secondary">
                No actions found
              </FormFieldHelperText>
            )}
          </StackLayout>
        </StackLayout>
      )}
    </StackLayout>
  );
};

export const Default = () => {
  const [shortcutsEnabled, setShortcutsEnabled] = useState(false);
  return (
    <ShortcutList
      shortcutsEnabled={shortcutsEnabled}
      setShortcutsEnabled={setShortcutsEnabled}
    />
  );
};

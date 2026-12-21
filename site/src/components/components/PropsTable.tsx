import { Table, TableContainer, TBody, TD, TH, THead, TR } from "@salt-ds/core";
import dynamic from "next/dynamic";
import { type FC, useEffect, useState } from "react";
import { Code } from "../mdx/code";
import {
  formatPropType,
  getEnumOptionCount,
  requiredLabel,
} from "./formatPropType.mjs";
import styles from "./PropsTable.module.css";

const Markdown = dynamic(() => import("../markdown/Markdown"));
const MAX_INLINE_OPTIONS = 12;

type PropsTableType = {
  /**
   * Package name e.g. core
   */
  packageName?: string;
  /**
   * Component name e.g. Button
   */
  componentName: string;
};

type PropType = {
  name: string;
  raw?: string;
  value?: unknown;
};

function PropTypeCell({ type }: { type: PropType }) {
  const code = <Code>{formatPropType(type)}</Code>;
  const optionCount = getEnumOptionCount(type);
  if (optionCount > MAX_INLINE_OPTIONS) {
    return (
      <details>
        <summary>{optionCount} options</summary>
        {code}
      </details>
    );
  }
  return code;
}

type JSONData = {
  props: Record<
    string,
    {
      name: string;
      type: PropType;
      required: boolean;
      description: string;
      defaultValue?: { value: string };
    }
  >;
  displayName?: string;
};

export const PropsTable: FC<PropsTableType> = ({
  packageName = "core",
  componentName,
}) => {
  const [props, setProps] = useState({} as JSONData["props"]);

  useEffect(() => {
    async function fetchProps() {
      const props = (await import(`../../props/${packageName}-props.json`))
        .default as JSONData[];

      return props.find(({ displayName }) => displayName === componentName)
        ?.props;
    }

    fetchProps()
      .then((propsTableData) => {
        if (!propsTableData) {
          console.warn(
            `No props were found for the ${componentName} component.`,
          );
        } else {
          setProps(propsTableData);
        }
      })
      .catch(() => {
        console.warn(`No props were found for the ${componentName} component.`);
      });
  }, [packageName, componentName]);

  if (Object.keys(props).length === 0) {
    return null;
  }

  return (
    <TableContainer>
      <Table
        className={styles.propsTable}
        aria-label={`${componentName} props`}
      >
        <THead>
          <TR>
            <TH>Name</TH>
            <TH>Type</TH>
            <TH className={styles.required}>Required</TH>
            <TH>Description</TH>
            <TH className={styles.defaultValue}>Default</TH>
          </TR>
        </THead>
        <TBody>
          {props &&
            Object.values(props).map(
              ({ name, type, required, description, defaultValue }) => (
                <TR key={name}>
                  <TD className={styles.overflowWrap}>{name}</TD>
                  <TD>
                    <PropTypeCell type={type} />
                  </TD>
                  <TD>{requiredLabel(required, description)}</TD>
                  <TD>
                    <Markdown>{description}</Markdown>
                  </TD>
                  <TD>
                    <Code>{defaultValue ? defaultValue.value : "-"}</Code>
                  </TD>
                </TR>
              ),
            )}
        </TBody>
      </Table>
    </TableContainer>
  );
};

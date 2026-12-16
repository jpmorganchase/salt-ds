import { Table, TBody, TD, TH, THead, TR } from "@salt-ds/core";
import dynamic from "next/dynamic";
import { type FC, useEffect, useState } from "react";
import { Code } from "../mdx/code";
import { formatPropType } from "./formatPropType.mjs";
import styles from "./PropsTable.module.css";

const Markdown = dynamic(() => import("../markdown/Markdown"));
const MAX_INLINE_ENUM_VALUES = 12;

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
  if (
    type.name === "enum" &&
    Array.isArray(type.value) &&
    type.value.length > MAX_INLINE_ENUM_VALUES
  ) {
    return (
      <details>
        <summary>{type.value.length} allowed values</summary>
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
    <Table className={styles.propsTable}>
      <THead>
        <TR>
          <TH>Name</TH>
          <TH>Type</TH>
          <TH>Description</TH>
          <TH>Default</TH>
        </TR>
      </THead>
      <TBody>
        {props &&
          Object.values(props).map(
            ({ name, type, description, defaultValue }) => (
              <TR key={name}>
                <TD className={styles.overflowWrap}>{name}</TD>
                <TD>
                  <PropTypeCell type={type} />
                </TD>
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
  );
};

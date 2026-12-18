import { ToggleButton, Tooltip } from "@salt-ds/core";
import { LikeIcon, LikeSolidIcon } from "@salt-ds/icons";
import { type ReactElement, useState } from "react";

export const ToggleButtonDefault = (): ReactElement => {
  const [liked, setLiked] = useState(false);

  return (
    <Tooltip content="Like" placement="top">
      <ToggleButton
        aria-label="Like"
        selected={liked}
        onChange={() => setLiked((old) => !old)}
        value="toggle"
      >
        {liked ? <LikeSolidIcon aria-hidden /> : <LikeIcon aria-hidden />}
      </ToggleButton>
    </Tooltip>
  );
};

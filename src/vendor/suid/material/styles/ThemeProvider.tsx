import { Theme } from ".";
import ThemeContext from "@suid/system/ThemeContext";
import { Accessor } from "solid-js";
import type { JSXElement } from "@suid/types";

function ThemeProvider<T extends string>(props: {
  theme: Theme<T> | Accessor<Theme<T>>;
  children: JSXElement;
}) {
  return (
    <ThemeContext value={props.theme}>
      {props.children}
    </ThemeContext>
  );
}

export default ThemeProvider;

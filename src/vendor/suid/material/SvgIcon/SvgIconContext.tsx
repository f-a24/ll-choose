import { SvgIconProps } from ".";
import { createContext } from "solid-js";

interface SvgIconContext {
  fontSize?: SvgIconProps["fontSize"];
}

const SvgIconContext = createContext<SvgIconContext | null>(null);

export default SvgIconContext;

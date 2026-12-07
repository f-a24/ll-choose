import Box from "../Box";
import { RipplePropsTypeMap } from "./RippleProps";
import createComponentFactory from "@suid/base/createComponentFactory";
import clsx from "clsx";
import { createEffect, createSignal } from "solid-js";

const $ = createComponentFactory<RipplePropsTypeMap>()({
  name: "MuiRipple",
  selfPropNames: [
    "class",
    "classes",
    "pulsate",
    "rippleX",
    "rippleY",
    "rippleSize",
    "in",
    "onExited",
    "timeout",
  ],
});

/**
 * @ignore - internal component.
 */
const Ripple = $.component(function Ripple({ props, otherProps }) {
  const [leaving, setLeaving] = createSignal(false);

  const rippleClassName = () =>
    clsx(
      props.class,
      props.classes.ripple,
      props.classes.rippleVisible,
      props.classes.ripplePulsate && {
        [props.classes.ripplePulsate]: props.pulsate,
      }
    );
  const rippleStyles = () => ({
    width: `${props.rippleSize}px`,
    height: `${props.rippleSize}px`,
    top: `${-(props.rippleSize / 2) + props.rippleY}px`,
    left: `${-(props.rippleSize / 2) + props.rippleX}px`,
  });

  const childClassName = () =>
    clsx(
      props.classes.child,
      props.classes.childLeaving && {
        [props.classes.childLeaving]: leaving(),
      },
      props.classes.childPulsate && {
        [props.classes.childPulsate]: props.pulsate,
      }
    );

  // ll-choose: Solid 2 の分割形式の effect に書き換え (signal の書き込みは反映側で行う)
  createEffect(
    () => !props.in,
    (out) => {
      if (out) setLeaving(true);
    }
  );

  createEffect(
    () => (!props.in ? props.onExited : undefined),
    (onExited) => {
      if (!onExited) return;
      const timeoutId = window.setTimeout(onExited, props.timeout);
      return () => clearTimeout(timeoutId);
    }
  );

  return (
    <Box
      as="span"
      class={rippleClassName()}
      style={rippleStyles()}
      sx={otherProps.sx}
    >
      <span class={childClassName()} />
    </Box>
  );
});

export default Ripple;

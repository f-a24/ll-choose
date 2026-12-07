import composeClasses from "./composeClasses";
import useBaseThemeProps, {
  PropDefaultsCb,
  ThemePropOptions,
} from "./useThemeProps";
import { setSuidComponentType } from "@suid/system/createStyled";
import { componentTrap } from "@suid/system/inspect";
import {
  InPropsOf,
  PropsOf,
  OverridableComponent,
  OverridableTypeMap,
  SuidComponentType,
  SuidElement,
} from "@suid/types";
import { createMemo } from "solid-js";
import { splitProps } from "@suid/utils/solidCompat";
import type { JSXElement } from "@suid/types";

/*@__NO_SIDE_EFFECTS__*/
function createComponentFactory<
  C extends SuidComponentType,
  O = InPropsOf<C>,
>() {
  type Props = PropsOf<C>;
  type InProps = InPropsOf<C>;
  return function <
    S extends Record<string, (string | false | undefined)[]>,
  >(options: {
    name: NonNullable<C["name"]>;
    selfPropNames: Exclude<keyof C["selfProps"], "sx">[];
    propDefaults?: PropDefaultsCb<C>;
    utilityClass?: (slot: string) => string;
    slotClasses?: (ownerState: O) => S;
    /**
     * @default true
     */
    autoCallUseClasses?: boolean;
  }) {
    function useClasses(ownerState: O) {
      const haveSlotClasses = !!options.slotClasses;

      const compose = () => {
        if (!options.slotClasses)
          throw new Error(`'slotClasses' option is not defined`);
        if (!options.utilityClass)
          throw new Error(`'utilityClass' option is not defined`);

        return composeClasses(
          options.slotClasses(ownerState),
          options.utilityClass,
          (ownerState as any)["classes"] ?? ""
        ) as { [K in keyof S]: string };
      };

      // ll-choose: 1 系は createMutable + createComputed で書き込んでいたが、
      // Solid 2 では計算中の書き込みが禁止されたため、memo を読むビューにしている
      const result = haveSlotClasses
        ? createMemo(compose)
        : () => ({}) as { [K in keyof S]: string };

      const classes = new Proxy({} as { [K in keyof S]: string }, {
        get: (_, slot) => (result() as any)[slot],
        has: (_, slot) => slot in result(),
        ownKeys: () => Reflect.ownKeys(result()),
        getOwnPropertyDescriptor: (_, slot) =>
          slot in result()
            ? {
                configurable: true,
                enumerable: true,
                get: () => (result() as any)[slot],
              }
            : undefined,
      });

      return classes as Readonly<typeof classes>;
    }

    function splitInProps(allProps: InPropsOf<C>) {
      const [props, otherProps] = splitProps(allProps, options.selfPropNames);
      return { allProps, props, otherProps };
    }

    function useThemeProps(input: Omit<ThemePropOptions<C>, "name">) {
      return useBaseThemeProps({
        propDefaults: input.propDefaults || options.propDefaults,
        props: input.props,
        name: options.name,
      });
    }

    function useProps(props: PropsOf<C>) {
      const themeProps = useThemeProps({ props });
      return splitInProps(themeProps);
    }

    function defineComponent(
      cb: (props: Props) => JSXElement,
      styled = true
    ): C extends OverridableTypeMap ? OverridableComponent<C> : SuidElement<C> {
      cb = componentTrap(cb) as any;
      cb.toString = () => `.${options.name}-root`;
      if (styled) setSuidComponentType(cb, "base");
      return cb as any;
    }

    function component(
      cb: (data: {
        allProps: InProps;
        props: Pick<InProps, Exclude<keyof C["selfProps"], "sx">>;
        otherProps: Omit<InProps, Exclude<keyof C["selfProps"], "sx">>;
        classes: { [K in keyof S]: string };
      }) => JSXElement
    ): C extends OverridableTypeMap ? OverridableComponent<C> : SuidElement<C> {
      const Component = defineComponent(function Component(inProps) {
        const { allProps, otherProps, props } = useProps(inProps);
        const classes =
          (options.autoCallUseClasses ?? true)
            ? useClasses(allProps as O)
            : ({} as any);

        return cb({
          allProps,
          otherProps: otherProps as any,
          props,
          classes,
        });
      });
      Object.defineProperty(Component, "name", { value: cb.name });
      return Component;
    }

    return {
      name: options.name,
      selfPropNames: options.selfPropNames,
      component,
      defineComponent,
      useClasses,
      useThemeProps,
      useProps,
      splitInProps,
    };
  };
}

export default createComponentFactory;

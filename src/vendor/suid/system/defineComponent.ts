import {
  DefaultComponentProps,
  ElementType,
  OverridableComponent,
  OverridableTypeMap,
} from "@suid/types";
import type { JSXElement } from "@suid/types";

function defineComponent<M extends OverridableTypeMap>(
  cb: (
    props: DefaultComponentProps<M> & { component?: ElementType }
  ) => JSXElement
): OverridableComponent<M> {
  return cb as any;
}

export default defineComponent;

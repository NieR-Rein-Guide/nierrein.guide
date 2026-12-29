import {
  Children,
  isValidElement,
  useMemo,
  type ReactNode,
} from "react";
import {
  Group,
  type GroupProps,
  type Layout,
  type LayoutStorage,
  useDefaultLayout,
} from "react-resizable-panels";

type PanelGroupProps = Omit<
  GroupProps,
  "defaultLayout" | "orientation" | "onLayoutChanged"
> & {
  autoSaveId: string;
  direction?: "horizontal" | "vertical";
  onLayoutChanged?: GroupProps["onLayoutChanged"];
};

type PanelChild = {
  id: string;
  minSize: number;
  order: number | null;
};

type PanelChildProps = {
  id?: string | number;
  minSize?: number | string;
  order?: number | null;
};

function getPanelChildren(children: ReactNode): PanelChild[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<PanelChildProps>(child) || child.props.id == null) {
      return [];
    }

    const parsedMinSize =
      typeof child.props.minSize === "string"
        ? Number.parseFloat(child.props.minSize)
        : child.props.minSize ?? 10;

    return [
      {
        id: String(child.props.id),
        minSize: Number.isFinite(parsedMinSize) ? parsedMinSize : 10,
        order: child.props.order ?? null,
      },
    ];
  });
}

export default function PanelGroup({
  autoSaveId,
  children,
  direction = "horizontal",
  onLayoutChanged,
  ...props
}: PanelGroupProps) {
  const panelsKey = JSON.stringify(getPanelChildren(children));
  const { panelIds, storage } = useMemo(() => {
    const panels = JSON.parse(panelsKey) as PanelChild[];
    const panelIds = panels.map((panel) => panel.id);

    const storage: LayoutStorage = {
      getItem: (key) => {
        if (typeof window === "undefined") return null;

        try {
          const current = window.localStorage.getItem(key);
          if (current) {
            const layout = JSON.parse(current) as Layout;
            const restored = Object.fromEntries(
              panelIds
                .map((id) => [id, layout[id]] as const)
                .filter(([, size]) => Number.isFinite(size))
            );
            if (
              panelIds.length > 0 &&
              Object.keys(restored).length === panelIds.length
            ) {
              return JSON.stringify(restored);
            }
          }

          const legacy = window.localStorage.getItem(
            `PanelGroup:sizes:${autoSaveId}`
          );
          if (!legacy) return null;

          const state = JSON.parse(legacy) as Record<string, unknown>;
          const legacyKey = panels
            .map((panel) =>
              panel.order
                ? `${panel.order}:${panel.minSize}`
                : `${panel.minSize}`
            )
            .sort((a, b) => a.localeCompare(b))
            .join(",");
          const sizes = state[legacyKey];

          if (
            !Array.isArray(sizes) ||
            sizes.length !== panelIds.length ||
            !sizes.every(
              (size) => typeof size === "number" && Number.isFinite(size)
            )
          ) {
            return null;
          }

          return JSON.stringify(
            Object.fromEntries(
              panelIds.map((id, index) => [id, sizes[index]])
            )
          );
        } catch {
          return null;
        }
      },
      setItem: (key, value) => {
        if (typeof window === "undefined") return;
        try {
          window.localStorage.setItem(key, value);
        } catch {
          // Ignore unavailable or full storage, as the old panel group did.
        }
      },
    };

    return { panelIds, storage };
  }, [autoSaveId, panelsKey]);

  const { defaultLayout, onLayoutChanged: persistLayout } = useDefaultLayout({
    id: autoSaveId,
    panelIds,
    storage,
  });

  return (
    <Group
      {...props}
      defaultLayout={defaultLayout}
      orientation={direction}
      onLayoutChanged={(layout, meta) => {
        persistLayout(layout, meta);
        onLayoutChanged?.(layout, meta);
      }}
    >
      {children}
    </Group>
  );
}

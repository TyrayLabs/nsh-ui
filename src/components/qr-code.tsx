import { Canvas, colorScheme, computed, Image, type ImageAsset, pixelRatio, Text, token, View } from "nsh";
import { type QRLevel, qrMatrix } from "../lib/qr";
import { Button } from "./button";
import { Icon } from "./icon";
import { Spinner } from "./spinner";

export type { QRLevel } from "../lib/qr";

/** `expired`：过期，可以刷新；`loading`：正在取新的；`scanned`：扫过了，等手机上确认。 */
export type QRCodeStatus = "active" | "expired" | "loading" | "scanned";

export interface QRCodeProps {
  /** 扫出来的文字或网址。 */
  value: string;
  /** 边长，默认 160。留白算在里面。 */
  size?: number;
  /** 纠错等级，越高越不怕被挡住，格子也越密。默认 `M`，放了图标时默认 `H`。 */
  level?: QRLevel;
  /** 中间的图标，图片地址或导入的图片。 */
  icon?: string | ImageAsset;
  /** 图标的边长，默认是二维码的五分之一。太大会扫不出来。 */
  iconSize?: number;
  /** 状态，默认 `active`。 */
  status?: QRCodeStatus;
  /** 给了就在过期时显示“点击刷新”。 */
  onRefresh?: () => void;
  /** 显示边框，默认 `true`。 */
  bordered?: boolean;
  /** 读屏软件念的名字，默认“二维码”。 */
  accessibilityLabel?: string;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 四周留白，扫码要靠它认出边界。 */
const quiet = 12;

/**
 * 二维码。深色主题里也是浅底深格：反过来有些扫码软件认不出。
 * 过期、加载中、已扫码时，上面盖一层说明。
 */
export function QRCode(props: QRCodeProps) {
  const size = () => props.size ?? 160;
  const status = () => props.status ?? "active";
  const matrix = computed(() => qrMatrix(props.value, props.level ?? (props.icon ? "H" : "M")));
  const iconSize = () => props.iconSize ?? Math.round((size() - quiet * 2) / 5);
  return (
    <View
      testID={props.testID}
      class={`relative shrink-0 items-center justify-center overflow-hidden rounded-lg border ${
        props.bordered === false ? "border-transparent" : "border-border"
      } ${props.class ?? ""}`}
      style={{ width: size(), height: size() }}
    >
      {/* 浅色的底单独一层：边框半透明，不能透出它。 */}
      <View class="absolute inset-0 bg-background dark:bg-foreground" />
      <If when={matrix()} else={<Text class="px-3 text-center text-sm text-destructive">内容太长，放不进二维码</Text>}>
        <Canvas
          role="image"
          accessibilityLabel={props.accessibilityLabel ?? "二维码"}
          accessibilityElementsHidden={status() !== "active"}
          style={{ width: size() - quiet * 2, height: size() - quiet * 2 }}
          draw={(cx, { width }) => {
            const cells = matrix();
            if (!cells) return;
            // 每条边都落在屏幕像素上，格子之间才没有细缝。
            const ratio = pixelRatio();
            const edge = (i: number) => Math.round((i * width * ratio) / cells.length) / ratio;
            cx.fillStyle = token(colorScheme() === "dark" ? "background" : "foreground");
            cx.beginPath();
            cells.forEach((row, y) => {
              for (let x = 0; x < row.length; x++) {
                if (!row[x]) continue;
                const from = x;
                while (row[x + 1]) x++;
                cx.rect(edge(from), edge(y), edge(x + 1) - edge(from), edge(y + 1) - edge(y));
              }
            });
            cx.fill();
          }}
        />
        <If when={props.icon}>
          {(icon) => (
            <View class="absolute inset-0 items-center justify-center">
              <View class="rounded-md bg-background p-1 dark:bg-foreground">
                <Image src={icon()} class="rounded-sm" style={{ width: iconSize(), height: iconSize() }} />
              </View>
            </View>
          )}
        </If>
      </If>
      <If when={status() !== "active"}>
        <View role="status" class="absolute inset-0 items-center justify-center gap-2 bg-background/95 p-2">
          <If when={status() === "loading"}>
            <Spinner class="size-5" />
            <Text class="text-sm text-muted-foreground">正在加载</Text>
          </If>
          <If when={status() === "scanned"}>
            <Icon name="circle-check" class="size-6 tint-foreground" />
            <Text class="text-center text-sm font-medium text-foreground">已扫码</Text>
            <Text class="text-center text-xs text-muted-foreground">请在手机上确认</Text>
          </If>
          <If when={status() === "expired"}>
            <Text class="text-center text-sm font-medium text-foreground">二维码已过期</Text>
            <If when={props.onRefresh}>
              <Button variant="outline" size="sm" iconStart={<Icon name="refresh-cw" />} onPress={() => props.onRefresh?.()}>
                点击刷新
              </Button>
            </If>
          </If>
        </View>
      </If>
    </View>
  );
}

// HoloCard 展示页和首页用的卡牌：六只原创神兽，图是为这个项目画的。
import type { ImageAsset, JSX } from "nsh";
import { Image, Text, View } from "nsh";
import { HoloCard, type HoloCardProps, HoloCardLayer, type HoloFoil, type HoloFrame } from "tyray-nsh-ui";
import dragonBack from "./dragon-bg.webp";
import dragonSmall from "./dragon-small.webp";
import dragon from "./dragon.webp";
import koiBack from "./koi-bg.webp";
import koiSmall from "./koi-small.webp";
import koi from "./koi.webp";
import lionBack from "./lion-bg.webp";
import lionSmall from "./lion-small.webp";
import lion from "./lion.webp";
import owlBack from "./owl-bg.webp";
import owlSmall from "./owl-small.webp";
import owl from "./owl.webp";
import stagBack from "./stag-bg.webp";
import stagSmall from "./stag-small.webp";
import stag from "./stag.webp";
import whaleBack from "./whale-bg.webp";
import whaleSmall from "./whale-small.webp";
import whale from "./whale.webp";

export interface Creature {
  id: string;
  name: string;
  title: string;
  element: string;
  /** 这只神兽的代表色，用在光晕和徽章上。 */
  color: string;
  art: ImageAsset;
  scene: ImageAsset;
  /** 主体和背景合在一起的小图。 */
  small: ImageAsset;
  foil: HoloFoil;
  foilName: string;
  frame: HoloFrame;
  skill: string;
  power: number;
  text: string;
  story: string;
  stats: [name: string, value: number][];
}

export const creatures: Creature[] = [
  {
    id: "whale",
    name: "星渊鲸",
    title: "游过夜空的第一位旅人",
    element: "星",
    color: "#7c6cff",
    art: whale,
    scene: whaleBack,
    small: whaleSmall,
    foil: "cosmos",
    foilName: "星尘",
    frame: "silver",
    skill: "银河低鸣",
    power: 120,
    text: "唤回一颗星，全队恢复体力。",
    story: "它每摆一次尾，就有一座星座换了位置。水手们说，迷路时别看罗盘，听它唱歌。",
    stats: [["力量", 78], ["速度", 52], ["灵性", 96]],
  },
  {
    id: "lion",
    name: "炉心狮",
    title: "火山深处的守炉人",
    element: "炎",
    color: "#ff6a1f",
    art: lion,
    scene: lionBack,
    small: lionSmall,
    foil: "burst",
    foilName: "放射",
    frame: "gold",
    skill: "熔金一击",
    power: 180,
    text: "先手威力加倍，之后歇一回合。",
    story: "它的皮毛是冷却了千年的黑曜石，裂缝里的金光从没熄过。靠近它的人，会听见炉火在呼吸。",
    stats: [["力量", 97], ["速度", 81], ["灵性", 44]],
  },
  {
    id: "stag",
    name: "苔冠鹿",
    title: "把森林顶在头上的隐士",
    element: "木",
    color: "#3fbf7f",
    art: stag,
    scene: stagBack,
    small: stagSmall,
    foil: "laser",
    foilName: "镭射",
    frame: "black",
    skill: "花灯引路",
    power: 60,
    text: "从牌库里任选一张加入手牌。",
    story: "它的角上住着一整个春天。走过的地方花会提前开，走远了，灯还亮着。",
    stats: [["力量", 48], ["速度", 74], ["灵性", 90]],
  },
  {
    id: "owl",
    name: "霜羽鸮",
    title: "极光下的无声猎手",
    element: "冰",
    color: "#4cc9f0",
    art: owl,
    scene: owlBack,
    small: owlSmall,
    foil: "crystal",
    foilName: "碎冰",
    frame: "silver",
    skill: "绝对静默",
    power: 140,
    text: "对手下一回合不能使用技能。",
    story: "羽尖落地就成了冰晶。你听不见它来，只会发现，周围忽然安静了。",
    stats: [["力量", 72], ["速度", 95], ["灵性", 70]],
  },
  {
    id: "koi",
    name: "虹鳞鲤",
    title: "跃过龙门之前的那一刻",
    element: "水",
    color: "#ff8fc7",
    art: koi,
    scene: koiBack,
    small: koiSmall,
    foil: "rainbow",
    foilName: "彩虹",
    frame: "prism",
    skill: "逆流而上",
    power: 90,
    text: "掷一次硬币，正面再行动一次。",
    story: "每一片鳞都记着一道彩虹。它还没有成为龙，也不着急。",
    stats: [["力量", 55], ["速度", 88], ["灵性", 82]],
  },
  {
    id: "dragon",
    name: "鎏金龙",
    title: "云上宫阙的铸造者",
    element: "金",
    color: "#f5b52e",
    art: dragon,
    scene: dragonBack,
    small: dragonSmall,
    foil: "gold",
    foilName: "鎏金",
    frame: "gold",
    skill: "万象归一",
    power: 250,
    text: "弃掉所有手牌才能使用。",
    story: "传说整座天宫都是它一口气吹出来的。它守着那颗珠子，不是因为贵重，是因为答应过。",
    stats: [["力量", 99], ["速度", 86], ["灵性", 99]],
  },
];

const legible = { textShadow: "0 1px 6px rgba(0,0,0,0.75)" };

/** 卡背：深蓝底，烫金的星盘。 */
const emblem = (() => {
  const ray = (n: number, near: number, far: number, width: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const at = (r: number) => `${(100 + Math.sin(a) * r).toFixed(1)} ${(140 - Math.cos(a) * r).toFixed(1)}`;
      return `<path d="M${at(near)}L${at(far)}" stroke-width="${width}"/>`;
    }).join("");
  const star = (points: number, r: number, inner: number) =>
    `<path d="M${Array.from({ length: points * 2 }, (_, i) => {
      const a = (i / (points * 2)) * Math.PI * 2;
      const d = i % 2 ? inner : r;
      return `${(100 + Math.sin(a) * d).toFixed(1)} ${(140 - Math.cos(a) * d).toFixed(1)}`;
    }).join("L")}Z"/>`;
  const ring = (r: number, width = 0.8) => `<circle cx="100" cy="140" r="${r}" stroke-width="${width}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280"><rect width="200" height="280" fill="#0b1026"/><g fill="none" stroke="#d9b25c" stroke-width="0.9" stroke-linejoin="round"><rect x="9" y="9" width="182" height="262" rx="9"/><rect x="13" y="13" width="174" height="254" rx="6" stroke-opacity=".5"/>${ring(78)}${ring(74, 0.4)}${ring(52)}${ring(30, 1.2)}${ring(9, 1.6)}${ray(72, 74, 78, 0.6)}${ray(24, 52, 74, 0.35)}${star(12, 74, 44)}${star(8, 52, 24)}${star(4, 30, 9)}${[[34, 40], [166, 40], [34, 240], [166, 240]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/><circle cx="${x}" cy="${y}" r="3" fill="#d9b25c"/>`).join("")}</g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
})();

export function CardBack() {
  return <Image src={emblem} class="size-full object-cover" />;
}

export interface CreatureCardProps extends Omit<HoloCardProps, "backdrop" | "children" | "back" | "foil" | "frame" | "glow"> {
  creature: Creature;
  /** `full` 有技能和编号，`plain` 只有名字。 */
  detail?: "full" | "plain";
  /** 大卡用大一号的字。 */
  large?: boolean;
}

/** 一张完整的卡：插画、名字、属性、技能和编号。 */
export function CreatureCard(props: CreatureCardProps): JSX.Element {
  const it = () => props.creature;
  const number = () => `${String(creatures.indexOf(it()) + 1).padStart(3, "0")} / ${String(creatures.length).padStart(3, "0")}`;
  const small = () => (props.large ? "text-sm" : "text-xs");
  return (
    <HoloCard
      accessibilityLabel={`${it().name}，${it().foilName}闪卡`}
      {...props}
      foil={it().foil}
      frame={it().frame}
      glow={it().color}
      back={<CardBack />}
      backdrop={<Image src={it().scene} class="size-full object-cover" />}
    >
      <HoloCardLayer shine={0.4} depth={1.2} class={props.detail === "plain" ? "" : "bottom-[12%]"}>
        <Image src={it().art} class="size-full object-contain" />
      </HoloCardLayer>
      <View class="absolute inset-0 justify-between">
        <View class={`flex-row items-center justify-between ${props.large ? "p-4" : "p-2.5"}`}>
          <Text class={`font-bold text-white ${props.large ? "text-2xl" : "text-base"}`} style={legible}>
            {it().name}
          </Text>
          <View
            class={`items-center justify-center rounded-full border border-white/60 ${props.large ? "size-9" : "size-6"}`}
            style={{ backgroundColor: it().color }}
          >
            <Text class={`font-bold text-white ${small()}`} style={legible}>
              {it().element}
            </Text>
          </View>
        </View>
        <If when={props.detail !== "plain"}>
          <View class={`gap-1 bg-linear-to-t from-black/85 via-black/65 to-transparent ${props.large ? "gap-1.5 p-4 pt-12" : "p-2.5 pt-8"}`}>
            <View class="flex-row items-baseline justify-between">
              <Text class={`font-semibold text-white ${props.large ? "text-lg" : "text-sm"}`} style={legible}>
                {it().skill}
              </Text>
              <Text class={`font-bold text-white tabular-nums ${props.large ? "text-xl" : "text-sm"}`} style={legible}>
                {it().power}
              </Text>
            </View>
            <Text class={`text-white/85 ${small()}`}>{it().text}</Text>
            <View class="flex-row justify-between pt-1">
              <Text class="text-xs text-white/60 tabular-nums">{number()}</Text>
              <Text class="text-xs text-white/60">{`${it().foilName}闪`}</Text>
            </View>
          </View>
        </If>
      </View>
    </HoloCard>
  );
}
